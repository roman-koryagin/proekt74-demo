const MAX_INPUT = 1e9;
const FACTORS = Object.freeze({ "m3h": 1 / 3600, "ls": 1 / 1000, "m3s": 1 });

export function decimal(value) {
  const clean = String(value ?? "").trim().replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) return NaN;
  const number = Number(clean);
  return number > 0 && number <= MAX_INPUT ? number : NaN;
}

export function ductCalculation(input) {
  const amount = decimal(input.flow);
  const factor = Object.hasOwn(FACTORS, input.unit) ? FACTORS[input.unit] : NaN;
  if (!Number.isFinite(amount) || !Number.isFinite(factor)) return { error: "flow" };
  const flow = amount * factor;
  let section;
  let velocity;
  if (input.mode === "area") {
    velocity = decimal(input.velocity);
    if (!Number.isFinite(velocity)) return { error: "velocity" };
    section = flow / velocity;
  } else if (input.mode === "velocity") {
    if (input.shape === "round") {
      const diameter = decimal(input.diameter) / 1000;
      if (!Number.isFinite(diameter)) return { error: "diameter" };
      section = Math.PI * diameter ** 2 / 4;
    } else if (input.shape === "rectangle") {
      const width = decimal(input.width) / 1000;
      const height = decimal(input.height) / 1000;
      if (!Number.isFinite(width)) return { error: "width" };
      if (!Number.isFinite(height)) return { error: "height" };
      section = width * height;
    } else {
      return { error: "shape" };
    }
    velocity = flow / section;
  } else {
    return { error: "mode" };
  }

  if (!Number.isFinite(section) || !Number.isFinite(velocity) || section <= 0 || velocity <= 0) {
    return { error: "range" };
  }
  return {
    flow,
    section,
    velocity,
    diameter: Math.sqrt(4 * section / Math.PI) * 1000,
  };
}
