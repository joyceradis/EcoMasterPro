const test=require("node:test");
const assert=require("node:assert/strict");
const C=require("../echo-core");
const P=require("../echo-paper");
const close=(a,b,eps=1e-6)=>assert.ok(Math.abs(a-b)<eps,a+" != "+b);
const html=d=>P.pages(d).map(page=>page.svg).join("");
const guide=d=>C.guide(d,C.assess(d));
const ageTip=d=>guide(d).find(t=>t.title==="e′ médio por idade");

test("Ficha vazia não gera normalidade, valores, curvas, anexos ou aprovação",()=>{
  const d=C.blank(),x=C.assess(d);
  assert.equal(x.generated,"");
  assert.deepEqual(x.rows,[]);
  assert.ok(C.review(d,x).length);
  assert.equal(P.pages(d).length,1);
  assert.doesNotMatch(html(d),/preservada|insuficiência|Simpson|P97/);
});
test("Cálculo de SC, massa e espessura com unidades e casas decimais",()=>{
  const x=C.assess({weight:"80",height:"180",sept:"10",pw:"10",dd:"50",e:"90",a:"60",septE:"8",latE:"12",rhythm:"Sinusal"});
  close(x.bsa,2);close(x.grams,181.976);close(x.mass,90.988);
  close(x.rwt,.4);close(x.annulus,10);close(x.ea,1.5);close(x.ee,9);
  assert.equal(C.num("0,55"),.55);
  for(const value of ["",NaN,"-4","10x","35,2.4","2e1"])assert.equal(C.num(value),null);
});
test("VAEi do equipamento não é indexado duas vezes. Origem ativa determina o resultado",()=>{
  const d={weight:"80",height:"180",lavi:"32",lav:"90"};
  assert.equal(C.assess(d).lavi,32);
  d.laMode="raw";assert.equal(C.assess(d).lavi,45);
  delete d.weight;assert.equal(C.assess(d).lavi,null);assert.ok(C.assess(d).errors.lav);
});
test("FEVE depende do método e a faixa depende de sexo e idade adulta",()=>{
  const d={method:"Volumes biplanares",ef:"68",edv:"120",esv:"48",sex:"male",age:"51"};
  const x=C.assess(d);close(x.ef,60);assert.deepEqual(x.indicators[0].range,[52,72]);
  d.sex="female";assert.deepEqual(C.assess(d).indicators[0].range,[54,74]);
  d.esv="130";assert.ok(C.assess(d).errors.esv);assert.equal(C.assess(d).ef,null);
  d.method="Visual";assert.equal(C.assess(d).ef,68);assert.equal(C.assess(d).indicators[0].range,null);
  d.age="17";assert.ok(C.assess(d).errors.age);
});
test("Guia responde à idade nos limites da tabela 6 e recua em cenários especiais",()=>{
  const d={rhythm:"Sinusal",septE:"7",latE:"9"};
  for(const [age,cut] of [[20,9],[39,9],[40,7],[65,7],[66,"6,5"]]){
    assert.ok(ageTip({...d,age}).text.includes("< "+cut+" cm/s"));
  }
  for(const extra of [{age:19},{age:40,rhythm:"Fibrilação atrial"},{age:30,special:true},{age:50,mr:"importante"}]){
    assert.equal(ageTip({...d,...extra}),undefined);
  }
  assert.ok(guide({...d,tr:"2,8",av:"2,6"}).some(t=>t.source==="aortic"));
  assert.ok(guide({...d,tr:"2,8"}).some(t=>t.title.includes("2,8")));
  assert.equal(C.assess({...d,rhythm:"Fibrilação atrial",e:80,a:65}).ea,null);
});
test("Exame anterior requer data anterior e confirmação. Débito é opcional",()=>{
  const d=C.sample();assert.deepEqual(C.review(d,C.assess(d)),[]);
  assert.ok(html(d).includes("Evolução das medidas"));
  assert.doesNotMatch(html(d),/Débito/);
  d.showCO=true;d.comparable=false;
  assert.match(html(d),/Débito/);assert.doesNotMatch(html(d),/Evolução das medidas/);
  d.priorDate=d.date;assert.ok(C.assess(d).errors.priorDate);
});
test("Sem percentil para distância pontual, método incompatível ou referência fora da faixa",()=>{
  const d=C.sample();assert.match(html(d),/P97,5/);
  d.imtMethod="point";assert.doesNotMatch(html(d),/P97,5|Escore Z/);
  d.age=82;d.imtMethod="diaz";assert.ok(C.assess(d).errors.imtMethod);
  assert.doesNotMatch(html(d),/P97,5/);
  d.imtMethod="engelen";assert.match(html(d),/P97,5/);
  d.imtOn=false;assert.doesNotMatch(html(d),/Carótidas comuns/);
});
test("Alteração da medida invalida a revisão da descrição manual",()=>{
  const d=C.sample();d.baseText=C.assess(d).generated;d.custom="Texto revisado.";d.dd="52";
  assert.ok(C.review(d,C.assess(d)).some(v=>v.includes("reconciliada")));
  assert.match(html(d),/Texto revisado/);
});
test("Anexo respeita seleção e ordem. Conteúdo do usuário é escapado",()=>{
  const d=C.sample();d.caseId="<script>fictício</script>";
  d.pictures=[{caption:"Escolha B",chosen:true},{caption:"Excluir C",chosen:false},{caption:"Escolha A",chosen:true}];
  const s=html(d);
  assert.ok(s.indexOf("Escolha B")<s.indexOf("Escolha A"));
  assert.doesNotMatch(s,/Excluir C|<script>|undefined|NaN|Infinity/);
  assert.match(s,/&lt;script&gt;/);
});
test("A4 multipágina com textos extensos mantém o rodapé e a identificação",()=>{
  const d=C.sample();d.custom="Observação sobre a aquisição. ".repeat(163);d.summary="Síntese. ".repeat(50);
  const pages=P.pages(d);
  assert.ok(pages.length>=5);
  for(const [i,p] of pages.entries()){
    assert.ok(p.svg.includes((i+1)+" de "+pages.length));
    assert.match(p.svg,/SEM VALIDADE CLÍNICA/);
    assert.doesNotMatch(p.svg,/undefined|NaN|Infinity/);
    assert.ok([...p.svg.matchAll(/<text x="[^"]+" y="([0-9.]+)"/g)].every(m=>+m[1]<=1024||[1059,1087].includes(+m[1])));
  }
});
