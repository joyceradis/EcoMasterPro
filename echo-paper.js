/* Pranchas A4 vetoriais. Prévia e saída usam os mesmos elementos e a mesma paginação. */
const EchoPaper = (() => {
  "use strict";
  const C=typeof module!=="undefined"?require("./echo-core.js"):EchoCore;
  const {safe,fmt,brDate,isNum}=C;
  const ink="#162b36", muted="#536876",border="#dae3e6",white="#fff";
  const serif="Georgia, 'Times New Roman', serif",sans="Arial, Helvetica, sans-serif";
  const text=(x,y,t,size=15,weight=400,color=ink,anchor="start",font=sans)=>
    `<text x="${x}" y="${y}" font-size="${size}" font-weight="${weight}" text-anchor="${anchor}" fill="${color}" font-family="${font}">${safe(t)}</text>`;
  const rect=(x,y,w,h,color,r=0,opacity=1)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${color}" rx="${r}" opacity="${opacity}"/>`;
  const line=(x,y,a,b,color=border,width=1)=>`<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${color}" stroke-width="${width}"/>`;
  const circle=(x,y,r,fill,stroke="none",width=0)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  const image=(uri,x,y,w,h)=>/^data:image\/(png|jpeg|webp);base64,[a-z0-9+/=]+$/i.test(uri)?
    `<image x="${x}" y="${y}" width="${w}" height="${h}" preserveAspectRatio="xMidYMid meet" href="${uri}" />`:"";
  const context=typeof document!=="undefined"?document.createElement("canvas").getContext("2d"):null;
  const width=(v,s,w=400,f=sans)=>{
    if(!context)return [...String(v)].reduce((a,c)=>a+s*(/[MW@%]/.test(c)?.96:/[il.,' \-]/.test(c)?.31:.59),0);
    context.font=`${w} ${s}px ${f}`;
    return context.measureText(v).width;
  };
  function fit(v,max,s=15,w=400,f=sans) {
    let t=String(v??"");
    if(width(t,s,w,f)<=max)return t;
    while(t.length&&width(t+"…",s,w,f)>max)t=t.slice(0,-1);
    return t+"…";
  }
  function wrap(s,max,size=15) {
    const out=[];
    for(const par of String(s||"").trim().split(/\n+/)){
      let current="";
      for(let word of par.trim().split(/\s+/)) {
        if(current && width(current+" "+word,size)>max){out.push(current);current=""}
        if(width(word,size)>max){
          for(const ch of word) {
            if(width(current+ch,size)>max){out.push(current);current=""}
            current+=ch;
          }
        }else current+=(current?" ":"")+word;
      }
      if(current)out.push(current);
    }
    return out;
  }
  function watermark(color) {
    let svg="";
    for(let i=0;i<16;i++){
      svg+=`<path d="M ${516+i*3} 0 Q ${620+i*3} ${112+i*3} 806 ${26+i*5}" fill="none" stroke="${color}" opacity=".125"/>`;
    }
    return svg;
  }
  function logo(color,x,y,s) {
    return `<g transform="translate(${x} ${y}) scale(${s/50})"><rect width="50" height="50" rx="15" fill="${color}"/><g fill="none" stroke="white" stroke-width="2.5" stroke-linecap="round"><path d="M10 32 Q12 25 22 24 Q34 23 38 12 M10 24 Q12 17 22 16 Q28 16 31 11 M13 38 Q17 32 26 31 Q36 30 40 22"/></g></g>`;
  }
  function pages(d,x=C.assess(d)) {
    const result=[];
    const color=/^#[0-9a-f]{6}$/i.test(d.color)?d.color:"#164e53";
    const {n}=x;
    let page, y;
    const put=s=>{page.body+=s;};
    const meta=[d.caseId||"Identificação pendente",n.age?fmt(n.age)+" anos":"",C.sexName(d.sex)].filter(Boolean).join("   /   ");
    const maxY=1013;
    function begin(tab,title){
      page={tab,title,body:""};result.push(page);
      put(rect(0,0,794,1123,white)+rect(0,0,794,6,color)+watermark(color));
      const logoArea=d.logo?105:65;
      put(d.logo?image(d.logo,48,31,91,52):logo(color,48,30,50));
      put(text(48+logoArea,52,fit(d.clinic||"Sua clínica",370,25,700,serif),25,700,color,"start",serif));
      put(text(48+logoArea,73,fit(d.specialty||"Imagem cardiovascular",375,13),13,400,muted));
      put(text(746,47,brDate(d.date),15,700,ink,"end")+text(746,69,fit(d.code||"ETT  /  Adulto",170,13),13,400,muted,"end"));
      put(line(48,99,746,99));
      put(text(48,141,title,31,700,ink,"start",serif));
      put(text(48,171,fit(meta,678,16,700),16,700,color));
      y=188;
    }
    function ensure(space) { if(y+space>maxY)begin("Descrição","Descrição complementar"); }
    function section(title){
      ensure(50);
      put(text(48,y+18,title,18,700,color));
      y+=29;
    }
    function paragraph(t,highlight=false){
      const lines=wrap(highlight?t.replace(/\s+/g," "):t,highlight?649:685,highlight?16:15);
      const h=highlight?23:21;
      if(!lines.length)return;
      ensure(Math.min(lines.length,3)*h+8);
      if(highlight){put(rect(48,y,698,lines.length*h+24,color,8,.062)+rect(48,y,4,lines.length*h+24,color,2));y+=12}
      for(const l of lines){ensure(h);put(text(highlight?67:48,y+15,l,highlight?16:15));y+=h}
      y+=highlight?20:8;
    }
    begin("Síntese","Ecocardiograma transtorácico");
    const vitals=[n.height?fmt(n.height)+" cm":"",n.weight?fmt(n.weight)+" kg":"",x.bsa?"SC "+fmt(x.bsa)+" m²":"",
      n.sys&&n.dia?`PA ${fmt(n.sys)}/${fmt(n.dia)} mmHg`:"",n.hr?fmt(n.hr)+" bpm":"",d.rhythm].filter(Boolean);
    if(vitals.length){put(text(48,y+8,vitals.join("    ·    "),14,400,muted));y+=22;}
    const tech=[d.quality?"Janela "+d.quality.toLowerCase():"",d.device].filter(Boolean).join("   ·   ");
    if(tech){put(text(48,y+8,fit(tech,684,14),14,400,muted));y+=22}
    if(d.indication){y+=2;paragraph("Indicação clínica — "+d.indication)}
    section("Síntese médica");
    paragraph(d.summary?.trim()||"Aguardando a interpretação do médico responsável.",true);
    if(x.aortic.note){
      ensure(37+21*Math.min(3,wrap(x.aortic.note,685).length));
      section("Observação ao clínico");
      paragraph(x.aortic.note);
    }
    if(d.prior && d.comparison && !x.errors.priorDate)paragraph("Comparação com "+brDate(d.priorDate)+" — "+d.comparison);
    if(d.charts&&x.indicators.length){
      const prev=x.indicators.some(i=>isNum(i.old));
      const bands=x.indicators.some(i=>i.range);
      ensure(88+x.indicators.length*46);
      section("Medidas em contexto");
      put(circle(54,y+4,4,color)+text(65,y+8,"Atual",12,600,muted));
      if(prev)put(circle(124,y+4,4,white,muted,1.5)+text(135,y+8,"Anterior · "+brDate(d.priorDate),12,400,muted));
      if(bands)put(rect(493,y-2,25,11,color,3,.20)+text(526,y+8,"Intervalo de referência",12,400,muted));
      y+=19;
      for(const m of x.indicators){
        const scale=v=>340+244*(v-m.min)/(m.max-m.min);
        put(line(48,y,746,y)+text(48,y+26,m.label,14,600));
        put(text(220,y+26,fmt(m.value,1),18,700,color)+text(268,y+26,m.unit,12,400,muted));
        if(m.range){
          put(rect(scale(m.range[0]),y+14,scale(m.range[1])-scale(m.range[0]),16,color,4,.18));
          put(text(745,y+26,m.range.join(" – ")+" "+m.unit,13,400,muted,"end"));
        } else put(text(745,y+26,"Sem faixa aplicável",12,400,muted,"end"));
        put(line(340,y+22,584,y+22,"#bccbd0",1.4));
        if(isNum(m.old))put(line(scale(m.old),y+22,scale(m.value),y+22,color,2));
        put(circle(scale(m.value),y+22,5.6,color,white,1));
        if(isNum(m.old))put(circle(scale(m.old),y+22,4.4,white,muted,1.6));
        y+=46;
      }
      if(bands)put(text(48,y+9,"Faixas de adultos por medida, método e sexo quando aplicável. ASE/EACVI, 2015.",12,400,muted));
      y+=24;
    }
    const blocks=d.custom==null?x.blocks:[["Descrição médica",d.custom]];
    if(!blocks.length){section("Descrição");paragraph("As medidas e os achados aparecerão aqui durante o preenchimento.")}
    for(const [title,body] of blocks){
      ensure(Math.min(175,37+21*wrap(body,685).length));section(title);paragraph(body);
    }
    if(x.rows.length){
      function table(){
        begin("Medidas","Medidas e métodos");
        put(rect(48,y,698,32,color,4));
        for(const [a,t] of [[59,"Parâmetro"],[331,"Resultado"],[425,"Unidade"],[520,"Origem ou método"]])put(text(a,y+21,t,13,700,white));
        y+=34;
      }
      table();
      let heading;
      for(const row of x.rows){
        const [name,value,u,m]=row;
        if(y+(row.length===1?54:25)>maxY-15){
          table();if(row.length!==1){put(text(59,y+18,heading+" · continuação",14,700,color));y+=26}
        }
        if(row.length===1){heading=name;put(rect(48,y,698,26,color,0,.07)+text(59,y+18,name,14,700,color));y+=26;continue}
        put(line(48,y+24,746,y+24)+text(59,y+17,name,13.5)+text(331,y+17,value,14,700)+text(425,y+17,u,13,400,muted)+text(520,y+17,m,13,400,muted));y+=24;
      }
      if(x.bsa){put(text(49,y+19,"Superfície corporal pela fórmula de Mosteller. Medidas lineares do VE conforme ASE/EACVI.",12,400,muted));y+=29}
    }
    if(x.previous&&x.indicators.some(m=>isNum(m.old))){
      const comparable=x.indicators.filter(m=>isNum(m.old));
      const separate=y+75+comparable.length*42>maxY;
      if(separate)begin("Evolução","Comparação de exames");
      y+=12;section("Evolução das medidas comparáveis");
      put(text(48,y+14,"Parâmetro",12,700,muted)+text(340,y+14,brDate(d.priorDate),12,700,muted)+text(490,y+14,brDate(d.date),12,700,muted)+text(740,y+14,"Diferença",12,700,muted,"end"));y+=22;
      comparable.forEach(m=>{
        const diff=m.value-m.old;
        put(line(48,y,746,y)+text(48,y+24,m.label,14,600)+text(340,y+24,fmt(m.old,1)+" "+m.unit,14)+text(490,y+24,fmt(m.value,1)+" "+m.unit,14,700,color)+text(740,y+24,(diff>=.05?"+":"")+fmt(diff,1)+" "+(m.unit==="%"?"p.p.":m.unit),14,600,ink,"end"));y+=39;
      });
      if (separate) {
        y+=19;
        for(const m of comparable){
          const Y=v=>y+133-99*v/m.max;
          put(rect(48,y,698,165,"#f5f8f8",9)+text(68,y+29,m.label+" ("+m.unit+")",15,700,color));
          if(m.range){
            put(rect(300,Y(m.range[1]),390,Y(m.range[0])-Y(m.range[1]),color,1,.13));
            put(text(68,y+86,"Referência",13,400,muted)+text(68,y+108,m.range.join(" – ")+" "+m.unit,17,700));
          }
          put(line(300,Y(0),690,Y(0))+line(364,Y(m.old),619,Y(m.value),color,2.4));
          put(circle(364,Y(m.old),5.4,white,color,2)+circle(619,Y(m.value),6,color));
          put(text(364,Y(m.old)-12,fmt(m.old,1),15,700,ink,"middle")+text(619,Y(m.value)-12,fmt(m.value,1),15,700,color,"middle"));
          put(text(364,y+152,brDate(d.priorDate),13,400,muted,"middle")+text(619,y+152,brDate(d.date),13,400,muted,"middle"));
          y+=181;
        }
        paragraph("As linhas ligam os dois exames informados. A diferença numérica também pode refletir variação da técnica ou das condições de aquisição.");
      }
    }
    if(d.imtOn&&x.carotid){
      const {sides,row,mm}=x.carotid;
      begin("Carótidas","Anexo vascular • Carótidas comuns");
      section("Espessura íntima-média (EIM)");
      const method={point:"Distâncias pontuais ou técnica não informada",diaz:"Modo B semiautomático",engelen:"Echo-tracking"}[d.imtMethod];
      paragraph(method+". "+(d.imtComment||"").replace(/\s+/g," "));
      for(const [i,label] of ["Carótida direita","Carótida esquerda","Média bilateral"].entries()){
        const a=48+i*235;
        put(rect(a,y,226,77,color,7,.065)+text(a+14,y+25,label,13,700,muted)+text(a+14,y+55,fmt([...sides,mm][i],3)+" mm",22,700,color));
      }
      y+=102;
      if(d.imtCurves && row){
        section("EIM média bilateral por idade");
        const max=row.maxAge[d.sex], X=a=>112+595*(a-18)/(max-18);
        const ref=a=>C.curve(a,d.sex,row.id);
        const high=ref(max);
        const ceiling=Math.ceil(Math.max(mm+.07,high.mean+1.96*high.sd+.03)*5)/5;
        const Y=val=>y+265-235*val/ceiling;
        const path=z=>Array.from({length:max-17},(_,i)=>{const p=ref(i+18);return X(i+18).toFixed(2)+","+Y(p.mean+z*p.sd).toFixed(2)});
        const lo=path(-1.959964),hi=path(1.959964),mid=path(0);
        put(text(56,y+6,"mm",12,700,muted));
        for(let tick=0;tick<=ceiling+.01;tick+=.2){
          put(line(112,Y(tick),707,Y(tick))+text(96,Y(tick)+4,fmt(tick,1),12,400,muted,"end"));
        }
        for(const age of [18,30,40,50,60,...(max>=80?[70]:[]),max]){
          put(text(X(age),y+286,age,12,400,muted,"middle"));
        }
        put(text(740,y+307,"Idade (anos)",12,400,muted,"end"));
        put(`<polygon fill="${color}" opacity=".12" points="${[...lo,...hi.slice().reverse()].join(" ")}"/>`);
        for(const pathData of [lo,mid,hi])put(`<polyline stroke="${color}" opacity="${pathData===mid?1:.58}" stroke-width="${pathData===mid?2.5:1}" fill="none" points="${pathData.join(" ")}"/>`);
        put(line(X(n.age),Y(0),X(n.age),Y(mm),ink,1.1)+circle(X(n.age),Y(mm),6,ink,white,2));
        put(circle(60,y+306,4,ink)+text(71,y+310,"Média observada",13)+rect(211,y+299,20,13,color,2,.16)+text(240,y+310,"P2,5 a P97,5",13)+line(360,y+305,388,y+305,color,2.5)+text(396,y+310,"Mediana",13));
        y+=341;
        const p=row.percentile<.1?"< 0,1":row.percentile>99.9?"> 99,9":fmt(row.percentile,1);
        paragraph(`Referência para a idade e o sexo informados — média de ${fmt(row.mean,3)} mm e desvio padrão de ${fmt(row.sd,3)} mm. Escore Z de ${fmt(row.z,2)} e percentil ${p}.`,true);
        paragraph("Fonte — "+(row.id==="diaz"?"Diaz et al., 2018. A-CIMT. DOI 10.1155/2018/8086714.":"Engelen et al., 2013. DOI 10.1093/eurheartj/ehs380.")+" Faixa exibida de 18 a "+max+" anos. Simulação estatística para a técnica indicada.");
      }else if(d.imtMethod==="point")paragraph("Distâncias pontuais não equivalem às médias segmentares dos protocolos de referência. Curva e percentil omitidos.");
      paragraph("Este anexo descreve a EIM. A avaliação de placa é independente. A EIM isolada não estabelece diagnóstico nem reclassifica o risco cardiovascular.");
    }
    const selected=d.pictures.filter(pic=>pic.chosen);
    for(let i=0;i<selected.length;i+=4){
      begin("Imagens","Imagens selecionadas");
      const pics=selected.slice(i,i+4);
      pics.forEach((pic,j)=>{
        const dual=pics.length>2;
        const W=dual?341:698;
        const xx=48+(dual?j%2*357:0), yy=209+(dual?Math.floor(j/2):j)*392;
        const h=pics.length===1?562:305;
        put(rect(xx,yy,W,h,"#0d1c26",7)+image(pic.src,xx+5,yy+5,W-10,h-10));
        put(text(xx,yy+h+24,String(i+j+1).padStart(2,"0")+"   "+fit(pic.caption||"Imagem do exame",W-36,14,700),14,700,color));
        if(pic.synthetic)put(text(xx,yy+h+44,"Ilustração didática simulada",12,400,muted));
      });
    }
    return result.map(({tab,title,body},i)=>{
      const foot=line(48,1032,746,1032)+text(48,1059,fit(d.doctor||"Responsável a definir",420,14,700),14,700,color)+
        text(746,1059,fit(d.caseId||"Exame",220,13)+"    /    "+(i+1)+" de "+result.length,13,400,muted,"end")+
        text(48,1087,"DEMONSTRAÇÃO EDUCACIONAL   •   SEM VALIDADE CLÍNICA   •   SEM ASSINATURA",11,700,muted);
      return {tab,title,svg:`<svg xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${safe(title)}. Página ${i+1} de ${result.length}" viewBox="0 0 794 1123" width="794" height="1123"><title>${safe(title)}</title>${body}${foot}</svg>`};
    });
  }

  // PDF A4 com uma imagem JPEG por página a 211 dpi. Alternativa vetorial via impressão.
  function pdf(jpegs) {
    const data=[],offset=[0];let pos=0;
    const write=v=>{const b=typeof v==="string"?new TextEncoder().encode(v):v;data.push(b);pos+=b.length};
    const obj=(id,v)=>{offset[id]=pos;write(id+" 0 obj\n"+v+"\nendobj\n")};
    write("%PDF-1.4\n%âãÏÓ\n");
    obj(1,"<< /Type /Catalog /Pages 2 0 R >>");
    obj(2,`<< /Type /Pages /Count ${jpegs.length} /Kids [ ${jpegs.map((_,i)=>3+3*i+" 0 R").join(" ")} ] >>`);
    jpegs.forEach(({bytes,width,height},i)=>{
      const n=i*3+3;
      obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Sheet ${n+2} 0 R >> >> /Contents ${n+1} 0 R >>`);
      const ops="q\n595.28 0 0 841.89 0 0 cm\n/Sheet Do\nQ";
      obj(n+1,`<< /Length ${ops.length} >>\nstream\n${ops}\nendstream`);
      offset[n+2]=pos;
      write(`${n+2} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /BitsPerComponent 8 /ColorSpace /DeviceRGB /Filter /DCTDecode /Length ${bytes.length} >>\nstream\n`);
      write(bytes);write("\nendstream\nendobj\n");
    });
    const start=pos;
    write(`xref\n0 ${offset.length}\n0000000000 65535 f \n`);
    offset.slice(1).forEach(p=>write(String(p).padStart(10,"0")+" 00000 n \n"));
    write(`trailer\n<< /Size ${offset.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
    return new Blob(data,{type:"application/pdf"});
  }
  async function exportPDF(sheets){
    const canvas=document.createElement("canvas");
    canvas.width=1747;canvas.height=2471;
    const ctx=canvas.getContext("2d"),images=[];
    for(const sheet of sheets){
      const img=new Image(),url=URL.createObjectURL(new Blob([sheet.svg],{type:"image/svg+xml;charset=utf-8"}));
      try{
        img.src=url;await img.decode();
        ctx.fillStyle=white;ctx.fillRect(0,0,canvas.width,canvas.height);
        ctx.drawImage(img,0,0,canvas.width,canvas.height);
        const blob=await new Promise(resolve=>canvas.toBlob(resolve,"image/jpeg",.95));
        images.push({width:canvas.width,height:canvas.height,bytes:new Uint8Array(await blob.arrayBuffer())});
      }finally{URL.revokeObjectURL(url)}
    }
    return pdf(images);
  }
  return {pages,pdf,exportPDF,logo};
})();
if(typeof module!=="undefined")module.exports=EchoPaper;
