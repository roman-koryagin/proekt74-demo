import { validContact } from "./contact.js";

import { ductCalculation, flowInUnit, sizeForVelocity } from "./duct.js";
import {setupJob,download,setupCompare,drawSection,variant} from "./job.js";

document.documentElement.classList.add("has-js");
const lessMotion = matchMedia("(prefers-reduced-motion: reduce)");
let latestCalculation = null;

function setupMotion() {
  const elements = [...document.querySelectorAll("[data-reveal]")];
  if (lessMotion.matches || typeof IntersectionObserver === "undefined" || !elements.length) return;
  const observer = new IntersectionObserver((records) => {
    records.forEach((record) => {
      if (!record.isIntersecting) return;
      record.target.classList.add("shown");
      observer.unobserve(record.target);
    });
  }, { threshold: .12 });
  elements.forEach((element) => observer.observe(element));
  document.documentElement.classList.add("motion-ready");
}

function setupMenu() {
  const button = document.querySelector(".menu-toggle");
  const navigation = document.getElementById("primary-nav");
  const compact = matchMedia("(max-width: 890px)");

  function toggle(open, restore = false) {
    button.setAttribute("aria-expanded", String(open));
    button.setAttribute("aria-label", open ? "Закрыть меню" : "Открыть меню");
    navigation.classList.toggle("open", open);
    if (restore) button.focus();
  }

  button.addEventListener("click", () => toggle(button.getAttribute("aria-expanded") !== "true"));
  navigation.addEventListener("click", (event) => {
    if (event.target.closest("a")) toggle(false);
  });
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && button.getAttribute("aria-expanded") === "true") toggle(false,true);
  });
  document.addEventListener("click",(event) => {
    if (button.getAttribute("aria-expanded") === "true" && !event.target.closest(".header")) toggle(false);
  });
  compact.addEventListener("change", () => toggle(false));
}

function setupProjects(root) {
  const controls = [...root.querySelectorAll("[data-filter]")];
  const cards = [...root.querySelectorAll("[data-project]")];
  const sector = root.querySelector("[data-project-sector]");
  const reset = root.querySelector("[data-filter-reset]");
  const status = root.querySelector("[data-filter-count]");
  const empty = root.querySelector("[data-project-empty]");
  const valid = new Set(controls.map((button) => button.dataset.filter));
  let system = "all";

  function render(syncUrl) {
    controls.forEach(button => button.setAttribute("aria-pressed", String(button.dataset.filter === system)));
    for (const card of cards) {
      const matchSystem = system === "all" || card.dataset.systems.split(" ").includes(system);
      const matchSector = sector.value === "all" || card.dataset.sector === sector.value;
      card.hidden = !matchSystem || !matchSector;
    }
    const count = cards.filter(card => !card.hidden).length;
    status.textContent = `Показано проектов: ${count} из ${cards.length}`;
    empty.hidden = count > 0;
    reset.hidden = system === "all" && sector.value === "all";
    if (syncUrl) {
      const url = new URL(location.href);
      for (const [key, value] of [["system", system], ["sector", sector.value]]) {
        if (value === "all") url.searchParams.delete(key);
        else url.searchParams.set(key, value);
      }
      history.replaceState(null, "", url);
    }
  }

  for (const button of controls) button.addEventListener("click", () => {
    system = button.dataset.filter;
    render(true);
  });
  sector.addEventListener("change", () => render(true));
  reset.addEventListener("click", () => {
    system = "all";
    sector.value = "all";
    render(true);
    controls[0].focus();
  });
  const params = new URLSearchParams(location.search);
  if (valid.has(params.get("system"))) system = params.get("system");
  selectValue(sector, params.get("sector"));
  if (!sector.value) sector.value = "all";
  render(false);
}

function number(value, digits) {
  if (value > 0 && value < 10 ** -digits) {
    return value.toExponential(2).replace(".", ",");
  }
  return new Intl.NumberFormat("ru-RU", {maximumFractionDigits:digits}).format(value);
}

function setupCalculator(root) {
  const form = root.querySelector("#duct-form");
  const field = name => form.elements.namedItem(name);
  const error = root.querySelector("#calc-error");
  const mainValue = root.querySelector("#calc-main-value");
  const mainUnit = root.querySelector("#calc-main-unit");
  const mainLabel = root.querySelector("#calc-main-label");
  const subLabel = root.querySelector("#calc-sub-label");
  const subValue = root.querySelector("#calc-sub-value");
  const formula = root.querySelector("[data-duct-formula]");
  const sizingPanel = root.querySelector("[data-sizing-results]");
  const variantCards = [...root.querySelectorAll("[data-size-candidate]")];
  const discuss = root.querySelector("[data-request=calculator]");
  const add = setupCompare();
  const names = ["flow","unit","width","height","diameter","velocity","mode","shape","step"];
  const units = { m3h: "м³/ч", ls: "л/с", m3s: "м³/с" };
  const labels = {
    velocity: ["Средняя скорость", "м/с", "Внутренняя площадь", "v = Q / A"],
    area: ["Минимальная площадь", "м²", "Теоретический Ø и ширина", "A = Q / vₘₐₓ"],
    flow: ["Объёмный расход", "", "Внутренняя площадь", "Q = v × A"],
  };
  const messages = {
    flow: "Введите положительный расход воздуха.",
    width: "Введите положительную внутреннюю ширину.",
    height: "Введите положительную внутреннюю высоту.",
    diameter: "Введите положительный внутренний диаметр.",
    velocity: "Введите положительную скорость.",
    step: "Укажите шаг округления целым числом миллиметров.",
    range: "Проверьте порядок размеров и выбранные единицы.",
  };
  let candidates = [];
  let activeInput = null;

  const diameter = new URLSearchParams(location.search).get("diameter");
  if (Number(diameter) >= 160 && Number(diameter) <= 630) {
    field("shape").value = "round";
    field("diameter").value = String(Number(diameter));
  }

  function showFields(selector, visible) {
    for (const element of form.querySelectorAll(selector)) {
      const shown = visible && (!element.dataset.calcShape || element.dataset.calcShape === field("shape").value);
      element.hidden = !shown;
      for (const input of element.querySelectorAll("input,select")) input.disabled = !shown;
    }
  }

  function render(explicit = false) {
    const data = Object.fromEntries(names.map(name => [name, field(name).value]));
    const isSizing = data.mode === "area";
    const isFlow = data.mode === "flow";
    showFields("[data-calc-hide-flow]", !isFlow);
    showFields("[data-calc-geometry]", !isSizing);
    showFields("[data-calc-sizing]", isSizing);
    showFields("[data-calc-speed]", isSizing || isFlow);
    form.querySelector("[data-calc-speed-label]").textContent = isSizing ? "Предельная скорость, м/с" : "Средняя скорость, м/с";
    form.querySelector("[data-main-add]").hidden = isSizing;

    const sizing = isSizing ? sizeForVelocity({ ...data, height: field("clearance").value }) : null;
    const result = sizing?.error ? sizing : sizing?.minimum ?? ductCalculation(data);
    candidates = sizing?.candidates ?? [];
    activeInput = result.error ? null : data;
    const [label, unit, secondary, expression] = labels[data.mode];

    mainLabel.textContent = label;
    mainUnit.textContent = isFlow ? units[data.unit] : unit;
    subLabel.textContent = secondary;
    formula.textContent = expression;
    error.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach(input => input.removeAttribute("aria-invalid"));
    sizingPanel.hidden = candidates.length === 0;
    discuss.setAttribute("aria-disabled", String(Boolean(result.error)));
    discuss.tabIndex = result.error ? -1 : 0;

    drawSection(candidates[0]?.data ?? (result.error ? {} : data));
    if (result.error) {
      mainValue.textContent = "—";
      subValue.textContent = "—";
      latestCalculation = null;
      if (explicit || isSizing) {
        const problemField = field(result.error === "height" && isSizing ? "clearance" : result.error);
        error.textContent = messages[result.error] || messages.range;
        error.hidden = false;
        if (problemField instanceof HTMLElement) {
          problemField.setAttribute("aria-invalid", "true");
          if (explicit) problemField.focus();
        }
      }
      return;
    }

    const main = isSizing ? result.section : isFlow ? flowInUnit(result.flow, data.unit) : result.velocity;
    mainValue.textContent = number(main, isSizing ? 4 : 2);
    subValue.textContent = isSizing
      ? "Ø " + number(result.diameter, 1) + " / " + number(sizing.minimumWidth, 1) + " мм"
      : number(result.section, 4) + " м²";
    for (const [index, candidate] of candidates.entries()) {
      const card = variantCards[index];
      const option = candidate.data;
      const dimensions = option.shape === "round"
        ? "Ø " + number(option.diameter, 1)
        : number(option.width, 1) + " × " + number(option.height, 1);
      card.querySelector("[data-candidate-dim]").textContent = dimensions + " мм";
      card.querySelector("[data-candidate-speed]").textContent = number(candidate.result.velocity, 2) + " м/с при том же расходе";
      card.querySelector("[data-add-candidate]").setAttribute("aria-label", "Добавить к сравнению " + dimensions + " мм");
    }
    const summaries = isSizing ? candidates.map(candidate => variant(candidate.data).summary) : [variant(data).summary];
    latestCalculation = ["Воздуховод · предварительный расчёт", ...summaries].join("\n");
  }

  form.addEventListener("input", () => render());
  form.addEventListener("change", () => render());
  form.addEventListener("submit", event => {
    event.preventDefault();
    render(true);
    if (activeInput && activeInput.mode !== "area") add(activeInput);
  });
  for (const [index, card] of variantCards.entries()) {
    card.querySelector("[data-add-candidate]").addEventListener("click", () => {
      if (candidates[index]) add(candidates[index].data);
    });
  }
  render();
}

function selectValue(control,value) {
  control.value = [...control.options].some((option)=>option.value===value) ? value : "";
}

function setupRequest() {
  const dialog = document.getElementById("request-dialog");
  if (typeof dialog.showModal !== "function") return;
  const form = dialog.querySelector("#request-form");
  const success = dialog.querySelector("#request-success");
  const summary = dialog.querySelector("#request-summary");
  const title = dialog.querySelector("#request-title");
  const chat = dialog.querySelector("[data-chat]");
  const mail = dialog.querySelector("[data-mail]");
  const details = dialog.querySelector("#form-calculation");
  const name = form.elements.namedItem("name");
  const contact = form.elements.namedItem("contact");
  const service = form.elements.namedItem("service");
  const sector = form.elements.namedItem("sector");
  let opener = null;
  let opening = "";

  document.addEventListener("click", (event) => {
    const trigger = event.target.closest("[data-request]");
    if (!trigger || event.defaultPrevented || event.button!==0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if(trigger.getAttribute('aria-disabled')==='true')return;
    opener = trigger;
    form.reset();
    name.setCustomValidity("");
    contact.setCustomValidity("");
    success.hidden = true;
    form.hidden = false;
    selectValue(service,trigger.dataset.service || document.body.dataset.pageService);
    selectValue(sector,trigger.dataset.sector || document.body.dataset.pageSector);
    const type = trigger.dataset.request;
    const openings = {
      interior: "Хочу согласовать вентиляцию с дизайн-проектом.",
      certificates: "Прошу прислать документы на оборудование.",
      partner: "Хочу обсудить сотрудничество.",
      calculator: "Хочу обсудить предварительный расчёт воздуховода.",
      brief: "Направляю исходные данные по объекту.",
    };
    opening = openings[type] ?? "Хочу обсудить инженерные работы на объекте.";
    const requestTitles = { partner: "Обсудить сотрудничество", calculator: "Обсудить результат", brief: "Обсудить проект", certificates: "Запросить документы на оборудование", interior: "Обсудить дизайн-проект" };
    title.textContent = requestTitles[type] ?? (trigger.textContent === "Обсудить проект" ? "Обсудить проект" : "Получить расчёт");
    details.textContent = type === "calculator" ? latestCalculation || "" : type==='brief' ? document.querySelector('.document').textContent : trigger.dataset.requestNote || "";
    for(const field of [sector,service])field.disabled=type==='brief';
    details.hidden = !details.textContent;
    dialog.showModal();
    service.focus({preventScroll:true});
  });
  dialog.addEventListener("click",(event)=>{
    if(event.target.closest("[data-close-request]"))dialog.close();
  });
  dialog.addEventListener("close",()=> {
    form.reset();
    name.setCustomValidity("");
    contact.setCustomValidity("");
    summary.textContent = "";
    chat.removeAttribute("href");
    mail.removeAttribute("href");
    dialog.querySelector('[data-save-request]').onclick=null;
    if (opener?.isConnected) opener.focus({preventScroll:true});
  });
  name.addEventListener("input",()=>name.setCustomValidity(""));
  contact.addEventListener("input",()=>contact.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const callback = contact.value.trim();
    contact.setCustomValidity(!callback || validContact(callback) ? "" : "Введите телефон или корректный адрес почты.");
    if (!form.reportValidity()) return;
    const chosen = [sector.value ? sector.selectedOptions[0].textContent : "",service.value ? service.selectedOptions[0].textContent : ""].filter(Boolean);
    const message=["Здравствуйте! " + opening,name.value.trim(),callback,service.disabled?"":chosen.join(" / "),form.elements.namedItem("details").value.trim(),details.textContent].filter(Boolean).join("\n");
    summary.textContent=message;
    summary.hidden=false;
    dialog.querySelector('[data-save-request]').onclick=()=>download(message,'proekt74-zayavka.txt');
    chat.href = dialog.dataset.whatsapp + "?text=" + encodeURIComponent(message);
    mail.href = "mailto:" + dialog.dataset.email + "?subject=" + encodeURIComponent("Проект 74 · " + title.textContent) + "&body=" + encodeURIComponent(message);
    dialog.querySelector('[data-edit]').onclick=()=>{form.hidden=false;success.hidden=true;name.focus()};
    form.hidden = true;
    success.hidden = false;
    dialog.scrollTop=0;
    success.querySelector("h3").focus({preventScroll:true});
  });
}

setupMenu();
setupRequest();
document.querySelectorAll("#job").forEach(setupJob);
document.querySelectorAll("[data-projects]").forEach(setupProjects);
document.querySelectorAll("[data-calculator]").forEach(setupCalculator);
setupMotion();

