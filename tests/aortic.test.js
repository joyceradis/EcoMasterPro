const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../echo-core");
const P = require("../echo-paper");

const paper = d => P.pages(d).map(p=>p.svg).join("");
const reviewed = extra => ({...C.aorticSample(),asChecked:true,showAsNote:true,asTavi:true,...extra});
const calc = {asCalc:true,lvotD:"20",lvotVti:"24",avVti:"60",height:"180",weight:"80"};

test("Contexto, conferência e inclusão são independentes e começam desligados",()=>{
  const sample=C.aorticSample();
  assert.deepEqual(C.review(sample,C.assess(sample)),[]);
  for(const d of [C.blank(),C.sample(),sample,reviewed({asChecked:false}),reviewed({showAsNote:false}),
    ...["","unknown","asymptomatic",undefined].map(asContext=>reviewed({asContext}))]){
    assert.doesNotMatch(paper(d),/Observação ao clínico|TAVI|PROGRESS|Heart Team/);
  }
  const plain=paper(reviewed({asTavi:false}));
  assert.match(plain,/Observação ao clínico/);
  assert.match(plain,/gradiente médio/);
  assert.match(plain,/área valvar/);
  assert.doesNotMatch(plain,/TAVI|PROGRESS|Heart Team/);
  const withDiscussion=paper(reviewed());
  assert.match(withDiscussion,/Heart Team/);
  assert.equal(withDiscussion.match(/TAVI/g).length,1);
  assert.doesNotMatch(withDiscussion,/PROGRESS|Critérios de revisão|SBC 2026/);
});

test("Dados ausentes ou inválidos não disparam o texto nem simulam um gradiente baixo",()=>{
  for(const bad of [{age:"17"},{av:""},{grad:""},{ava:""},{ava:"0"},{av:"xyz"},{grad:"-1"}]){
    const d=reviewed(bad), a=C.assess(d).aortic;
    assert.ok(a.missing.length);
    assert.equal(a.note,"");
    assert.doesNotMatch(paper(d),/Observação ao clínico|TAVI/);
  }
  assert.deepEqual(C.assess(reviewed({grad:"",ava:"0,9"})).aortic.alerts,[]);
});

test("Discordâncias e baixo fluxo permitem observação neutra, sem a frase de intervenção",()=>{
  for(const extra of [{ava:"1",grad:"39"},{ava:"0,87"},{grad:40},{av:4},{svi:35},{svi:29},
    {av:"2,99"},{ava:"1,51"},{ava:"1,09"},{grad:"24,9"}]){
    const d=reviewed(extra), a=C.assess(d).aortic;
    assert.ok(a.alerts.length);
    assert.ok(a.note);
    assert.doesNotMatch(paper(d),/TAVI|Heart Team|Exclua erros/);
  }
  assert.match(C.assess(reviewed({ava:1,grad:39})).aortic.alerts[0],/baixo gradiente/);
  for(const extra of [{grad:25,ava:1.1,av:3},{grad:39,ava:1.5,av:3.99,svi:35.1}]){
    assert.equal(C.assess(reviewed(extra)).aortic.offerDiscussion,true);
  }
});

test("A frase adicional exige dados de fluxo, FEVE com método e confirmação clínica",()=>{
  for(const extra of [{svi:""},{svi:"inválido"},{ef:""},{method:""},{ef:50},{ef:68},{asTavi:false},
    {method:"Volumes biplanares",edv:100,esv:40,ef:30}]){
    assert.doesNotMatch(paper(reviewed(extra)),/TAVI/);
  }
  assert.match(paper(reviewed({method:"Volumes biplanares",edv:100,esv:60,ef:65})),/TAVI/);
});

test("Continuidade usa mm e cm, preserva o gradiente informado e não duplica a indexação",()=>{
  const d=reviewed(calc), x=C.assess(d);
  assert.ok(Math.abs(x.n.ava-Math.PI*24/60)<1e-9);
  assert.ok(Math.abs(x.n.svi-Math.PI*24/2)<1e-9);
  assert.equal(x.n.grad,31);
  assert.match(paper(d),/Continuidade/);
  const manual=C.assess({...d,asCalc:false,lvotD:"inválido"});
  assert.equal(manual.n.ava,1.2);
  assert.equal(manual.n.svi,38);
  assert.equal(manual.n.lvotD,undefined);
  assert.deepEqual(manual.errors,{});
  const partial=C.assess({...d,height:"",grad:""});
  assert.ok(partial.n.ava);
  assert.equal(partial.n.grad,undefined);
  assert.equal(partial.n.svi,undefined);
  for(const bad of [{lvotD:""},{avVti:"0"},{lvotVti:"x"},{lvotD:2},{avVti:"0,1"}]){
    const x=C.assess({...d,...bad});
    assert.equal(x.n.ava,undefined);
    assert.equal(x.aortic.note,"");
    assert.ok(Object.keys(x.errors).length);
  }
});

test("A observação editada não contamina a descrição manual e fica sujeita à revisão",()=>{
  const d=reviewed({asNote:"Rever <área> & fluxo.",custom:"Descrição livre.",asTavi:false});
  d.baseText=C.assess(d).generated;
  assert.deepEqual(C.review(d,C.assess(d)),[]);
  assert.match(paper(d),/Rever &lt;área&gt; &amp; fluxo/);
  assert.match(paper(d),/Descrição livre/);
  assert.doesNotMatch(d.baseText,/Rever|TAVI/);
  d.asNote="  ";
  assert.ok(C.review(d,C.assess(d)).some(s=>s.includes("observação")));
  d.showAsNote=false;
  assert.deepEqual(C.review(d,C.assess(d)),[]);
  assert.doesNotMatch(paper(d),/Observação ao clínico/);
});
