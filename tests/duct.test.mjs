import { test } from "node:test";
import assert from "node:assert/strict";
import { ductCalculation, decimal } from "../src/assets/duct.js";

const near = (a, b) => assert.ok(Math.abs(a - b) < 1e-10, `${a} != ${b}`);

test("rectangular cross section and Russian decimal notation", () => {
  const result = ductCalculation({ mode: "velocity", shape: "rectangle", flow: "1 080,0", unit: "m3h", width: "500", height: "300" });
  near(result.section, 0.15);
  near(result.velocity, 2);
});

test("round cross section and litres per second", () => {
  const result = ductCalculation({ mode: "velocity", shape: "round", flow: "500", unit: "ls", diameter: "400" });
  near(result.section, 0.04 * Math.PI);
  near(result.velocity, 0.5 / (0.04 * Math.PI));
  near(result.diameter, 400);
});

test("area target and round geometry equivalent", () => {
  const result = ductCalculation({ mode: "area", flow: "0,6", unit: "m3s", velocity: "3" });
  near(result.section, 0.2);
  near(result.diameter, Math.sqrt(0.8 / Math.PI) * 1000);
});

test("validates the field that prevents calculation", () => {
  assert.deepEqual(ductCalculation({ mode: "velocity", shape: "rectangle", flow: "1080", unit: "m3h", width: "500", height: "0" }), { error: "height" });
  assert.deepEqual(ductCalculation({ mode: "velocity", shape: "round", flow: "1080", unit: "m3h", diameter: "-400" }), { error: "diameter" });
  assert.deepEqual(ductCalculation({ mode: "area", flow: "1", unit: "__proto__", velocity: "3" }), { error: "flow" });
  for (const invalid of ["", "abc", "-3", "Infinity", "0", "1e10", "9,5.1"]) assert.ok(Number.isNaN(decimal(invalid)));
});
