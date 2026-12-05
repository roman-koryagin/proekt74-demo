import { test } from "node:test";
import assert from "node:assert/strict";
import { ductCalculation, decimal, flowInUnit, sizeForVelocity } from "../src/assets/duct.js";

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

test("flow is derived from the interior section and mean velocity", () => {
  const result = ductCalculation({ mode: "flow", shape: "rectangle", unit: "m3h", width: "500", height: "300", velocity: "2" });
  near(result.flow, 0.3);
  near(flowInUnit(result.flow, "m3h"), 1080);
  near(flowInUnit(result.flow, "ls"), 300);
});

test("sizes a circle and a low rectangular duct for the same flow", () => {
  const result = sizeForVelocity({ flow: "1080", unit: "m3h", velocity: "2,5", height: "250", step: "10" });
  near(result.minimum.section, 0.12);
  near(result.minimumWidth, 480);
  assert.equal(result.candidates[0].data.diameter, 400);
  assert.equal(result.candidates[1].data.width, 480);
  assert.ok(result.candidates.every(({ result }) => result.velocity <= 2.5 * (1 + 1e-12)));
});

test("requires valid sizing geometry and a whole millimetre rounding step", () => {
  const input = { flow: "1080", unit: "m3h", velocity: "2,5", height: "250", step: "10" };
  assert.deepEqual(sizeForVelocity({ ...input, height: "" }), { error: "height" });
  assert.deepEqual(sizeForVelocity({ ...input, step: "2,5" }), { error: "step" });
});
