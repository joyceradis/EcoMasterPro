const { test } = require("node:test");
const assert = require("node:assert/strict");
const { normalCDF, bilateral, compare } = require("../eim.js");

function near(actual, expected, tolerance = 1e-8) {
  assert.ok(Math.abs(actual - expected) <= tolerance, `${actual} ≠ ${expected} ± ${tolerance}`);
}

test("A média bilateral é simétrica, aceita cm e mm e preserva os decimais", () => {
  near(bilateral("0,051", ".043", "cm").mm, 0.47);
  near(bilateral("0.43", "0,51", "mm").mm, 0.47);
  near(bilateral("0.512", "0,405", "mm").mm, 0.4585);
});

test("Dados ausentes, formatos ambíguos e unidades incorretas não geram escores", () => {
  for (const input of ["", undefined, null, "   ", "0", "-1", "0,3.4", "0.5mm", "2e-1", "0,04", "1.5", "5"]) {
    const { mm, message } = bilateral(input, "0.52", "mm");
    assert.ok(message);
    assert.equal(mm, undefined);
    assert.ok(compare(60, "female", mm).every(r => r.sd > 0 && r.z === undefined && r.percentile === undefined));
  }
  assert.equal(bilateral("0.49", "0.55", "µm").mm, undefined);
});

test("Diaz · P50 e P97,5 reproduzem as tabelas 5 e 6 (mm)", () => {
  for (const [age, sex, p50, p975] of [
    [30, "female", 0.4779, 0.5981], [30, "male", 0.4892, 0.6242],
    [75, "female", 0.8654, 1.1366], [80, "male", 0.9369, 1.1898]
  ]) {
    const [row] = compare(age, sex);
    near(row.mean, p50, 0.000055);
    near(row.mean + 1.96 * row.sd, p975, 0.000055);
  }
});

test("Engelen · P50 e P97,5 reproduzem a tabela 3 (µm, arredondamento do artigo)", () => {
  for (const [age, sex, p50, p975] of [
    [30, "female", 471, 626], [50, "male", 583, 784],
    [85, "female", 744, 989], [85, "male", 766, 1028]
  ]) {
    const [, row] = compare(age, sex);
    near(1000 * row.mean, p50, 1);
    near(1000 * (row.mean + 1.96 * row.sd), p975, 1);
  }
});

test("Apenas as faixas adultas implementadas são aceitas, por sexo e modelo", () => {
  for (const age of [0, 17.9, NaN, 85.1, Infinity]) {
    assert.ok(compare(age, "female", 0.5).every(r => r.mean === undefined && r.z === undefined));
  }
  assert.ok(compare(18, "male", 0.5).every(r => Number.isFinite(r.z)));
  assert.ok(compare(45, "", 0.5).every(r => r.z === undefined));
  assert.equal(compare(76, "female", 0.5)[0].z, undefined);
  assert.ok(Number.isFinite(compare(76, "female", 0.5)[1].z));
  assert.ok(Number.isFinite(compare(76, "male", 0.5)[0].z));
  assert.equal(compare(81, "male", 0.5)[0].z, undefined);
});

test("Z e percentil são calculados sem arredondar previamente a referência", () => {
  for (const [i, ref] of compare(45, "male").entries()) {
    for (const [z, p] of [[0, 50], [-1, 15.86552539], [1.96, 97.50021049]]) {
      const row = compare(45, "male", ref.mean + z * ref.sd)[i];
      near(row.z, z);
      near(row.percentile, p, 0.00001);
    }
  }
  near(normalCDF(-3), 0.001349898, 1e-7);
  near(normalCDF(3), 0.998650102, 1e-7);
});
