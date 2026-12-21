function setEimMode(mode) {
  document.querySelectorAll("[data-eim-adult]").forEach(node => {
    node.hidden = mode !== "adulto";
  });
}

function initEimPanel() {
  const panel = document.getElementById("eim");
  if (!panel) return;

  panel.innerHTML = `
    <div class="calc-head">
      <div>
        <h3 id="eimTitle">Carótidas · EIM</h3>
        <span>Espessura íntima-média da carótida comum · Adultos</span>
      </div>
      <button type="button" id="eimClear" aria-label="Limpar medidas de EIM">Limpar</button>
    </div>
    <div class="eim-layout">
      <div>
        <div class="eim-context">
          <label>Idade (anos)
            <input id="eimAge" type="number" inputmode="decimal" min="18" max="85" step="any" />
          </label>
          <label>Sexo
            <select id="eimSex">
              <option value="female">Feminino</option>
              <option value="male">Masculino</option>
            </select>
          </label>
        </div>
        <p class="eim-help">Idade e sexo são compartilhados com a ficha do paciente.</p>
        <div class="eim-measures">
          <label>Lado 1
            <input id="eimFirst" type="text" inputmode="decimal" autocomplete="off" placeholder="—" aria-describedby="eimGuide eimMessage" />
          </label>
          <label>Lado 2
            <input id="eimSecond" type="text" inputmode="decimal" autocomplete="off" placeholder="—" aria-describedby="eimGuide eimMessage" />
          </label>
          <label>Unidade
            <select id="eimUnit"><option>mm</option><option>cm</option></select>
          </label>
        </div>
        <p class="eim-help" id="eimGuide">Use a média de cada lado na mesma unidade. A ordem dos lados é indiferente.</p>
        <div class="eim-average">
          <span>Média bilateral</span><strong id="eimMean">—</strong>
        </div>
        <p id="eimMessage" role="status"></p>
      </div>
      <div id="eimResults" aria-live="polite" aria-atomic="true"></div>
    </div>
    <p class="eim-note"><b>Simulação educacional.</b> Medidas pontuais são aproximações. O DP descreve a população de referência. Não mede a variação ao longo da parede nem o risco cardiovascular.</p>
    <details>
      <summary>Método, limites e referências</summary>
      <p>Use médias de segmentos livres de placa na parede distante da carótida comum distal. Confirme o protocolo de aquisição. Evite misturar valores máximos, bulbo, carótida interna ou espessura de placa com essas médias.</p>
      <p><b>Z = (média bilateral − média de referência) / DP de referência.</b> O percentil é a área acumulada da normal padrão até Z, em %. A curva mostra de −3 a +3 DP. Setas indicam valores além da escala.</p>
      <p>As técnicas e as amostras diferem. Compare cada curva separadamente. As faixas deste módulo começam em 18 anos e terminam nas últimas idades tabuladas por sexo.</p>
      <p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC5832113/" target="_blank" rel="noopener noreferrer">Diaz et al., 2018</a> · Argentina. Detecção semiautomática no fim da diástole. Média bilateral (A-CIMT), equações 1 e 2. Até 75 anos no sexo feminino e 80 no masculino.</p>
      <p><a href="https://doi.org/10.1093/eurheartj/ehs380" target="_blank" rel="noopener noreferrer">Engelen et al., 2013</a> · Estudo multicêntrico com echo-tracking. Equações 1 a 4 convertidas de µm para mm. Até 85 anos.</p>
      <p><a href="https://pmc.ncbi.nlm.nih.gov/articles/PMC12674852/" target="_blank" rel="noopener noreferrer">Diretriz brasileira de dislipidemias, 2025, seção 4.5</a> · A EIM isolada não justifica reclassificação de risco. A avaliação de placa é distinta.</p>
    </details>`;

  const get = id => document.getElementById(id);
  const age = get("eimAge");
  const sex = get("eimSex");
  const first = get("eimFirst");
  const second = get("eimSecond");
  const unit = get("eimUnit");

  // A escala comum representa desvios padrão, independentemente da unidade de entrada.
  const density = z => 100 * Math.exp(-0.5 * z * z);
  const points = Array.from({ length: 121 }, (_, i) =>
    `${i * 5},${100 - density(i / 20 - 3)}`).join(" ");
  const f = (x, digits = 3) => x.toFixed(digits).replace(".", ",");
  function plot(z) {
    let marker = "";
    if (Number.isFinite(z)) {
      const position = Math.max(-3, Math.min(z, 3));
      const arrow = z < -3 ? "←" : z > 3 ? "→" : "";
      marker = `<i class="eim-marker" style="left:${(position + 3) * 100 / 6}%;height:${density(position)}%">${arrow}</i>`;
    }
    return `<div class="eim-plot" aria-hidden="true">
      <svg viewBox="0 0 600 100" preserveAspectRatio="none">
        <polygon points="0,100 ${points} 600,100" fill="currentColor" opacity=".12"/>
        <polyline points="${points}" fill="none" stroke="currentColor" vector-effect="non-scaling-stroke" stroke-width="1.8"/>
        <path d="M300 0V100 M200 39V100 M400 39V100" stroke="currentColor" stroke-dasharray="4 4" opacity=".65" vector-effect="non-scaling-stroke"/>
      </svg>${marker}
      <div class="eim-axis"><span>−3 DP</span><span>0</span><span>+3 DP</span></div>
    </div>`;
  }

  function referenceCard(row) {
    const title = `<h4>${row.name}</h4><p>${row.method}</p>`;
    if (!Number.isFinite(row.mean)) {
      return `<div class="eim-ref">${title}<p class="eim-unavailable">Informe idade entre 18 e ${row.limit} anos para esta referência.</p></div>`;
    }
    const valid = Number.isFinite(row.z);
    const z = valid ? (row.z >= 0.005 ? "+" : "") + f(Math.abs(row.z) < 0.005 ? 0 : row.z, 2) : "—";
    const p = row.percentile;
    const percentile = !valid ? "—" : p < 0.1 ? "&lt; 0,1" : p > 99.9 ? "&gt; 99,9" : f(p, 1);
    return `<div class="eim-ref" id="eim-${row.id}">${title}
      <dl class="eim-stats">
        <div><dt>Média ref.</dt><dd>${f(row.mean)} mm</dd></div>
        <div><dt>DP ref.</dt><dd>${f(row.sd)} mm</dd></div>
      </dl>
      ${plot(row.z)}
      <dl class="eim-stats eim-score">
        <div><dt>Z-score</dt><dd>${z}</dd></div>
        <div><dt>Percentil</dt><dd>${percentile}</dd></div>
      </dl>
    </div>`;
  }

  function update() {
    const result = Eim.bilateral(first.value, second.value, unit.value);
    get("eimMean").textContent = result.sides ? f(result.mm) + " mm" : "—";
    get("eimMessage").textContent = result.message ||
      `(${f(result.sides[0])} + ${f(result.sides[1])}) / 2 em mm`;
    get("eimResults").innerHTML = Eim.compare(age.valueAsNumber, sex.value, result.mm)
      .map(referenceCard).join("");
  }

  for (const [local, shared] of [[age, get("ageInput")], [sex, get("sexInput")]]) {
    local.value = shared.value;
    const sync = () => {
      if (local.value !== shared.value) local.value = shared.value;
      update();
    };
    shared.addEventListener("input", sync);
    shared.addEventListener("change", sync);
    const propagate = () => {
      if (shared.value === local.value) return;
      shared.value = local.value;
      shared.dispatchEvent(new Event("input", { bubbles: true }));
    };
    local.addEventListener("input", propagate);
    local.addEventListener("change", propagate);
  }
  for (const input of [first, second, unit]) {
    input.addEventListener("input", update);
    input.addEventListener("change", update);
  }
  get("eimClear").addEventListener("click", () => {
    first.value = second.value = "";
    update();
    first.focus();
  });
  update();

  const header = document.querySelector(".site-header");
  const align = () => { panel.style.scrollMarginTop = (header?.offsetHeight || 0) + 12 + "px"; };
  align();
  if (header && window.ResizeObserver) new ResizeObserver(align).observe(header);
  if (location.hash === "#eim") {
    requestAnimationFrame(() => panel.scrollIntoView({ behavior: "instant" }));
  }
}
