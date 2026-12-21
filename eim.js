/* EIM média bilateral da carótida comum. Todas as saídas de espessura estão em mm. */
const Eim = (() => {
  "use strict";

  const models = [
    {
      id: "diaz", name: "Diaz", method: "Argentina · Modo B semiautomático",
      maxAge: { female: 75, male: 80 },
      // Diaz et al., 2018. A-CIMT, equações 1 e 2, tabelas 5 e 6. DOI 10.1155/2018/8086714.
      reference(age, sex) {
        const a2 = age ** 2;
        return sex === "female"
          ? { mean: 0.404023579 + 0.000082031 * a2, sd: 0.046702325 + 0.000016293 * a2 }
          : { mean: 0.415946945 + 0.000081403 * a2, sd: 0.059010065 + 0.000010936 * a2 };
      }
    },
    {
      id: "engelen", name: "Engelen", method: "Multicêntrico · Echo-tracking",
      maxAge: { female: 85, male: 85 },
      // Engelen et al., 2013. Equações 1–4 em µm, tabela 3. DOI 10.1093/eurheartj/ehs380.
      reference(age, sex) {
        return sex === "female"
          ? { mean: (321.7 + 4.971 * age) / 1000, sd: (54.50 + 0.8256 * age) / 1000 }
          : { mean: (323.5 + 5.201 * age) / 1000, sd: (57.24 + 0.9027 * age) / 1000 };
      }
    }
  ];

  // Aproximação de Φ(z), Abramowitz & Stegun 26.2.17.
  function normalCDF(z) {
    if (z === 0) return 0.5;
    const t = 1 / (1 + 0.2316419 * Math.abs(z));
    const p = t * (0.319381530 + t * (-0.356563782 + t * (1.781477937 +
      t * (-1.821255978 + t * 1.330274429))));
    const tail = p * Math.exp(-z * z / 2) / Math.sqrt(2 * Math.PI);
    return z < 0 ? tail : 1 - tail;
  }

  function decimal(input) {
    const raw = String(input).trim();
    return /^(?:\d+|\d*[.,]\d+)$/.test(raw) ? Number(raw.replace(",", ".")) : NaN;
  }

  function bilateral(first, second, unit) {
    if (!["cm", "mm"].includes(unit)) return { message: "Escolha cm ou mm." };
    const values = [first, second].filter(v => String(v ?? "").trim() !== "")
      .map(v => decimal(v) * (unit === "cm" ? 10 : 1));
    if (values.some(v => !Number.isFinite(v) || v <= 0)) {
      return { message: "Use valores positivos, com vírgula ou ponto decimal." };
    }
    // Barreiras de entrada para erro de unidade ou uso da espessura de uma lesão focal.
    // São limites do simulador, sem classificação diagnóstica.
    if (values.some(v => v < 0.1 || v >= 1.5)) {
      return { message: "Confira a unidade e o segmento. O simulador aceita médias de 0,10 a menos de 1,50 mm em área livre de placa." };
    }
    if (values.length !== 2) {
      return { message: "Preencha os dois lados para ver o Z-score e o percentil." };
    }
    return { mm: (values[0] + values[1]) / 2, sides: values };
  }

  function compare(age, sex, mm) {
    return models.map(model => {
      const maxAge = model.maxAge[sex];
      if (!Number.isFinite(age) || !Number.isFinite(maxAge) || age < 18 || age > maxAge) {
        return { ...model, limit: maxAge };
      }
      const ref = model.reference(age, sex);
      if (!Number.isFinite(mm) || mm < 0.1 || mm >= 1.5) return { ...model, ...ref };
      const z = (mm - ref.mean) / ref.sd;
      return { ...model, ...ref, z, percentile: 100 * normalCDF(z) };
    });
  }

  return { bilateral, compare, normalCDF };
})();

if (typeof module !== "undefined" && module.exports) module.exports = Eim;
