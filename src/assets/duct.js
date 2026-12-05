const MAX_INPUT = 1e9;
const FACTORS = Object.freeze({ m3h: 1 / 3600, ls: 1 / 1000, m3s: 1 });

export function decimal(value) {
  const clean = String(value ?? "").trim().replace(/[\s\u00a0\u202f]/g, "").replace(",", ".");
  if (!/^(?:\d+(?:\.\d+)?|\.\d+)$/.test(clean)) return NaN;
  const number = Number(clean);
  return number > 0 && number <= MAX_INPUT ? number : NaN;
}

export function flowInUnit(flow, unit) {
  return Object.hasOwn(FACTORS, unit) ? flow / FACTORS[unit] : NaN;
}

function sectionOf(input) {
  if (input.shape === "round") {
    const diameter = decimal(input.diameter) / 1000;
    return Number.isFinite(diameter) ? { section: Math.PI * diameter ** 2 / 4 } : { error: "diameter" };
  }
  if (input.shape === "rectangle") {
    const width = decimal(input.width) / 1000;
    const height = decimal(input.height) / 1000;
    if (!Number.isFinite(width)) return { error: "width" };
    if (!Number.isFinite(height)) return { error: "height" };
    return { section: width * height };
  }
  return { error: "shape" };
}

export function ductCalculation(input) {
  const { mode, unit } = input;
  if (!["velocity", "area", "flow"].includes(mode)) return { error: "mode" };
  if (!Object.hasOwn(FACTORS, unit)) return { error: "flow" };

  let flow = mode === "flow" ? undefined : decimal(input.flow) * FACTORS[unit];
  if (mode !== "flow" && !Number.isFinite(flow)) return { error: "flow" };

  let velocity = mode === "velocity" ? undefined : decimal(input.velocity);
  if (mode !== "velocity" && !Number.isFinite(velocity)) return { error: "velocity" };

  const dimensions = mode === "area" ? { section: flow / velocity } : sectionOf(input);
  if (dimensions.error) return dimensions;
  const { section } = dimensions;
  if (mode === "velocity") velocity = flow / section;
  if (mode === "flow") flow = section * velocity;

  if (![flow, section, velocity].every(value => Number.isFinite(value) && value > 0)) return { error: "range" };
  const diameter = Math.sqrt(4 * section / Math.PI) * 1000;
  if (!Number.isFinite(diameter) || diameter <= 0) return { error: "range" };
  return { flow, section, velocity, diameter };
}

export function sizeForVelocity(input) {
  const minimum = ductCalculation({ ...input, mode: "area" });
  if (minimum.error) return minimum;
  const height = decimal(input.height);
  const step = decimal(input.step);
  if (!Number.isFinite(height)) return { error: "height" };
  if (!Number.isInteger(step)) return { error: "step" };
  const minimumWidth = minimum.section * 1e6 / height;
  const roundUp = value => Math.ceil(value / step - Number.EPSILON) * step;
  const common = { mode: "velocity", flow: input.flow, unit: input.unit };
  const alternatives = [
    { ...common, shape: "round", diameter: roundUp(minimum.diameter) },
    { ...common, shape: "rectangle", width: roundUp(minimumWidth), height },
  ];
  const candidates = alternatives.map(data => ({ data, result: ductCalculation(data) }));
  if (candidates.some(({ result }) => result.error || result.velocity > minimum.velocity * (1 + 1e-12))) {
    return { error: "range" };
  }
  return { minimum, minimumWidth, candidates };
}
