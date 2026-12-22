/* Modelo de estudo de ETT em adultos. Sem acesso à rede, ao DOM ou a dados persistentes. */
const EchoCore = (() => {
  "use strict";
  const imt = typeof module !== "undefined" ? require("./eim.js") : Eim;
  const sources = {
    report: ["ASE 2025 · Estrutura do laudo", "https://www.asecho.org/wp-content/uploads/2025/09/PIIS0894731725002925.pdf"],
    study: ["ASE 2019 · Aquisição do ETT", "https://www.asecho.org/wp-content/uploads/2019/01/2019_Comprehensive-TTE.pdf"],
    size: ["ASE/EACVI 2015 · Câmaras", "https://www.asecho.org/wp-content/uploads/2016/02/2015_ChamberQuantificationREV.pdf"],
    dias: ["ASE 2025 · Diástole, tabela 6", "https://www.asecho.org/wp-content/uploads/2025/07/Left-Ventricular-Diastolic-Function.pdf"],
    right: ["ASE 2025 · Coração direito", "https://www.asecho.org/wp-content/uploads/2026/08/ASE-Right-Heart-Guidelines-May-2025.pdf"],
    mitral: ["ASE 2017 · Regurgitações", "https://www.asecho.org/wp-content/uploads/2017/04/2017VavularRegurgitationGuideline.pdf"],
    aortic: ["EACVI/ASE 2017 · Estenose aórtica", "https://www.asecho.org/wp-content/uploads/2017/04/2017ValveStenosisGuideline.pdf"],
    valves: ["SBC 2026 · Quadros 22 e 28 e seção 6.6", "https://doi.org/10.36660/abc.20260796"],
    progress: ["PROGRESS · NEJM 2026", "https://doi.org/10.1056/NEJMoa2607326"],
    carotid: ["SBC 2025 · Seção 4.5.2", "https://pmc.ncbi.nlm.nih.gov/articles/PMC12674852/"],
    diaz: ["Diaz et al. 2018", "https://pmc.ncbi.nlm.nih.gov/articles/PMC5832113/"],
    engelen: ["Engelen et al. 2013", "https://doi.org/10.1093/eurheartj/ehs380"]
  };
  // Limites de entrada amplos para interceptar erros de unidade, sem classificação clínica.
  const fields = {
    age: ["Idade", "anos", 18, 120], height: ["Altura", "cm", 50, 270], weight: ["Peso", "kg", 10, 500],
    sys: ["PA sistólica", "mmHg", 1, 400], dia: ["PA diastólica", "mmHg", 1, 300],
    root: ["Raiz da aorta", "mm", 1, 150], asc: ["Aorta ascendente", "mm", 1, 150],
    la: ["Diâmetro do AE", "mm", 1, 180], rv: ["VD basal", "mm", 1, 160],
    sept: ["Septo diastólico", "mm", 1, 65], pw: ["Parede posterior", "mm", 1, 65],
    dd: ["DDVE", "mm", 1, 180], ds: ["DSVE", "mm", 1, 180],
    ef: ["FEVE", "%", 0, 100], edv: ["VDF do VE", "mL", 1, 1200], esv: ["VSF do VE", "mL", 0, 1200],
    lavi: ["Volume indexado do AE", "mL/m²", 1, 600], lav: ["Volume máximo do AE", "mL", 1, 1000],
    hr: ["Frequência cardíaca", "bpm", 1, 360], co: ["Débito informado", "L/min", 0.1, 40],
    e: ["Onda E", "cm/s", 1, 500], a: ["Onda A", "cm/s", 1, 500],
    septE: ["e′ septal", "cm/s", 0.1, 60], latE: ["e′ lateral", "cm/s", 0.1, 60],
    tapse: ["TAPSE", "mm", 0, 70], sPrime: ["S′ do VD", "cm/s", 0, 60],
    fac: ["FAC do VD", "%", 0, 100], tr: ["V. máx. da IT", "m/s", 0.1, 9],
    av: ["V. máx. aórtica", "m/s", 0.1, 9], grad: ["Gradiente médio Ao", "mmHg", 0, 250],
    ava: ["Área valvar aórtica", "cm²", 0.01, 10], svi: ["Volume sistólico indexado", "mL/m²", 0.1, 300],
    lvotD: ["Diâmetro da VSVE", "mm", 5, 80], lvotVti: ["VTI da VSVE", "cm", 0.1, 200],
    avVti: ["VTI aórtico", "cm", 0.1, 500],
    vc: ["Vena contracta mitral", "mm", 0, 60],
    oldEF: ["FEVE anterior", "%", 0, 100], oldLA: ["VAEi anterior", "mL/m²", 1, 600],
    oldMass: ["IMVE anterior", "g/m²", 1, 950]
  };
  const groups = [
    ["Aorta e câmaras", ["root","asc","la","rv","sept","pw","dd","ds"]],
    ["Função e volumes", ["ef","edv","esv","lavi","lav","hr","co"]],
    ["Fluxo mitral e Doppler tecidual", ["e","a","septE","latE"]],
    ["Coração direito", ["tapse","sPrime","fac","tr"]],
    ["Valvas", ["av","grad","lvotD","lvotVti","avVti","ava","svi","vc"]]
  ];
  const today = () => new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Sao_Paulo" }).format(new Date());
  function blank() {
    return { date:today(), unit:"mm", sex:"", method:"", laMode:"index", color:"#164E53", rhythm:"",
      clinic:"", specialty:"", doctor:"", logo:"", charts:true, echo:true, imtMethod:"point", pictures:[] };
  }
  function sample() {
    return { ...blank(), clinic:"Clínica Aurora", specialty:"Cardiologia e imagem", doctor:"Equipe de ecocardiografia",
      caseId:"Exemplo 01", code:"ECO-001", age:"48", sex:"female", height:"164", weight:"66",
      rhythm:"Sinusal", quality:"Boa", sys:"118",dia:"76", indication:"Acompanhamento clínico.",
      root:"31",asc:"32",la:"34",rv:"33",sept:"9",pw:"8",dd:"47",ds:"29",ef:"62",method:"Simpson biplanar",
      lavi:"29",laBiplane:true,hr:"71",co:"4,9",e:"78",a:"68",septE:"9",latE:"12",tapse:"23",sPrime:"14",tr:"2,2",av:"1,3",
      mitral:"Folhetos de aspecto habitual", mr:"discreta", vent:"Contratilidade segmentar preservada em repouso.",
      other:"Demais valvas sem alterações significativas. Sem derrame pericárdico.",
      summary:"Função sistólica biventricular preservada. Insuficiência mitral discreta. Sem outras alterações valvares significativas.",
      prior:true, priorDate:"2024-03-12", oldEF:"60",oldLA:"27",oldMass:"74",
      comparison:"Sem mudança relevante em relação ao exame anterior.", comparable:true,
      imtOn:true, imtMethod:"diaz", first:"0,53",second:"0,57", imtCurves:true,
      imtComment:"Médias da parede distante das carótidas comuns, em segmentos livres de placa.",
      sample:true };
  }
  function aorticSample() {
    return {...blank(), sample:true, clinic:"Clínica Aurora", doctor:"Equipe de ecocardiografia",
      caseId:"Exemplo 02", code:"ECO-002", age:"78", sex:"female", height:"162", weight:"63",
      indication:"Dispneia aos esforços. Reavaliação da valva aórtica.", rhythm:"Sinusal", quality:"Boa",
      sys:"128", dia:"74", hr:"72", ef:"42", method:"Simpson biplanar", av:"3,6", grad:"31", ava:"1,2", svi:"38",
      other:"Valva aórtica tricúspide, com calcificação e redução da abertura sistólica.",
      summary:"Estenose aórtica moderada. Função sistólica do ventrículo esquerdo reduzida.",
      asContext:"symptomatic"};
  }
  const isNum = Number.isFinite;
  const safe = v => String(v ?? "").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"")
    .replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
  const num = input => {
    const s = String(input ?? "").trim();
    return /^(?:\d+|\d*[.,]\d+)$/.test(s) && Number.isFinite(Number(s.replace(",","."))) ? Number(s.replace(",",".")) : null;
  };
  const fmt = (v, decimals=2) => isNum(v) ? Number(v.toFixed(decimals)).toString().replace(".",",") : "—";
  const brDate = v=> v ? v.split("-").reverse().join("/") : "—";
  const sexName = value => ({female:"Feminino",male:"Masculino"}[value] || "");
  const present = v=> String(v ?? "").trim() !== "";
  const groupText = pairs => pairs.filter(([label,val])=>isNum(val)).map(([label,val,u])=>label+" "+fmt(val)+" "+u).join(", ");
  const continuityKeys=["lvotD","lvotVti","avVti"];
  function continuity(n,bsa,errors) {
    for(const k of continuityKeys){
      if(!isNum(n[k])&&!errors[k])errors[k]="Medida necessária para a equação de continuidade.";
    }
    if(!continuityKeys.every(k=>isNum(n[k])))return;
    // Diâmetro em mm para raio em cm. As duas integrais são expressas em cm.
    const stroke=Math.PI*(n.lvotD/20)**2*n.lvotVti;
    const ava=stroke/n.avVti;
    const svi=bsa?stroke/bsa:null;
    if(ava<fields.ava[2] || ava>fields.ava[3] || (bsa && (svi<fields.svi[2] || svi>fields.svi[3]))){
      errors.lvotD="Resultado fora dos limites da simulação. Confira unidades, diâmetro e VTIs.";
      return;
    }
    n.ava=ava;
    if(bsa)n.svi=svi;
  }
  // O cenário é informado pelo médico. As faixas conferem o modelo de texto, sem atribuir grau ou indicar intervenção.
  function aorticReview(d,n,ef) {
    const symptomatic=d.asContext==="symptomatic";
    const missing=["age","av","grad","ava"].filter(k=>!isNum(n[k])).map(k=>fields[k][0]);
    const complete=!missing.length;
    const alerts=[];
    if(isNum(n.ava)&&n.ava<=1 && isNum(n.grad)&&n.grad<40)
      alerts.push("Área ≤ 1,0 cm² com gradiente médio < 40 mmHg. Exclua erros de medida e investigue possível estenose importante de baixo gradiente.");
    if(n.av>=4 || n.grad>=40)
      alerts.push("Velocidade ≥ 4 m/s ou gradiente médio ≥ 40 mmHg. Reavalie o grau informado e as condições de fluxo.");
    // Quadro 28 da SBC para área e gradiente. Tabela 3 da EACVI/ASE para velocidade.
    if(complete && !alerts.length && (n.grad<25||n.grad>39||n.ava<1.1||n.ava>1.5||n.av<3))
      alerts.push("Há medidas fora das faixas de referência do modelo. Confira a concordância entre área, velocidade e gradiente antes de manter o grau informado.");
    if(isNum(n.svi)&&n.svi<=35)alerts.push("Volume sistólico indexado ≤ 35 mL/m². Confira o fluxo e interprete o gradiente em conjunto com a FEVE.");
    const draft=d.asNote??"Diante dos sintomas relatados, sugere-se correlação clínica e investigação de outras causas. Se houver discordância entre o quadro clínico e os achados ecocardiográficos, recomenda-se rever o gradiente médio transvalvar, a área valvar aórtica pela equação de continuidade e o fluxo.";
    const checked=symptomatic && complete && d.asChecked===true;
    const include=checked && d.showAsNote===true;
    // Frase opcional restrita ao exemplo com FEVE reduzida e confirmação clínica explícita.
    const offerDiscussion=include && !alerts.length && isNum(n.svi) && isNum(ef) && ef<50 && !!d.method;
    const discussion="Na presença de disfunção ventricular e sintomas persistentes em classe funcional III ou IV apesar do tratamento otimizado, considerar discussão pelo Heart Team sobre eventual benefício da TAVI para alívio dos sintomas.";
    const note=include && draft.trim() ? [draft.trim(),offerDiscussion&&d.asTavi===true?discussion:""].filter(Boolean).join(" ") : "";
    return {symptomatic,missing,complete,alerts,checked,include,draft,offerDiscussion,discussion,note};
  }
  function assess(d) {
    const errors = {}, n = {};
    for (const [key, [label,unit,min,max]] of Object.entries(fields)) {
      if(d.asCalc?["ava","svi"].includes(key):continuityKeys.includes(key))continue;
      if ((key.startsWith("old") && !d.prior) || (key==="lav" && d.laMode!=="raw") ||
          (["edv","esv"].includes(key) && d.method!=="Volumes biplanares") ||
          (key==="ef" && d.method==="Volumes biplanares") ||
          (key==="lavi" && d.laMode==="raw")) continue;
      if (!present(d[key])) continue;
      const v=num(d[key]);
      if (v===null || v<min || v>max || (key==="age" && !Number.isInteger(v))) {
        errors[key]=key==="age" ? "Use idade inteira de 18 a 120 anos." : `Confira ${label} (${unit}), de ${fmt(min)} a ${fmt(max)}.`;
      } else n[key]=v;
    }
    if(n.sys && n.dia && n.sys<=n.dia) errors.dia="Confira a ordem das pressões arteriais.";
    if(n.ds>n.dd) errors.ds="DSVE maior que DDVE. Confira os dois diâmetros.";
    if(n.esv>n.edv) errors.esv="VSF maior que VDF. Confira os volumes.";
    if(d.prior && (!d.priorDate || !d.date || d.priorDate>=d.date)) errors.priorDate="O comparativo precisa de uma data anterior à do exame.";
    const bsa=n.height&&n.weight? Math.sqrt(n.height*n.weight/3600) : null;
    if(d.asCalc)continuity(n,bsa,errors);
    const grams=n.dd&&n.sept&&n.pw ? .8*1.04*(((n.dd+n.sept+n.pw)/10)**3-(n.dd/10)**3)+.6 : null;
    const mass=grams&&bsa ? grams/bsa : null;
    const rwt=n.dd&&n.pw ? 2*n.pw/n.dd : null;
    const lavi=d.laMode==="raw" ? (n.lav&&bsa ? n.lav/bsa : null) : n.lavi;
    const fromVol=n.edv && isNum(n.esv) && !errors.esv ? 100*(n.edv-n.esv)/n.edv : null;
    const ef=d.method==="Volumes biplanares" ? fromVol : n.ef;
    const simpson=["Simpson biplanar","Volumes biplanares"].includes(d.method);
    if(d.method==="Volumes biplanares" && !isNum(fromVol)) errors.edv="Informe VDF e VSF biplanares para calcular a FEVE.";
    if(d.laMode==="raw" && n.lav && !bsa) errors.lav="Para indexar o volume, informe peso e altura na ficha.";
    const annulus=n.septE&&n.latE?(n.septE+n.latE)/2:null;
    const ea=n.e&&n.a&&d.rhythm==="Sinusal"?n.e/n.a:null;
    const ee=n.e&&annulus ? n.e/annulus:null;
    const female=d.sex==="female", adult=!!n.age, known=adult&&!!sexName(d.sex);
    const previous=d.prior && d.comparable && !errors.priorDate;
    const indicators=[
      ["FEVE",ef,"%",known&&simpson ? (female?[54,74]:[52,72]):null,0,100,n.oldEF,"Função sistólica"],
      ["Volume do AE indexado",lavi,"mL/m²",adult && d.laBiplane ? [16,34] :null,0,60,n.oldLA,"Átrio esquerdo"],
      ["Massa do VE indexada",mass,"g/m²",known ? (female?[43,95]:[49,115]):null,0,180,n.oldMass,"Massa ventricular"]
    ].filter(item=>isNum(item[1])).map(([label,value,unit,range,min,max,old,sub])=>
      ({label,value,unit,range,min,max:Math.max(max,Math.ceil(value*1.1),previous&&old?Math.ceil(old*1.1):0),old:previous?old:null,sub}));
    let carotid=null;
    if(d.imtOn) {
      const b=imt.bilateral(d.first,d.second,d.unit);
      if(!b.sides) errors.first=b.message;
      else {
        const row=imt.compare(n.age,d.sex,b.mm).find(r=>r.id===d.imtMethod);
        carotid={...b,row:row && isNum(row.z) ? row : null};
        if (d.imtCurves && d.imtMethod!=="point" && !carotid.row) errors.imtMethod="Referência indisponível para esta idade e sexo. Confira a ficha ou desative a curva.";
      }
    }
    const rows=[];
    const add=(label,val,unit,method="",precision=2)=>{if(isNum(val))rows.push([label,fmt(val,precision),unit,method])};
    for (const [name,keys] of groups) {
      const start=rows.length;
      keys.forEach(k=>{
        if(k==="co" && !d.showCO) return;
        if(k==="ef") return add("Fração de ejeção do VE",ef,"%",d.method||"Método não informado",1);
        if(k==="lavi") return add("Volume do AE indexado",lavi,"mL/m²",d.laMode==="raw"?"Volume / SC":"Informado pelo aparelho",1);
        const [label,unit]=fields[k];
        if(k==="ava"||k==="svi")return add(label,n[k],unit,d.asCalc?(k==="ava"?"Continuidade":"VS da VSVE / SC"):"Informado");
        add(label,n[k],unit,k==="rv"?"A4C focada":k==="vc"?"Largura":k==="lav"&&d.laBiplane?"Biplanar":"");
      });
      if(keys.includes("dd")) {
        add("Massa do VE",grams,"g","Método linear",1);
        add("Massa do VE indexada",mass,"g/m²","Método linear / SC",1);
        add("Espessura relativa da parede",rwt,"","2 × PP / DDVE");
      }
      if(keys.includes("e")){
        add("E/A",ea,"","Fluxo mitral");
        add("E/e′ médio",ee,"","E / média dos e′");
      }
      if(start!==rows.length)rows.splice(start,0,[name]);
    }
    const blocks=[];
    function write(title,parts){
      const t=parts.filter(p=>p?.trim()).join(" ");
      if(t)blocks.push([title,t]);
    }
    const dims=groupText([["DDVE",n.dd,"mm"],["DSVE",n.ds,"mm"],["septo",n.sept,"mm"],["parede posterior",n.pw,"mm"]]);
    write("Ventrículo esquerdo",[dims?dims+".":"",isNum(ef)?`Fração de ejeção de ${fmt(ef,1)}%${d.method?" ("+d.method+")":""}.`:"",d.vent]);
    write("Átrios e câmaras direitas",[isNum(lavi)?`Volume do átrio esquerdo indexado de ${fmt(lavi,1)} mL/m².`:"",
      isNum(n.rv)?`Diâmetro basal do VD de ${fmt(n.rv)} mm.`:"",isNum(n.tapse)?`TAPSE de ${fmt(n.tapse)} mm.`:"",d.rightText]);
    write("Valva mitral",[d.mitral?d.mitral+".":"",d.mitralText,d.mr?(d.mr==="ausente"?"Sem insuficiência mitral.":"Insuficiência mitral "+d.mr+"."):""]);
    const dop=groupText([["Relação E/A",ea,""],["E/e′ médio",ee,""],["velocidade máxima da IT",n.tr,"m/s"]]).replace(/ +,/g,",").trim();
    write("Doppler e função diastólica",[dop?dop.charAt(0).toUpperCase()+dop.slice(1)+".":"",d.diastole]);
    const ao=groupText([["Raiz aórtica",n.root,"mm"],["aorta ascendente",n.asc,"mm"]]);
    write("Aorta e demais estruturas",[ao?ao+".":"",d.other]);
    if(d.showCO&&n.co) write("Hemodinâmica",[`Débito cardíaco informado de ${fmt(n.co)} L/min.`]);
    if(d.limitations)write("Limitações",[d.limitations]);
    const generated=blocks.map(([label,t])=>label+"\n"+t).join("\n\n");
    const aortic=aorticReview(d,n,ef);
    return {n,bsa,grams,mass,rwt,lavi,ef,ea,ee,annulus,indicators,carotid,rows,blocks,generated,errors,previous,aortic};
  }
function guide(d, x) {
    const {n,ef,lavi,annulus}=x;
    const suggestions=[];
    const tip=(group,title,text,source)=>suggestions.push({group,title,text,source});
    if(!n.age)tip("patient","Antes de medir","Confirme a idade. Este roteiro abrange apenas o ecocardiograma transtorácico em adultos.","report");
    if(!x.bsa)tip("patient","Indexação","Colete altura e peso para calcular a superfície corporal. Se o aparelho já forneceu o volume indexado do AE, registre-o diretamente.","size");
    if(!d.quality || d.quality==="Limitada")tip("patient","Qualidade da janela","Registre as limitações e identifique os segmentos mal visualizados. Se o contorno for inadequado, discuta o protocolo de realce com o responsável.","study");
    if(!n.root || !n.dd)tip("linear","Paraesternal longo","No fim da diástole, meça o VE perpendicularmente ao eixo longo, ao nível das pontas dos folhetos mitrais. Registre a raiz e a ascendente em campos separados.","size");
    if([n.sept,n.dd,n.pw].some(isNum) && !x.grams)tip("linear","Complete as medidas lineares","Para estimar a massa, confira septo, DDVE e parede posterior na mesma fase. Distorção geométrica e pequenas diferenças de medida afetam o cálculo cúbico.","size");
    if(!n.rv)tip("linear","Ventrículo direito","Obtenha uma apical de quatro câmaras focada no VD e meça o diâmetro basal no fim da diástole. Confirme o plano antes de transcrever o valor.","right");
    if(!isNum(ef) || !d.method || d.method==="Teichholz")tip("volumes","Função do VE","Se a janela permitir, adquira A4C e A2C sem encurtamento apical. Trace o endocárdio na diástole e na sístole para Simpson biplanar. Confirme o método da FEVE exibida.","size");
    if(!isNum(lavi)||!d.laBiplane||n.la||lavi>34)tip("volumes","Volume do átrio esquerdo",
      (lavi>34 && d.laBiplane?"VAEi acima de 34 mL/m² pelo método biplanar. ":"")+
      "Otimize A4C e A2C para o próprio átrio no volume máximo. Exclua veias pulmonares e apêndice. Se o contorno parecer curto, repita antes de aceitar. Diâmetro isolado não substitui volume.","study");
    if(d.rhythm!=="Sinusal"||d.special||["moderada","importante"].includes(d.mr)){
      tip("doppler","Escolha o protocolo antes de interpretar",d.rhythm?
        "Revise as recomendações específicas para o ritmo e a condição mitral. O roteiro geral de pressões de enchimento pode ser inadequado neste cenário.":
        "Registre o ritmo. Em fibrilação atrial, doença mitral significativa e outras situações especiais, o algoritmo geral pode não se aplicar.","dias");
    }else{
      if(!n.e||!n.a||!annulus)tip("doppler","Fluxo mitral e Doppler tecidual","Registre E e A no nível das pontas dos folhetos e e′ nos anéis septal e lateral. Confira alinhamento e fusão de ondas. Integre volume atrial e velocidade da IT.","dias");
      if(n.age>=20&&annulus){
        const cutoff=n.age<=39?9:n.age<=65?7:6.5;
        const ageGroup=n.age<=39?"20–39 anos":n.age<=65?"40–65 anos":"acima de 65 anos";
        tip("doppler","e′ médio por idade",`${fmt(annulus)} cm/s. Para ${ageGroup}, a tabela 6 admite como critério etário alternativo e′ médio < ${fmt(cutoff)} cm/s. ${annulus<cutoff?"Abaixo do corte, confira o traçado e integre E/A, E/e′, VAEi e IT.":"O valor não está abaixo deste corte."} Esse dado isolado não gradua disfunção.`,"dias");
      }
    }
    if(n.tr>=2.8)tip("doppler","Velocidade da IT a partir de 2,8 m/s","Reconfira o envelope completo por Doppler contínuo em múltiplas janelas. Verifique obstrução da via de saída, VD, septo, artéria pulmonar, AD e VCI. Esta velocidade isolada não confirma hipertensão pulmonar.","right");
    if(!isNum(n.tapse)||(!isNum(n.fac)&&!isNum(n.sPrime)))tip("doppler","Função do VD","Integre um parâmetro longitudinal, como TAPSE ou S′, a uma avaliação de função global, como FAC se viável. Reveja o alinhamento e a janela focada.","right");
    if(d.asContext||n.av>=2.6||n.grad>=20||isNum(n.ava)&&n.ava<=1.5)tip("doppler","Rever a hemodinâmica aórtica","Examine múltiplas janelas com Doppler contínuo, incluindo paraesternal direita se viável. Documente maior velocidade, gradiente médio, diâmetro e VTI da via de saída e VTI aórtico para conferir a área por continuidade. Verifique fluxo e PA se houver discordância.","aortic");
    if(d.mitral?.includes("Prolapso")||d.mr&&d.mr!=="ausente")tip("findings","Caracterize a insuficiência mitral","Confirme o mecanismo e o segmento em múltiplos planos. Integre Doppler colorido e contínuo, vena contracta quando aplicável e repercussão em AE e VE. Um jato excêntrico pode parecer pequeno.","mitral");
    if(d.imtOn)tip("carotid","A aquisição vascular tem protocolo próprio","Confirme o segmento, a técnica e a ausência de placa na região medida. Distâncias pontuais ficam sem curva. A EIM isolada não define risco nem substitui a pesquisa de placa.","carotid");
    tip("review","Antes de liberar a simulação","Revise função de ambos os ventrículos, valvopatias, achados positivos e negativos pertinentes, qualidade técnica e comparação com exames disponíveis. A conclusão cabe ao médico.","report");
    return suggestions;
  }
  function review(d,x){
    const missing=Object.values(x.errors);
    if(!d.caseId?.trim()||!d.date||!x.n.age||!sexName(d.sex))missing.push("Complete identificação fictícia, data, idade e sexo.");
    if(!d.clinic?.trim()||!d.doctor?.trim())missing.push("Identifique a clínica e o responsável fictícios.");
    if(!d.quality||!d.rhythm||!d.indication?.trim())missing.push("Registre indicação, ritmo e qualidade na ficha.");
    if(d.quality==="Limitada"&&!d.limitations?.trim())missing.push("Descreva a limitação da janela em Achados.");
    if(isNum(x.ef)&&!d.method)missing.push("Informe o método da FEVE.");
    if(!x.rows.length)missing.push("Preencha as medidas do estudo.");
    if(!d.summary?.trim())missing.push("Redija a síntese médica.");
    if(x.aortic.include&&!x.aortic.note)missing.push("Preencha a observação ao clínico ou desmarque sua inclusão.");
    if(d.prior&&!d.comparison?.trim())missing.push("Registre a comparação com o exame anterior.");
    if(d.custom!=null && !d.custom.trim())missing.push("Complete ou restaure a descrição.");
    if(d.custom!=null && d.baseText!==x.generated)missing.push("A descrição editada precisa ser reconciliada com os dados atuais.");
    return missing;
  }
  return {blank,sample,aorticSample,fields,groups,sources,assess,guide,review,num,fmt,brDate,sexName,safe,isNum,
    curve:(age,sex,model)=>imt.compare(age,sex).find(row=>row.id===model)};
})();
if(typeof module!=="undefined") module.exports=EchoCore;
