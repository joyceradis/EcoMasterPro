(() => {
  "use strict";
  const oldRoutes=["#eim","#calculadoras","#referencias","#fluxo","#pro"];
  if(oldRoutes.includes(location.hash)){location.replace("referencia.html"+location.hash);return;}
  const C=EchoCore,P=EchoPaper;
  const {safe:S,fmt:F,isNum}=C;
  const $=s=>document.querySelector(s);
  const icon=id=>`<svg class="ico" aria-hidden="true"><use href="#${id}"/></svg>`;
  const act=(k,l,c="mini",attr="")=>`<button type="button" data-act="${k}" class="${c}" ${attr}>${l}</button>`;
  const source=id=>`<a target="_blank" rel="noopener" href="${C.sources[id][1]}">${C.sources[id][0]} ↗</a>`;
  const colors={"#164E53":"Verde petróleo","#852D46":"Bordô","#183660":"Azul marinho","#5F4777":"Ameixa","#292E34":"Grafite"};
  const palette=(value,key)=>Object.entries(colors).map(([c,label])=>act(key,"","swatch",
    `data-color="${c}" aria-pressed="${value===c}" title="${label}" aria-label="${label}" style="background:${c};color:${c}"`)).join("");
  const stages=[
    ["Ficha","Dados do exame","Secretaria · Identificação"],
    ["Medidas","Digitação em sequência","Secretaria · Ditado"],
    ["Achados","Descrição do exame","Registro do ditado médico"],
    ["Imagens","Seleção de imagens","Médico · Galeria"],
    ["Revisão","Revisão médica","Médico · Conferência final"],
    ["Identidade","Minha clínica","Identidade visual"]
  ];
  const defaultDemo=C.sample();
  let d=null,stage=0,backStage=0,current=0,guide=false,dirty=false,approved=false,focusGroup="",sheets=[],x;
  let pending=null,timer=0,coverPage="Síntese",busy=false,revision=0,focusKey="";
  const editor=$("#editor"),dialog=$("#dialog");
  function message(t){
    clearTimeout(timer);$("#toast").textContent=t;$("#toast").hidden=false;
    timer=setTimeout(()=>$("#toast").hidden=true,3900);
  }
  function modal(title,body,proof=false){
    $("#dialogTitle").textContent=title;$("#dialogBody").innerHTML=body;
    dialog.classList.toggle("proof",proof);dialog.showModal();dialog.scrollTop=0;
  }
  function ask(title,body,button,fn){
    pending=fn;
    modal(title,`<p>${body}</p><div class="step-actions">${act("close","Cancelar")}${act("confirm",button,"primary red")}</div>`);
  }
  function displayPages(pages) {
    modal("Prévia do laudo · "+pages.length+" págs.",pages.map(s=>`<div class="paper">${s.svg}</div>`).join(""),true);
  }
  function cover(){
    const pages=P.pages(defaultDemo);
    $("#coverTabs").innerHTML=["Síntese","Evolução","Carótidas"].map((tab,i)=>act("coverTab",i?tab:"Laudo","",`data-tab="${tab}" aria-pressed="${coverPage===tab}"`)).join("");
    $("#cover").innerHTML=(pages.find(p=>p.tab===coverPage)||pages[0]).svg;
    $("#coverPalette").innerHTML=palette(defaultDemo.color,"coverColor");
  }
  function ageDemo(age){
    document.querySelectorAll("[data-age]").forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.age===String(age))));
    const a={age:String(age),rhythm:"Sinusal",septE:"7",latE:"9"};
    $("#ageTip").textContent=C.guide(a,C.assess(a)).find(t=>t.title==="e′ médio por idade").text;
  }
  // Exemplos sintéticos para a galeria, sempre identificados como ilustrações.
  function schematic(i) {
    const canvas=document.createElement("canvas");canvas.width=920;canvas.height=520;
    const ctx=canvas.getContext("2d"),names=["Fluxo mitral","Anel mitral","Via de saída do VE"];
    ctx.fillStyle="#102331";ctx.fillRect(0,0,920,520);ctx.strokeStyle="#365263";ctx.lineWidth=1;
    const baseline=i===0?402:206;
    for(let xx=65;xx<=860;xx+=40){ctx.beginPath();ctx.moveTo(xx,90);ctx.lineTo(xx,449);ctx.stroke()}
    for(let y=90;y<450;y+=40){ctx.beginPath();ctx.moveTo(65,y);ctx.lineTo(865,y);ctx.stroke()}
    ctx.fillStyle="#f3f9f9";ctx.font="bold 24px Arial";ctx.fillText(names[i],65,56);
    ctx.fillStyle="#a0c8c8";ctx.font="20px Arial";ctx.fillText("ESQUEMA DIDÁTICO    /    SEM DADOS CLÍNICOS",65,489);
    ctx.beginPath();ctx.moveTo(65,baseline);ctx.lineTo(865,baseline);ctx.strokeStyle="#bfd1d8";ctx.lineWidth=2;ctx.stroke();
    const waves=[[[110,-245,45,"E"],[237,-155,29,"A"]],[[57,-77,31,"s′"],[166,142,30,"e′"],[263,85,22,"a′"]],[[155,178,69,""]]][i];
    ctx.beginPath();
    for(let u=0;u<=800;u++){
      const y=waves.reduce((s,[c,h,w])=>s+h*Math.exp(-Math.pow(((u%400)-c)/w,2)),baseline);
      ctx.lineTo(u+65,y);
    }
    ctx.lineWidth=4;ctx.strokeStyle="#9df2db";ctx.stroke();
    ctx.lineTo(865,baseline);ctx.lineTo(65,baseline);ctx.fillStyle="rgba(148,231,221,.21)";ctx.fill();
    ctx.font="22px Arial";ctx.fillStyle="white";
    waves.forEach(([c,h,w,t])=>ctx.fillText(t,c+60,baseline+h+(h<0?-10:28)));
    return {src:canvas.toDataURL(),caption:names[i],synthetic:true,chosen:i!==1};
  }
  function begin(sample=false,target=0,guided=false) {
    if(busy)return;
    function open(){
      const old=d;
      d=sample==="aortic"?C.aorticSample():sample?C.sample():C.blank();
      if(sample)d.color=defaultDemo.color;
      if(sample===true)d.pictures=[0,1,2].map(schematic);
      if(old&&!old.sample&&!sample)for(const k of ["clinic","doctor","specialty","color","logo"])d[k]=old[k];
      approved=false;guide=guided;dirty=false;revision++;backStage=0;
      showWork(target);
    }
    if(d&&dirty)ask("Substituir a ficha aberta?","Isto remove medidas, textos e imagens da simulação atual. Não há cópia salva.",sample?"Carregar exemplo":"Iniciar outra ficha",open);
    else open();
  }
  function showWork(target){
    $("#landing").hidden=true;$("#work").hidden=false;history.replaceState(null,"","#exame");go(target);
  }
  function go(i){
    if(i===5&&stage!==5)backStage=stage;
    stage=i;current=0;focusGroup=["patient","linear","findings","pictures","review","clinic"][i];
    renderEditor();refresh(true);window.scrollTo({top:0,behavior:"instant"});
    const step=$("#steps [aria-current]");
    if(step)$("#steps").scrollLeft=Math.max(0,step.offsetLeft-76);
  }
  function home(){
    $("#work").hidden=true;$("#landing").hidden=false;history.replaceState(null,"","#top");
    window.scrollTo({top:0,behavior:"instant"});
  }
  function changed(){
    revision++;approved=false;dirty=true;
    if($("#approve"))$("#approve").checked=false;
  }
  const group=(title,html,tag="",help="")=>`<section data-group="${tag}"><h3>${title}</h3>${help?"<p>"+help+"</p>":""}${html}</section>`;
  const grid=(...h)=>`<div class="grid">${h.join("")}</div>`;
  const error=k=>`<small class="error" data-error="${k}"></small>`;
  const input=(k,t,ph="",max=70,full=false,type="text")=>`<label class="${full?"full":""}">${t}<input autocomplete="off" data-key="${k}" type="${type}" maxlength="${max}" value="${S(d[k])}" placeholder="${S(ph)}">${error(k)}</label>`;
  const area=(k,t,ph="",len=450,rows=3,value=d[k])=>`<label class="full">${t}<textarea autocomplete="off" data-key="${k}" rows="${rows}" maxlength="${len}" placeholder="${S(ph)}">${S(value)}</textarea></label>`;
  const select=(k,title,opts,full=false,optional=true)=>`<label class="${full?"full":""}">${title}<select data-key="${k}">${optional?'<option value="">Selecionar</option>':""}${opts.map(opt=>{
    const [v,l]=Array.isArray(opt)?opt:[opt,opt];
    return `<option value="${S(v)}" ${v===d[k]?"selected":""}>${S(l)}</option>`;
  }).join("")}</select>${error(k)}</label>`;
  const number=(k,label,unit)=>`<label>${label||C.fields[k][0]}<span class="number"><input autocomplete="off" inputmode="${k==="age"?"numeric":"decimal"}" type="text" placeholder="—" maxlength="9" data-key="${k}" value="${S(d[k])}"><span>${unit||C.fields[k][1]}</span></span>${error(k)}</label>`;
  const numbers=(...keys)=>grid(...keys.map(k=>number(k)));
  const check=(k,t)=>`<label class="check"><input type="checkbox" data-key="${k}" ${d[k]?"checked":""}>${t}</label>`;
  const strip=id=>`<div class="strip" id="${id}"></div>`;
  function patient(){
    return group("Identificação",grid(input("caseId","Identificador fictício","Exemplo 02",50),input("code","Código do exame","ECO-002",19),
      input("date","Data do exame","",10,false,"date"),number("age"),select("sex","Sexo da referência",[["female","Feminino"],["male","Masculino"]]),
      select("rhythm","Ritmo",["Sinusal","Fibrilação atrial","Estimulado","Outro"])),
      "patient","Use um caso de estudo. A identificação aparecerá em todas as páginas.")+
      group("Condições do exame",numbers("height","weight","sys","dia")+strip("bodyStats")+
        grid(select("quality","Janela acústica",["Boa","Regular","Limitada"]),input("device","Equipamento opcional","Modelo",50),
        area("indication","Indicação clínica","Motivo do exame",220,2))+
        check("special","Situação especial na avaliação diastólica (prótese, estenose mitral, calcificação anular relevante ou outra)."),"patient")+
      group("Exame anterior",check("prior","Há um estudo anterior para comparar.")+(d.prior?
        grid(input("priorDate","Data anterior","",10,false,"date"),number("oldEF"),number("oldLA"),number("oldMass"))+
        check("comparable","Métodos e unidades conferidos pelo médico para comparação numérica.")+
        grid(area("comparison","Comparação médica","Descreva o que mudou ou a razão que impede comparar.",220,2)):""),"patient");
  }
  function measures(){
    const derived=d.method==="Volumes biplanares";
    return `<p>Digite na ordem do ditado. <b>Enter</b> avança e <b>Shift + Enter</b> volta. Confira o rótulo e a unidade antes de aceitar um número.</p>`+
      group("Aorta e câmaras",numbers("root","asc","la","rv","sept","pw","dd","ds")+strip("massStats"),"linear","VD basal em apical focada. Medidas do VE em milímetros.")+
      group("Ventrículo esquerdo",grid(derived?"":number("ef"),select("method","Método da FEVE",["Simpson biplanar","3D","Teichholz","Visual","Volumes biplanares"],derived))+
        (derived?numbers("edv","esv")+strip("efStats"):'<p>Escolha “Volumes biplanares” para calcular a FEVE a partir de VDF e VSF.</p>'),"volumes")+
      group("Átrio esquerdo",grid(select("laMode","O aparelho exibiu",[
        ["index","Indexado · mL/m²"],["raw","Volume · mL"]],false,false),number(d.laMode==="raw"?"lav":"lavi"))+
        check("laBiplane","Volume máximo biplanar confirmado em A4C e A2C.")+strip("laStats")+
        act("redoLA","Refazer medida do AE","inline-action")+
        (d.previousLA?`<small class="note">Antes da repetição · ${S(d.previousLA)}. Só o novo valor vai ao laudo.</small>`:""),"volumes")+
      group("Ritmo e débito",numbers("hr","co")+check("showCO","Incluir o débito informado pelo aparelho no laudo."),"volumes")+
      group("Doppler",numbers("e","a","septE","latE","tapse","sPrime","fac","tr","vc")+strip("dopStats"),"doppler")+
      group("Valva aórtica",numbers("av","grad")+
        '<p>Confira o alinhamento em múltiplas janelas e o traçado do envelope do Doppler contínuo. Registre o gradiente médio de toda a ejeção.</p>'+
        check("asCalc","Usar a equação de continuidade para recalcular a área valvar.")+
        (d.asCalc?numbers("lvotD","lvotVti","avVti")+strip("asStats")+
          '<p>Confira o diâmetro da via de saída do VE (VSVE) em mm e os VTIs em cm. Peso e altura permitem indexar o volume sistólico. Os cálculos substituem os valores manuais no laudo enquanto esta opção estiver ativa.</p>':
          numbers("ava","svi")+'<p>Informe o volume sistólico já indexado da via de saída do VE, se disponível. Em Revisão, o médico pode incluir uma observação ao clínico.</p>')+
        (d.asContext?'<button class="inline-action" data-step="4">Voltar à revisão médica</button>':""),"doppler")+
      group("Carótidas",check("imtOn","Adicionar anexo de EIM carotídea.")+
        (d.imtOn?grid(select("imtMethod","Técnica de aquisição",[
          ["point","Distância pontual / desconhecida"],["diaz","Modo B semiautomático · Diaz"],["engelen","Echo-tracking · Engelen"]],true,false),
          select("unit","Unidade dos dois valores",["mm","cm"],true,false),
          number("first","Carótida direita",d.unit),number("second","Carótida esquerda",d.unit))+
        (d.imtMethod==="point"?"<p>Distâncias pontuais ficam sem curva de referência.</p>":check("imtCurves","Confirmo médias segmentares bilaterais compatíveis com o protocolo selecionado. Incluir curva por idade e sexo."))+
        strip("imtStats")+grid(area("imtComment","Técnica e observações vasculares","Região e tipo de medida, limitações e achados.",200,2)):""),"carotid");
  }
  function findings(){
    return group("Valva mitral",grid(select("mitral","Morfologia ditada",["Folhetos de aspecto habitual","Prolapso do folheto anterior","Prolapso do folheto posterior","Prolapso de ambos os folhetos","Espessamento dos folhetos"],true),
      select("mr","Insuficiência mitral",["ausente","mínima","discreta","moderada","importante"],true),
      area("mitralText","Complemento","Aspecto das bordas, localização e mobilidade.",300,2)),
      "findings","Transcreva apenas os achados descritos pelo médico. Deixe os demais campos em branco.")+
      group("Descrição por estrutura",grid(
        area("vent","Ventrículo esquerdo","Função sistólica e contratilidade segmentar.",300,2),
        area("rightText","Átrios e ventrículo direito","Dimensões, função e demais achados.",300,2),
        area("diastole","Doppler e diástole","Interpretação médica.",300,2),
        area("other","Demais valvas, aorta e pericárdio","Inclua outros achados pertinentes.",550),
        area("limitations","Limitações técnicas","Descreva se aplicável.",250,2)),"findings")+
      group("Texto produzido pelas medidas",'<div id="generated" class="autotext"></div>',"findings");
  }
  function clinic(){
    return group("Cabeçalho do laudo",grid(input("clinic","Nome da clínica","Nome de demonstração",36,true),
        input("specialty","Linha complementar","Cardiologia e imagem",50,true),input("doctor","Responsável fictício no rodapé","Equipe ou médico do exemplo",50,true))+
      `<label class="upload">Inserir logotipo · PNG, JPEG ou WebP<input type="file" id="logo" accept="image/jpeg,image/png,image/webp"></label>`+
        (d.logo?`<img alt="Logotipo escolhido" class="logo-sample" src="${d.logo}">${act("removeLogo","Remover logo","inline-action")}`:""),
        "clinic","Use uma marca autorizada. O cabeçalho vale para todas as páginas e não equivale a uma assinatura.")+
      group("Cor de destaque",`<div class="swatches">${palette(d.color,"brandColor")}</div><p>${colors[d.color]}. A marca fica apenas na aba atual.</p>`)+
      group("Composição",check("charts","Mostrar gráficos das medidas disponíveis na síntese."));
  }
function gallery(){
    const pics=d.pictures.map((p,i)=>`<article class="pic ${p.chosen?"chosen":""}">
      <button style="width:100%" data-photo="${i}" data-op="look" aria-label="Ver imagem ${i+1}"><img src="${p.src}" alt="${S(p.caption)}"></button>
      <label class="check"><input type="checkbox" data-pick="${i}" ${p.chosen?"checked":""}>Incluir no laudo</label>
      <input type="text" autocomplete="off" aria-label="Legenda da imagem ${i+1}" data-caption="${i}" maxlength="42" value="${S(p.caption)}">
      ${p.synthetic?"<small>Ilustração simulada</small>":""}
      <div class="buttons"><button data-photo="${i}" data-op="up" aria-label="Mover imagem para antes" ${i?"":"disabled"}>←</button>
      <button data-photo="${i}" data-op="down" aria-label="Mover imagem para depois" ${i===d.pictures.length-1?"disabled":""}>→</button>
      <button data-photo="${i}" data-op="remove">Remover</button></div></article>`).join("");
    return `<p>Use imagens fictícias ou totalmente desidentificadas. Confira inclusive os dados gravados nos pixels. O EcoMaster não anonimiza arquivos.</p>
      <label class="upload">${icon("camera")}Selecionar imagens do computador ou celular
      <input type="file" id="photos" multiple accept="image/jpeg,image/png,image/webp"></label>
      <p>Até 12 imagens PNG, JPEG ou WebP de 12 MB cada. Sem conexão DICOM. O PDF traz apenas as selecionadas, na ordem abaixo.</p>
      <h3>${d.pictures.filter(p=>p.chosen).length} de ${d.pictures.length} selecionadas</h3>
      <div class="pictures">${pics}</div>${!pics?'<p>Não haverá página de imagens enquanto nenhuma for escolhida.</p>':""}`;
  }
  function aorticPanel(){
    const a=x.aortic, n=x.n;
    const context=grid(select("asContext","Cenário informado pelo médico",[
      ["","Não informado ou não se aplica"],["symptomatic","Moderada com sintomas"],
      ["asymptomatic","Moderada sem sintomas"],["unknown","Moderada · sintomas não informados"]
    ],true,false));
    let content=context;
    if(d.asContext){
      const values=[["V. máx.",n.av,"m/s"],["Grad. médio",n.grad,"mmHg"],["Área",n.ava,"cm²"],
        ["VS indexado",n.svi,"mL/m²"],["FEVE",x.ef,"%"]];
      content+=`<div class="strip">${values.map(([k,v,u])=>`<span>${k} <strong>${isNum(v)?F(v)+" "+u:"—"}</strong></span>`).join("")}</div>`+
        act("recheckAo","Conferir medidas no Doppler","inline-action");
      const alerts=[...a.alerts];
      if(!a.complete)alerts.unshift("Confira os campos pendentes ou inválidos ("+a.missing.join(", ")+").");
      if(alerts.length)content+=`<div class="alert">${alerts.map(S).join("<br>")}</div>`;
      content+=`<p>Reveja o traçado do gradiente médio em múltiplas janelas. Confira o diâmetro e o VTI da via de saída do VE e o VTI aórtico para recalcular a área. Integre fluxo, pressão arterial e FEVE.</p>
        <details class="as-evidence"><summary>Critérios de revisão e evidências sobre TAVI</summary>
          <p>O quadro 28 da SBC descreve área de 1,1 a 1,5 cm² e gradiente médio de 25 a 39 mmHg. Para a velocidade, a revisão usa 3,0 a menos de 4,0 m/s (EACVI/ASE). O grau depende da avaliação integrada.</p>
          <p>A SBC (seção 6.6, p. 44) admite considerar TAVI para alívio de sintomas em casos selecionados com disfunção ventricular e classe funcional III ou IV persistente apesar de terapia otimizada.</p>
          <p>Por escolha do simulador, a frase opcional sobre TAVI só é oferecida com medidas nas faixas acima, volume sistólico indexado acima de 35 mL/m² e FEVE abaixo de 50% com método informado. Esses filtros não definem elegibilidade clínica.</p>
          <p>O estudo PROGRESS avaliou pacientes selecionados com fatores de risco. Houve menos eventos no desfecho combinado de morte ou evento de insuficiência cardíaca em dois anos, sem redução demonstrada da mortalidade isolada. Sintomas por si só não indicam TAVI.</p>
          ${source("valves")}<br>${source("aortic")}<br>${source("progress")}
        </details>`;
      if(a.symptomatic && a.complete){
        content+=check("asChecked","Conferi o gradiente médio, a área valvar e as condições de fluxo.");
        if(a.checked){
          content+=grid(area("asNote","Observação ao clínico · rascunho editável","Escreva a observação ou desmarque a inclusão.",500,5,a.draft))+
            check("showAsNote","Incluir esta observação no laudo e no PDF.");
          if(a.offerDiscussion)content+=`<div class="as-discussion"><h4>Discussão pelo Heart Team</h4>
            <p>${S(a.discussion)}</p>`+check("asTavi","Confirmo disfunção ventricular e classe funcional III ou IV apesar de terapia otimizada. Incluir também a frase sobre TAVI.")+"</div>";
        }
      }else if(!a.symptomatic)content+="<p>A observação sobre sintomas fica desligada neste cenário.</p>";
    }
    return group("Estenose aórtica nativa",content,"review","Revisão opcional por exame. Somente o texto selecionado pelo médico aparece no laudo.");
  }
  function review(){
    const stale=d.custom!=null&&d.baseText!==x.generated;
    return group("Síntese médica",grid(area("summary","Impressão do médico","Integre função de VE e VD, valvas, achados relevantes e comparação quando disponível.",500,4))+
      check("charts","Mostrar os gráficos de referência na primeira página.")+check("showCO","Incluir débito informado, se disponível."),"review",
      "A síntese abre o laudo. O sistema não presume achados normais nem emite uma conclusão diagnóstica.")+
      aorticPanel()+
      group("Descrição detalhada",d.custom==null?
        `<div id="generated" class="autotext"></div>${act("customize","Editar a descrição","inline-action")}`:
        `${stale?'<div class="alert">A descrição automática mudou desde sua edição. Confira o novo texto antes de manter a versão manual.</div><div id="generated" class="autotext"></div>':""}
        ${grid(area("custom","Versão editada pelo médico","",5500,12))}
        ${act("restore","Restaurar texto automático","inline-action")}
        ${stale?act("reconcile","Conferi as mudanças e mantive minha edição","inline-action"):""}`,"review")+
      group("Composição final",`<p id="composition"></p>
        ${act("expand","Conferir todas as páginas "+icon("expand"),"mini")}
        <div id="gate" class="gate" aria-live="polite"></div>
        <label class="check"><input id="approve" type="checkbox" ${approved?"checked":""}>Conferi a síntese, as medidas, a identificação fictícia e as imagens deste exemplo.</label>
        <p>O PDF é uma demonstração sem assinatura ou validade assistencial.</p>`,"review");
  }
  function renderEditor(){
    x=C.assess(d);
    $("#stageTitle").textContent=stages[stage][1];
    $("#stageRole").textContent=stages[stage][2];
    $("#steps").innerHTML=stages.slice(0,5).map(([name],i)=>
      `<button data-step="${i}" ${stage===i?'aria-current="step"':""}><b>${i+1}</b> ${name}</button>`).join("");
    editor.innerHTML=[patient,measures,findings,gallery,review,clinic][stage]();
    const next=["Preencher medidas","Registrar achados","Escolher imagens","Ir à revisão médica"];
    $("#stepActions").innerHTML=stage===4?
      act("print","Imprimir","mini",'id="print"')+act("pdf",icon("down")+"Baixar PDF","primary red",'id="pdf"'):
      stage===5?act("backStage","Voltar à ficha "+icon("forward"),"primary"):
      (stage?`<button class="mini" data-step="${stage-1}">Voltar</button>`:act("clinic","Minha clínica","mini"))+
      `<button class="primary" data-step="${stage+1}">${next[stage]} ${icon("forward")}</button>`;
    refresh();
  }
  function showPage(index){
    current=Math.min(sheets.length-1,Math.max(index,0));
    $("#counter").textContent=(current+1)+" / "+sheets.length;
    $("#sheet").innerHTML=sheets[current].svg;
    $("#sheetNav").innerHTML=sheets.map((s,i)=>act("sheetTab",s.tab,"",`aria-pressed="${i===current}" data-page="${i}"`)).join("");
    $('[data-act="prevPage"]').disabled=current===0;
    $('[data-act="nextPage"]').disabled=current===sheets.length-1;
  }
  function tips(){
    $("#switchGuide").setAttribute("aria-pressed",String(guide));
    const panel=$("#guidePanel");panel.hidden=!guide;
    if(!guide)return;
    let list=C.guide(d,x);
    const fieldSource={av:"aortic",grad:"aortic",ava:"aortic",svi:"aortic",lvotD:"aortic",lvotVti:"aortic",avVti:"aortic",tr:"right",tapse:"right",sPrime:"right",fac:"right",septE:"dias",latE:"dias",e:"dias",a:"dias",rv:"right",lavi:"study",lav:"study"};
    const matches=list.filter(t=>t.group===focusGroup);
    matches.sort((a,b)=>Number(b.source===fieldSource[focusKey])-Number(a.source===fieldSource[focusKey]));
    if(matches.length)list=[...matches,...list.filter(t=>t.group!==focusGroup)];
    else if(["pictures","clinic","review"].includes(focusGroup))list=[list.at(-1)];
    if(window.matchMedia("(min-width:881px)").matches){
      if(panel.parentElement!==$("#viewer"))$("#viewer").prepend(panel);
    }else if(panel.parentElement!==$(".fields"))editor.before(panel);
    const tip=t=>`<p>${S(t.text)}</p>${source(t.source)}`;
    const content=`<div class="label">Guia de aquisição · fora do laudo</div><h4>${S(list[0].title)}</h4>${tip(list[0])}`+
      list.slice(1).map(t=>`<details><summary>${S(t.title)}</summary>${tip(t)}</details>`).join("");
    if(content!==panel.dataset.content){panel.dataset.content=content;panel.innerHTML=content;panel.scrollTop=0;$("#viewer").scrollTop=0}
  }
  function gate(){
    if(stage!==4)return;
    const missing=C.review(d,x);
    $("#gate").innerHTML=missing.length?`<b>Confira antes de exportar</b><ul>${missing.map(v=>"<li>"+S(v)+"</li>").join("")}</ul>`:"";
    $("#approve").disabled=!!missing.length||busy;
    $("#pdf").disabled=$("#print").disabled=!!missing.length||!approved||busy;
    $("#composition").textContent=sheets.length+" página(s) · "+d.pictures.filter(p=>p.chosen).length+" imagem(ns) · "+(d.imtOn?"Com anexo vascular":"Somente ecocardiograma");
  }
  function refresh(autoPage=false){
    x=C.assess(d);sheets=P.pages(d,x);
    document.querySelectorAll("[data-error]").forEach(el=>{
      const k=el.dataset.error;el.textContent=x.errors[k]||"";
      editor.querySelector(`[data-key="${k}"]`)?.setAttribute("aria-invalid",String(!!x.errors[k]));
    });
    const output=(id,items)=>{
      const box=$("#"+id);
      if(box)box.innerHTML=items.filter(([name,v])=>isNum(v)).map(([name,v,u,digits])=>`<span>${name} <strong>${F(v,digits??2)} ${u}</strong></span>`).join("");
    };
    output("bodyStats",[["SC · Mosteller",x.bsa,"m²"]]);
    output("massStats",[["Massa",x.grams,"g",1],["IMVE",x.mass,"g/m²",1],["ERP",x.rwt,""]]);
    output("efStats",[["FEVE · Simpson",x.ef,"%",1]]);
    output("laStats",[["VAEi",x.lavi,"mL/m²",1]]);
    output("dopStats",[["E/A",x.ea,""],["e′ médio",x.annulus,"cm/s"],["E/e′",x.ee,""]]);
    output("asStats",[["Área calculada",x.n.ava,"cm²"],["VS indexado",x.n.svi,"mL/m²"]]);
    output("imtStats",[["Média",x.carotid?.mm,"mm",3],["Z",d.imtCurves?x.carotid?.row?.z:null,""]]);
    if($("#generated"))$("#generated").textContent=x.generated||"Aguardando medidas e achados.";
    let index=current;
    if(autoPage){
      const tab=focusGroup==="carotid"?"Carótidas":stage===3?"Imagens":stage===1?"Medidas":"Síntese";
      index=Math.max(0,sheets.findIndex(s=>s.tab===tab));
    }
    showPage(index);tips();gate();
  }
  function refreshForm(){
    const y=window.scrollY;
    renderEditor();refresh(true);
    window.scrollTo({top:y,behavior:"instant"});
  }
  function readPicture(file,logo=false){
    if(!["image/jpeg","image/png","image/webp"].includes(file.type)||file.size>12*1024*1024)throw Error("Use apenas JPEG, PNG ou WebP de até 12 MB.");
    const url=URL.createObjectURL(file);
    return (async()=>{
      try{
        const img=new Image();img.src=url;await img.decode();
        const w=img.naturalWidth,h=img.naturalHeight;
        if(!w||!h||w*h>40000000)throw Error("Dimensões de imagem inválidas.");
        const scale=Math.min(1,(logo?560:1600)/Math.max(w,h));
        const c=document.createElement("canvas");
        c.width=Math.max(1,Math.round(w*scale));c.height=Math.max(1,Math.round(h*scale));
        const ctx=c.getContext("2d");
        if(!logo){ctx.fillStyle="#0d1c26";ctx.fillRect(0,0,c.width,c.height)}
        ctx.drawImage(img,0,0,c.width,c.height);
        return c.toDataURL(logo?"image/png":"image/jpeg",.94);
      }finally{URL.revokeObjectURL(url)}
    })();
  }
  async function files(el){
    const logo=el.id==="logo",arr=[...el.files];
    if(!arr.length||busy)return;
    if(!logo&&arr.length+d.pictures.length>12){el.value="";return message("Selecione até 12 imagens no total.")}
    busy=true;gate();
    try{
      const srcs=[];
      for(const file of arr)srcs.push(await readPicture(file,logo));
      if(logo)d.logo=srcs[0];
      else srcs.forEach(src=>d.pictures.push({src,caption:"",chosen:false}));
      changed();refreshForm();message(logo?"Logotipo atualizado.":"Selecione as imagens que deseja incluir.");
    }catch(e){el.value="";message("Não foi possível abrir a seleção. Confira formato, tamanho e integridade.")}
    finally{busy=false;gate()}
  }
  function photoOp(btn){
    const i=Number(btn.dataset.photo),op=btn.dataset.op,pic=d.pictures[i];
    if(op==="look")return modal(pic.caption||"Imagem do exame",`<img style="width:100%" src="${pic.src}" alt="Imagem selecionada">`,true);
    if(op==="remove")return ask("Remover imagem?","A imagem será retirada desta ficha.","Remover",()=>{d.pictures.splice(i,1);changed();refreshForm()});
    const dest=i+(op==="up"?-1:1);
    if(dest<0||dest>=d.pictures.length)return;
    [d.pictures[i],d.pictures[dest]]=[d.pictures[dest],d.pictures[i]];
    changed();refreshForm();
  }
  async function download(print=false){
    if(busy||!approved||C.review(d,x).length||stage!==4)return;
    if(print){
      $("#printing").innerHTML=sheets.map(s=>s.svg).join("");
      window.print();return;
    }
    const stamp=revision;
    busy=true;$("#pdf").textContent="Preparando PDF…";gate();
    try{
      const pdf=await P.exportPDF(sheets);
      if(stamp!==revision||!approved||stage!==4)return message("A ficha mudou. Revise antes de exportar novamente.");
      const a=document.createElement("a");a.href=URL.createObjectURL(pdf);a.download="EcoMaster-Demonstracao.pdf";
      document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
      message("PDF gerado neste dispositivo.");
    }catch{message("O navegador não conseguiu montar o PDF. Use Imprimir e Salvar como PDF.")}
    finally{busy=false;if($("#pdf"))$("#pdf").innerHTML=icon("down")+"Baixar PDF";gate()}
  }
  window.addEventListener("afterprint",()=>$("#printing").replaceChildren());
  window.matchMedia("(min-width:881px)").addEventListener("change",()=>{if(d)tips()});

  editor.addEventListener("focusin",event=>{
    const group=event.target.closest("[data-group]")?.dataset.group;
    if(group){
      focusGroup=group;focusKey=event.target.dataset.key||"";tips();
    }
  });
  editor.addEventListener("keydown",event=>{
    if(event.key!=="Enter"||event.isComposing||!event.target.matches('input[data-key]:not([type=checkbox])'))return;
    event.preventDefault();
    const inputs=[...editor.querySelectorAll('input[data-key]:not([type=checkbox])')];
    const el=inputs[inputs.indexOf(event.target)+(event.shiftKey?-1:1)];
    if(el){el.focus();el.select();el.scrollIntoView({block:"nearest"})}
  });
  function handleInput(event){
    const el=event.target;
    if(el.type==="file")return;
    if(el.id==="approve"){approved=el.checked;gate();return}
    const {pick,caption,key}=el.dataset;
    if(pick!==undefined){
      if(d.pictures[pick].chosen===el.checked)return;
      d.pictures[pick].chosen=el.checked;changed();refreshForm();return;
    }
    if(caption!==undefined){
      if(d.pictures[caption].caption===el.value)return;
      d.pictures[caption].caption=el.value;changed();refresh(true);return;
    }
    if(!key)return;
    const next=el.type==="checkbox"?el.checked:el.value;
    if(d[key]===next)return;
    changed();d[key]=next;focusKey=key;
    focusGroup=el.closest("[data-group]")?.dataset.group||focusGroup;
    if(key==="imtMethod")d.imtCurves=false;
    if(key==="prior"&&!next)d.comparable=false;
    if(key==="laMode"){d.laBiplane=false;d.previousLA=""}
    if(["asContext","age","sex","weight","height","av","grad","ava","svi","asCalc","lvotD","lvotVti","avVti",
      "sys","dia","hr","ef","method","edv","esv","rhythm","quality","indication"].includes(key)){
      d.asChecked=false;
    }
    if(!d.asChecked)d.showAsNote=false;
    if(!d.showAsNote)d.asTavi=false;
    if(["asContext","asChecked","showAsNote","asCalc"].includes(key)){
      refreshForm();
      editor.querySelector(`[data-key="${key}"]`).focus({preventScroll:true});
      return;
    }
    if(["prior","method","laMode","imtOn","imtMethod","unit"].includes(key))refreshForm();
    else refresh(true);
  }
  editor.addEventListener("input",handleInput);
  editor.addEventListener("change",e=>e.target.type==="file"?files(e.target):handleInput(e));
  document.addEventListener("click",event=>{
    const btn=event.target.closest("button");
    if(!btn||btn.disabled)return;
    const {step,act:key,age,photo,color,page,tab}=btn.dataset;
    if(age)return ageDemo(age);
    if(step)return go(Number(step));
    if(photo!==undefined)return photoOp(btn);
    switch(key){
      case "resume":return d?showWork(stage):begin();
      case "home":return home();
      case "fresh":return begin();
      case "demo":return begin(true);
      case "guideDemo":return begin(true,1,true);
      case "aorticDemo":return begin("aortic",4);
      case "recheckAo":{
        go(1);
        const field=editor.querySelector('[data-key="av"]');
        field.focus({preventScroll:true});field.scrollIntoView({block:"center",behavior:"instant"});return;
      }
      case "typeDemo":return begin(true,1);
      case "photoDemo":return begin(true,3);
      case "brandDemo":return begin(true,5);
      case "model":return displayPages(P.pages(defaultDemo));
      case "coverTab":coverPage=tab;return cover();
      case "coverColor":defaultDemo.color=color;return cover();
      case "sources":return modal("Base técnica",`<p>Roteiro educacional de exames de adultos. Os lembretes são regras explícitas de apoio à aquisição, sem interpretação automática de imagens.</p><ul>${Object.keys(C.sources).map(k=>"<li>"+source(k)+"</li>").join("")}</ul><p>As faixas numéricas seguem o método indicado. As curvas carotídeas são simulações por referência. Superfície corporal por Mosteller. Uma orientação isolada não substitui o protocolo completo ou a supervisão.</p>`);
      case "guide":guide=!guide;return tips();
      case "clinic":return go(5);
      case "backStage":return go(backStage);
      case "brandColor":d.color=color;changed();return refreshForm();
      case "removeLogo":d.logo="";changed();return refreshForm();
      case "redoLA":{
        const k=d.laMode==="raw"?"lav":"lavi";
        if(d[k])d.previousLA=d[k]+" "+C.fields[k][1];
        d[k]="";d.laBiplane=false;changed();refreshForm();
        editor.querySelector(`[data-key="${k}"]`).focus();return;
      }
      case "customize":d.custom=x.generated;d.baseText=x.generated;changed();return refreshForm();
      case "reconcile":d.baseText=x.generated;changed();return refreshForm();
      case "restore":return ask("Restaurar a descrição?","O texto manual será substituído pela descrição das medidas atuais. A síntese médica será preservada.","Restaurar",()=>{delete d.custom;delete d.baseText;changed();refreshForm()});
      case "prevPage":return showPage(current-1);
      case "nextPage":return showPage(current+1);
      case "sheetTab":return showPage(Number(page));
      case "expand":return displayPages(sheets);
      case "close":dialog.close();return;
      case "confirm":{const f=pending;pending=null;dialog.close();return f?.()}
      case "print":return download(true);
      case "pdf":return download();
    }
  });
  dialog.addEventListener("close",()=>{$("#dialogBody").replaceChildren();pending=null});
  $("#fan").innerHTML=`<svg viewBox="0 0 600 680" preserveAspectRatio="none" fill="none">${Array.from({length:37},(_,i)=>`<path d="M-20 ${610-i*11} C ${110-i*3} ${130-i*4} ${390+i*5} ${600+i*2} 640 ${110+i*11}" stroke="#f3f5fa" stroke-opacity=".15"/>`).join("")}</svg>`;
  cover();ageDemo(32);
  function route(){
    if(location.hash==="#exame")d?showWork(stage):begin();
    else if(location.hash==="#demo")begin(true);
    else if(location.hash==="#guia")begin(true,1,true);
    else if(location.hash==="#aortica")begin("aortic",4);
    else if(oldRoutes.includes(location.hash))location.replace("referencia.html"+location.hash);
  }
  window.addEventListener("hashchange",route);
  route();
})();
