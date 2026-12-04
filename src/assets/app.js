import { validContact } from "./contact.js";

import { ductCalculation } from "./duct.js";
import {setupStudio} from "./blueprint.js";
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
  const status = root.querySelector("[data-filter-count]");
  const valid = new Set(controls.map((button) => button.dataset.filter));

  function select(key, syncUrl) {
    const current = valid.has(key) ? key : "all";
    controls.forEach((button) => button.setAttribute("aria-pressed", String(button.dataset.filter === current)));
    let count = 0;
    for (const card of cards) {
      card.hidden = current !== "all" && !card.dataset.systems.split(" ").includes(current);
      if (!card.hidden) count += 1;
    }
    status.textContent = `Показано проектов: ${count}`;
    if (syncUrl) {
      const url = new URL(location.href);
      if (current === "all") url.searchParams.delete("system");
      else url.searchParams.set("system", current);
      history.replaceState(null, "", url);
    }
  }

  controls.forEach((button) => button.addEventListener("click", () => select(button.dataset.filter, true)));
  select(new URLSearchParams(location.search).get("system"), false);
}

function number(value, digits) {
  if (value > 0 && value < 10 ** -digits) {
    return value.toExponential(2).replace(".", ",");
  }
  return new Intl.NumberFormat("ru-RU", {maximumFractionDigits:digits}).format(value);
}

function setupCalculator(root) {
  const form = root.querySelector("form");
  const error = root.querySelector("#calc-error");
  const mainValue = root.querySelector("#calc-main-value");
  const mainUnit = root.querySelector("#calc-main-unit");
  const mainLabel = root.querySelector("#calc-main-label");
  const subLabel = root.querySelector("#calc-sub-label");
  const subValue = root.querySelector("#calc-sub-value");
  const field = (name) => form.elements.namedItem(name);
  const fields = ["flow","unit","width","height","diameter","velocity","mode","shape"];
  const messages = {
    flow: "Введите положительный расход воздуха.",
    width: "Введите положительную внутреннюю ширину.",
    height: "Введите положительную внутреннюю высоту.",
    diameter: "Введите положительный внутренний диаметр.",
    velocity: "Введите положительную заданную скорость.",
    range: "Проверьте значения и единицы измерения.",
  };


  const add=setupCompare();
  const diameter=new URLSearchParams(location.search).get('diameter');
  if(diameter&&Number(diameter)>=160&&Number(diameter)<=630){
    field('shape').value='round';
    field('diameter').value=String(Number(diameter));
  }
  const discuss=root.querySelector('[data-request=calculator]');
  function updateVisibility() {
    const mode = field("mode").value;
    const shape = field("shape").value;
    for (const element of form.querySelectorAll("[data-calc-mode]")) {
      const allowed = element.dataset.calcMode === mode && (!element.dataset.calcShape || element.dataset.calcShape === shape);
      element.hidden = !allowed;
      element.querySelectorAll("input,select").forEach((input) => { input.disabled = !allowed; });
    }
    root.querySelector(".calc-shape").dataset.shape = mode === "area" ? "round" : shape;
  }

  function render(explicit = false) {
    const data = Object.fromEntries(fields.map((name) => [name,field(name).value]));
    const result = ductCalculation(data);
    drawSection(data);
    discuss.setAttribute('aria-disabled',String(Boolean(result.error)));
    discuss.tabIndex=result.error?-1:0;
    const isArea = data.mode === "area";
    mainUnit.textContent = isArea ? "м²" : "м/с";
    mainLabel.textContent = isArea ? "Площадь сечения" : "Средняя скорость";
    subLabel.textContent = isArea ? "Круглый диаметр той же площади" : "Внутренняя площадь канала";
    error.hidden = true;
    form.querySelectorAll("[aria-invalid]").forEach((el)=>el.removeAttribute("aria-invalid"));

    if (result.error) {
      mainValue.textContent = "—";
      subValue.textContent = "—";
      latestCalculation = null;
      if (explicit) {
        const input = field(result.error);
        error.textContent = messages[result.error] || messages.range;
        error.hidden = false;
        if(input instanceof HTMLElement){
          input.setAttribute("aria-invalid","true");
          input.focus();
        }
      }
      return;
    }
    mainValue.textContent = isArea ? number(result.section,4) : number(result.velocity,2);
    subValue.textContent = isArea ? `${number(result.diameter,1)} мм` : `${number(result.section,4)} м²`;
    latestCalculation = "Воздуховод · предварительный расчёт\n"+variant(data).summary;
    if(explicit)add(data);
  }

  form.addEventListener("input", () => {
    updateVisibility();
    render();
  });
  form.addEventListener("change", () => {
    updateVisibility();
    render();
  });
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    updateVisibility();
    render(true);
  });
  updateVisibility();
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
  const details = dialog.querySelector("#form-calculation");
  const name = form.elements.namedItem("name");
  const contact = form.elements.namedItem("contact");
  const service = form.elements.namedItem("service");
  const sector = form.elements.namedItem("sector");
  let opener = null;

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
    const requestTitles = { partner: "Обсудить сотрудничество", calculator: "Обсудить результат", brief: "Обсудить проект", certificates: "Запросить сертификаты" };
    title.textContent = requestTitles[type] ?? (trigger.textContent === "Обсудить проект" ? "Обсудить проект" : "Получить расчёт");
    details.textContent = type === "calculator" ? latestCalculation || "" : type==='brief' ? document.querySelector('.document').textContent : trigger.dataset.requestNote || "";
    for(const field of [sector,service])field.disabled=type==='brief';
    details.hidden = !details.textContent;
    dialog.showModal();
    name.focus({preventScroll:true});
  });
  dialog.addEventListener("click",(event)=>{
    if(event.target.closest("[data-close-request]"))dialog.close();
  });
  dialog.addEventListener("close",()=> {
    form.reset();
    name.setCustomValidity("");
    contact.setCustomValidity("");
    summary.textContent="";dialog.querySelector('[data-mail]').removeAttribute("href");
    dialog.querySelector('[data-save-request]').onclick=null;
    if (opener?.isConnected) opener.focus({preventScroll:true});
  });
  name.addEventListener("input",()=>name.setCustomValidity(""));
  contact.addEventListener("input",()=>contact.setCustomValidity(""));
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    name.setCustomValidity(name.value.trim() ? "" : "Введите имя.");
    contact.setCustomValidity(validContact(contact.value.trim()) ? "" : "Введите телефон или корректный адрес почты.");
    if (!form.reportValidity()) return;
    const chosen = [sector.value ? sector.selectedOptions[0].textContent : "",service.value ? service.selectedOptions[0].textContent : ""].filter(Boolean);
    const message=[title.textContent,name.value.trim(),contact.value.trim(),service.disabled?"":chosen.join(" / "),form.elements.namedItem("details").value.trim(),details.textContent].filter(Boolean).join("\n");
    summary.textContent=message;
    summary.hidden=false;
    dialog.querySelector('[data-save-request]').onclick=()=>download(message,'proekt74-zayavka.txt');
    dialog.querySelector('[data-mail]').href="mailto:termomir23@mail.ru?subject="+encodeURIComponent("Проект 74 · "+title.textContent)+"&body="+encodeURIComponent(message);
    dialog.querySelector('[data-edit]').onclick=()=>{form.hidden=false;success.hidden=true;name.focus()};
    form.hidden = true;
    success.hidden = false;
    dialog.scrollTop=0;
    success.querySelector("h3").focus({preventScroll:true});
  });
}

setupMenu();
setupRequest();
document.querySelectorAll("[data-studio]").forEach(setupStudio);
document.querySelectorAll("#job").forEach(setupJob);
document.querySelectorAll("[data-projects]").forEach(setupProjects);
document.querySelectorAll("[data-calculator]").forEach(setupCalculator);
setupMotion();

