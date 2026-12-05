import {studio,mark,machine,icon,briefPage} from "./studio.mjs";

import { mkdir, writeFile, cp } from "node:fs/promises";
import { dirname, join, resolve } from "node:path";
import { brand, services, sectors, projects, stages, commonQuestions } from "../src/content.mjs";
import { deliveryProjects, priorityServices } from "../src/service-detail.mjs";
import { priorityNavigation, priorityPage } from "./service-pages.mjs";
import { portfolioShowcase, equipmentDocuments } from "./portfolio.mjs";
import { workshopHome, restaurantPage, iamPhoPage } from "./restaurant.mjs";

const priorityByKey = new Map(priorityServices.map((service) => [service.key, service]));
const serviceDirectory = [...priorityServices, ...services.filter(({ key }) => !priorityByKey.has(key))];
const allProjects = [...projects, ...deliveryProjects];

const dist = resolve("dist");
const origin = process.env.PROEKT74_ORIGIN || "https://proekt74-engineering-demo.starry-clock-7392.chatgpt.site";
const media = {
  hero: [1500, 1000], restaurant: [1500, 1000], industrial: [1500, 1000],
  water: [1500, 1000], home: [1500, 1000], ventilation: [1500, 1000],
  "project-iampho": [1024, 768, 620], "project-plov": [616, 544, 616],
  "project-cosmos": [1250, 703, 620], "project-vert": [1250, 812, 620],
  "project-slava": [1200, 675, 620], "project-spirit": [1250, 938, 620],
  "design-model": [1024, 721, 670], "restaurant-reference": [1400, 1093, 670],
};

const h = (value) => String(value ?? "").replaceAll("&", "&amp;").replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;").replaceAll('"', "&quot;").replaceAll("'", "&#39;");
const serviceUrl = (key) => `/services/${key}/`;
const sectorUrl = (key) => `/objects/${key}/`;
const projectUrl = (key) => `/projects/${key}/`;
const serviceFor = (key) => serviceDirectory.find((s) => s.key === key);
const sectorFor = (key) => sectors.find((s) => s.key === key);
const projectFor = (key) => allProjects.find((p) => p.key === key);
const src = (name, variant = "") => `/media/${name}${variant}.webp`;
const navItems = [
  ["Услуги", "/services/"], ["Объекты", "/objects/"], ["Проекты", "/projects/"], ["Калькулятор", "/calculator/"],
];

function photo(name, alt, { eager = false, sizes = "(min-width: 1000px) 50vw, 100vw", className = "" } = {}) {
  const [width, height, small = 680] = media[name];
  const responsive = small < width ? ` srcset="${src(name, "-sm")} ${small}w, ${src(name)} ${width}w" sizes="${h(sizes)}"` : "";
  return `<img class="${h(className)}" src="${src(name)}"${responsive} alt="${h(alt)}" width="${width}" height="${height}" ${eager ? 'loading="eager" fetchpriority="high"' : 'loading="lazy" decoding="async"'}>`;
}

const brandMark=mark;
function button(label, href, style = "") {
  return `<a class="button ${h(style)}" href="${h(href)}">${h(label)}</a>`;
}

function request(label = "Получить расчёт", { service = "", sector = "", type = "estimate", style = "" } = {}) {
  return `<a href="/contacts/" class="button ${h(style)}" data-request="${h(type)}" data-service="${h(service)}" data-sector="${h(sector)}">${h(label)}</a>`;
}

function header(path) {
  const links = [...navItems, ["Контакты", "/contacts/"]].map(([label, url]) => {
    const current = path.startsWith(url) ? ` class="nav-current"${path === url ? ' aria-current="page"' : ""}` : "";
    return `<a href="${url}"${current}>${label}</a>`;
  }).join("");
  return `<header class="header">
    <div class="wrap header-inner">${brandMark()}
      <button type="button" class="menu-toggle" aria-label="Открыть меню" aria-expanded="false" aria-controls="primary-nav"><span></span><span></span></button>
      <nav id="primary-nav" aria-label="Основное меню">${links}</nav>
      <div class="header-actions"><a class="header-phone" href="tel:${brand.tel}">${brand.phone}</a>${request("Обсудить проект", {style:"button-small"})}<a class="button button-outline header-call" href="tel:${brand.tel}">Позвонить</a></div>
    </div>
  </header>`;
}

function footer() {
  return `<footer class="footer">
    <div class="wrap footer-grid">
      <div>${brandMark()}<p>Энергоэффективные технологии 74<br>Проектирование и монтаж</p></div>
      <div class="footer-links"><strong>Системы</strong>${serviceDirectory.filter(({key})=>key!=="restaurant-ventilation").map((s) => `<a href="${serviceUrl(s.key)}">${h(s.short)}</a>`).join("")}</div>
      <div class="footer-links"><strong>Компания</strong><a href="/brief/">Задание для инженера</a><a href="/projects/">Выполненные работы</a><a href="/partners/">Партнёрам</a><a href="/calculator/">Калькулятор воздуховода</a><a href="/#certificates">Сертификаты</a><a href="/contacts/">Контакты</a></div>
      <div class="footer-links"><strong>${brand.city}</strong><a href="tel:${brand.tel}">${brand.phone}</a><a href="mailto:${brand.email}">${brand.email}</a></div>
    </div>
    <div class="wrap footer-end"><small>Версия сайта для согласования</small><a href="https://xn---74-qddzwgiv.xn--p1ai/" rel="external">Действующий сайт</a></div>
  </footer>`;
}

function requestDialog() {
  const opts = serviceDirectory.map((s) => `<option value="${s.key}">${h(s.short)}</option>`).join("");
  const objects = sectors.map((s) => `<option value="${s.key}">${h(s.title)}</option>`).join("");
  return `<dialog id="request-dialog" aria-labelledby="request-title">
    <div class="dialog-body">
      <div class="dialog-heading"><div><h2 id="request-title">Обсудить объект</h2><p id="request-intro">Демонстрационная форма. Контактные данные остаются в браузере.</p></div>
        <button class="close-button" data-close-request type="button" aria-label="Закрыть форму">×</button></div>
      <form method="dialog" id="request-form">
        <div class="form-pair"><label>Имя<input name="name" autocomplete="given-name" required maxlength="70" placeholder="Как к вам обращаться"></label>
          <label>Телефон или почта<input name="contact" required maxlength="120" placeholder="+7 900 000-00-00"></label></div>
        <div class="form-pair"><label>Инженерная система<select name="service"><option value="">Помогите определить</option>${opts}</select></label>
          <label>Тип объекта<select name="sector"><option value="">Выберите объект</option>${objects}<option value="other">Другой объект</option></select></label></div>
        <label>Что нужно сделать <span class="optional">необязательно</span><textarea rows="3" name="details" maxlength="700" placeholder="Город, площадь и коротко о задаче"></textarea></label>
        <p class="form-calculation" id="form-calculation" hidden></p>
        <button type="submit" class="button form-submit">Собрать заявку</button>
      </form>
      <div id="request-success" class="request-success" hidden>
        <h3 tabindex="-1">Черновик заявки готов</h3>
        <p>Заявка осталась на устройстве. Вы можете сохранить её или открыть в почтовом приложении и отправить самостоятельно.</p>
        <p id="request-summary"></p>
        <div class="actions"><button type="button" class="button" data-save-request>Скачать заявку</button><a class="button button-outline" data-mail>Открыть в почте</a><button type="button" class="text-link" data-edit>Изменить</button></div>
      </div>
    </div>
  </dialog>`;
}

function layout(path, title, description, body, data = {}) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Organization", name: brand.name, url: brand.original,
    telephone: brand.tel, email: brand.email, address: { "@type": "PostalAddress", addressLocality: brand.city },
  };
  return `<!doctype html>
<html lang="ru">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="theme-color" content="#f7f8fa">
  <meta name="robots" content="noindex,nofollow">
  <meta name="description" content="${h(description)}">
  <meta property="og:title" content="${h(title)}">
  <meta property="og:description" content="${h(description)}">
  <link rel="canonical" href="${h(origin + path)}">
  <link rel="icon" href="/media/proekt74-logo.png" type="image/png">
  <link rel="preload" href="/assets/display.woff" as="font" type="font/woff" crossorigin>
  <link rel="stylesheet" href="/assets/site.css">
  <link rel="stylesheet" href="/assets/studio.css">
  <link rel="stylesheet" href="/assets/service-pages.css">
  <link rel="stylesheet" href="/assets/portfolio.css">
  <link rel="stylesheet" href="/assets/restaurant.css">
  ${["/services/restaurant-ventilation/","/projects/iampho/"].includes(path) ? '<script type="module" src="/assets/restaurant.js"></script>' : ''}
  <script type="application/ld+json">${JSON.stringify(jsonLd)}</script>
  <script type="module" src="/assets/app.js"></script>
  ${path === '/' ? '<script type="module" src="/assets/portfolio.js"></script>' : ''}
  ${priorityByKey.has(data.service) && path.startsWith('/services/') ? '<script type="module" src="/assets/service-pages.js"></script>' : ''}
  <title>${h(title)}</title>
</head>
<body data-page-service="${h(data.service)}" data-page-sector="${h(data.sector)}">
  <a class="skip" href="#content">Перейти к содержанию</a>
  ${header(path)}
  <main id="content">${body}</main>
  ${footer()}
  ${requestDialog()}
</body></html>`;
}

function crumbs(items) {
  return `<nav class="crumbs" aria-label="Хлебные крошки"><a href="/">Главная</a>${items.map(([name, path]) => `<span aria-hidden="true">/</span>${path ? `<a href="${h(path)}">${h(name)}</a>` : `<span aria-current="page">${h(name)}</span>`}`).join("")}</nav>`;
}

function sectionHead(title, summary = "", action = "") {
  return `<div class="section-head" data-reveal><h2>${h(title)}</h2>${action || (summary ? `<p>${h(summary)}</p>` : "")}</div>`;
}

function bigCta({ service = "", sector = "", type = "estimate", title = "Обсудим ваш объект", copy = "Расскажите, что нужно спроектировать или смонтировать." } = {}) {
  return `<section class="cta-band"><div class="wrap cta-inner" data-reveal><div><h2>${h(title)}</h2><p>${h(copy)}</p></div>
    <div class="actions">${request(type === "partner" ? "Обсудить сотрудничество" : "Получить расчёт",{service,sector,type})}<a class="button button-outline" href="tel:${brand.tel}">${brand.phone}</a></div>
  </div></section>`;
}

function caseCard(p) {
  return `<article class="case-card" data-project data-systems="${p.services.join(" ")}" data-reveal>
    <a class="case-image-link" href="${projectUrl(p.key)}" tabindex="-1" aria-hidden="true">${photo(p.image, "", {sizes:"(min-width: 1020px) 33vw, (min-width: 670px) 50vw, 100vw"})}${p.publishedPhoto ? '' : '<span class="image-note">Иллюстрация</span>'}</a>
    <div class="case-copy"><p class="label">${h(p.type)}${p.location ? ` / ${h(p.location.split(",")[0])}` : ""}</p><h3><a href="${projectUrl(p.key)}">${h(p.title)}</a></h3><p>${h(p.intro)}</p></div>
  </article>`;
}

function casesSection(items, intro = "") {
  if (!items.length) return "";
  return `<section class="section wrap" id="works">
    ${sectionHead("Выполненные работы", intro, button("Все проекты", "/projects/", "button-text"))}
    <div class="case-grid">${items.map(caseCard).join("")}</div>
  </section>`;
}

function sectorCards(items) {
  return `<div class="sector-grid">${items.map((s) => `<article class="sector-card" data-reveal>
    <a href="${sectorUrl(s.key)}" class="sector-link">
      <div class="sector-photo">${photo(s.image, "", {sizes:"(min-width: 900px) 33vw, 100vw"})}<span class="image-note" aria-hidden="true">Иллюстрация</span></div>
      <div class="sector-copy"><h3>${h(s.title)}</h3><p>${h(s.summary)}</p></div>
    </a>
  </article>`).join("")}</div>`;
}

function serviceList(items) {
  return `<div class="service-list">${items.map((s) => `<article class="service-row" data-reveal>
    ${s.key==="engineering"?icon("layers"):machine(s.equipment || s.key)}
    <h3><a href="${serviceUrl(s.key)}">${h(s.short)}</a></h3><p>${h(s.summary)}</p><a class="text-link" href="${serviceUrl(s.key)}" aria-label="Подробнее: ${h(s.short)}">Подробнее</a>
  </article>`).join("")}</div>`;
}

function processSection() {
  return `<section class="section section-mist" id="process"><div class="wrap">
    ${sectionHead("От задачи до сдачи", "Можно заказать один этап или весь согласованный комплекс работ.")}
    <ol class="process-grid">${stages.map(([title, copy], i) => `<li data-reveal><span aria-hidden="true">0${i+1}</span><h3>${h(title)}</h3><p>${h(copy)}</p></li>`).join("")}</ol>
    </div></section>`;
}

function faq(questions) {
  return `<section class="section wrap faq-grid"><div data-reveal><h2>Частые вопросы</h2></div>
    <div>${questions.map(([question, answer]) => `<details data-reveal><summary>${h(question)}<span aria-hidden="true"></span></summary><p>${h(answer)}</p></details>`).join("")}</div>
  </section>`;
}

function innerHero({title, intro, picture, alt, pathParts, label, action = "", unit="", publishedPhoto = false}) {
  return `<section class="inner-hero${picture ? " has-image" : ""}">
    <div class="wrap">${crumbs(pathParts)}<div class="inner-hero-grid">
      <div class="inner-hero-copy">${label ? `<p class="label">${h(label)}</p>` : ""}<h1>${h(title)}</h1><p>${h(intro)}</p>${action ? `<div class="actions">${action}</div>` : ""}</div>
      ${unit && unit!=="engineering" ? `<figure class="unit-hero">${machine(unit)}<figcaption>Иллюстрация оборудования</figcaption></figure>` : picture ? `<figure>${photo(picture, alt, {eager:true})}${publishedPhoto ? '' : '<figcaption class="image-note">Иллюстрация</figcaption>'}</figure>` : ""}
    </div></div></section>`;
}

function home(){
  const featuredProjects = ['iampho','spirit-fitness','vert-spa','cosmos-hotel'].map(projectFor);
  return workshopHome({ photo, brand })+priorityNavigation(priorityServices,h)
    +portfolioShowcase({ items:featuredProjects, h, photo })+equipmentDocuments({ request })+studio()
    +`<section class="section wrap" id="objects">${sectionHead("Объекты","Выберите тип здания, чтобы посмотреть состав работ и примеры.")}${sectorCards(sectors)}</section>
<div class="proof"><div class="wrap proof-grid"><div><strong>950+</strong><span>проектов по данным компании</span></div><div><strong>10+ лет</strong><span>работы с инженерными сетями</span></div><div><strong>Одна команда</strong><span>проект и монтаж</span></div></div></div>`+processSection()+faq(commonQuestions)+bigCta()
}

function servicesIndex() {
  return innerHero({title:"Инженерные услуги", intro:"От одного раздела до комплексного проекта с монтажом. Выберите систему, с которой нужно начать.", pathParts:[["Услуги"]], action:request()})
    + `<section class="section wrap">${serviceList(serviceDirectory)}</section>` + processSection() + bigCta();
}

function servicePage(s) {
  const brief = `<section class="section wrap">
    ${sectionHead("Состав работ","Окончательный объём согласуем после знакомства с объектом.")}
    <div class="scope-grid">
      <article data-reveal><h3>Проектирование</h3><ul>${s.design.map((v) => `<li>${h(v)}</li>`).join("")}</ul></article>
      <article data-reveal><h3>Монтаж</h3><ul>${s.installation.map((v) => `<li>${h(v)}</li>`).join("")}</ul></article>
      <article data-reveal><h3>Что подготовить</h3><ul>${s.inputs.map((v) => `<li>${h(v)}</li>`).join("")}</ul></article>
    </div>
  </section>`;
  return innerHero({
    title:s.title, unit:s.key, intro:s.intro, picture:s.image, alt:s.imageAlt, pathParts:[["Услуги","/services/"],[s.short]],
    label:"Проектирование и монтаж", action:button("Добавить в задание","/brief/?system="+s.key) + (s.key === "ventilation" ? button("Калькулятор воздуховода","/calculator/","button-outline") : ""),
  }) + brief + casesSection(s.projects.map(projectFor)) + faq([[s.question,s.answer], ...commonQuestions.slice(1)]) + bigCta({service:s.key});
}

function sectorsIndex() {
  return innerHero({title:"Инженерия под тип объекта", intro:"Планы, режим работы и существующие сети влияют на состав проекта. Выберите свою задачу.", pathParts:[["Объекты"]], action:request()})
    + `<section class="section wrap">${sectorCards(sectors)}</section>` + bigCta();
}

function sectorPage(s) {
  return innerHero({title:s.title, intro:s.intro, picture:s.image, alt:s.imageAlt, pathParts:[["Объекты","/objects/"],[s.title]], label:s.label, action:button("Собрать задание","/brief/?sector="+s.key)})
    + `<section class="section wrap">
      ${sectionHead("Что учитываем на объекте")}
      <div class="scope-grid">${s.priorities.map(([title, body]) => `<article data-reveal><h3>${h(title)}</h3><p>${h(body)}</p></article>`).join("")}</div>
      </section>
      <section class="section section-mist"><div class="wrap">${sectionHead("Подходящие услуги")}${serviceList(s.services.map(serviceFor))}</div></section>`
    + casesSection(s.projects.map(projectFor)) + bigCta({sector:s.key});
}

function casesIndex() {
  const options = [["all","Все"],...serviceDirectory.filter((s)=>allProjects.some((p)=>p.services.includes(s.key))).map((s) => [s.key,s.short])];
  return innerHero({title:"Выполненные работы", intro:"Проекты для коммерческих, производственных объектов и инженерной инфраструктуры.", pathParts:[["Проекты"]]})
    + `<section class="section wrap projects-directory" data-projects>
      <div class="filters" aria-label="Фильтр по системам">${options.map(([key,label],i) => `<button type="button" data-filter="${key}" aria-pressed="${i===0}">${h(label)}</button>`).join("")}</div>
      <p class="sr-only" aria-live="polite" data-filter-count></p>
      <div class="case-grid">${allProjects.map(caseCard).join("")}</div>
    </section>` + bigCta();
}

function casePage(p) {
  const related = allProjects.filter((x) => x.key !== p.key).sort((a,b)=>Number(b.services.some((key)=>p.services.includes(key)))-Number(a.services.some((key)=>p.services.includes(key)))).slice(0,3);
  return innerHero({title:p.title, intro:p.intro, picture:p.image, alt:p.imageAlt, publishedPhoto:p.publishedPhoto, pathParts:[["Проекты","/projects/"],[p.title]], label:[p.type,p.location].filter(Boolean).join(" / "), action:request("Обсудить похожий объект",{service:p.services[0],sector:p.sector})})
    + `<section class="section wrap case-detail case-dossier"><div class="case-detail-title"><h2>О проекте</h2><dl class="case-facts"><div><dt>Тип объекта</dt><dd>${h(p.type)}</dd></div>${p.location ? `<div><dt>Где выполнены работы</dt><dd>${h(p.location)}</dd></div>` : ''}</dl><div class="case-tags">${p.services.map(serviceFor).map((s) => `<a href="${serviceUrl(s.key)}">${h(s.short)}</a>`).join("")}</div></div>
      <div class="case-story">
        <article><h3>Задача</h3><p>${h(p.objective)}</p></article>
        <article><h3>Работы команды</h3><ul>${p.works.map((v)=>`<li>${h(v)}</li>`).join("")}</ul></article>
        <article><h3>Результат</h3><p>${h(p.outcome)}</p></article>
      </div>
      <a class="text-link" href="${brand.original}keys" rel="external">Источник описания работ</a>
    </section>`
    + casesSection(related) + bigCta({service:p.services[0],sector:p.sector});
}

function calculatorPage() {
  return innerHero({title:"Калькулятор воздуховода", intro:"Проверьте среднюю скорость при известных размерах канала или рассчитайте площадь сечения по расходу и скорости.", pathParts:[["Калькулятор"]]})
    + `<section class="section wrap calc-section">
      <div class="calc-grid" data-calculator>
        <form class="calc-form" id="duct-form" novalidate>
          <fieldset><legend>Что рассчитать</legend><div class="segments">
            <label><input type="radio" name="mode" value="velocity" checked><span>Скорость воздуха</span></label>
            <label><input type="radio" name="mode" value="area"><span>Площадь сечения</span></label>
          </div></fieldset>
          <div class="form-pair calc-flow"><label>Расход воздуха<input name="flow" id="calc-flow" type="text" inputmode="decimal" value="1080" autocomplete="off"></label>
            <label>Единицы<select name="unit"><option value="m3h">м³/ч</option><option value="ls">л/с</option><option value="m3s">м³/с</option></select></label></div>
          <fieldset data-calc-mode="velocity"><legend>Форма канала</legend><div class="segments">
            <label><input type="radio" name="shape" value="rectangle" checked><span>Прямоугольный</span></label>
            <label><input type="radio" name="shape" value="round"><span>Круглый</span></label>
          </div></fieldset>
          <div data-calc-mode="velocity" data-calc-shape="rectangle" class="form-pair">
            <label>Ширина, мм<input name="width" type="text" inputmode="decimal" value="500" autocomplete="off"></label>
            <label>Высота, мм<input name="height" type="text" inputmode="decimal" value="300" autocomplete="off"></label></div>
          <div data-calc-mode="velocity" data-calc-shape="round" hidden>
            <label>Диаметр, мм<input name="diameter" type="text" inputmode="decimal" value="400" autocomplete="off" disabled></label></div>
          <div data-calc-mode="area" hidden><label>Заданная скорость, м/с<input name="velocity" type="text" inputmode="decimal" value="3" autocomplete="off" disabled></label></div>
          <p id="calc-error" class="input-error" role="alert" hidden></p>
          <button type="submit" class="button">Добавить к сравнению</button><p class="save-state" role="status" data-info></p>
        </form>
        <div class="calc-output" aria-labelledby="calc-result-title">
          <div class="calc-shape" data-shape="rectangle" aria-hidden="true"><svg viewBox="0 0 330 127"></svg></div>
          <div><h2 id="calc-result-title">Результат</h2><div class="calc-results" id="calc-results" aria-live="polite">
            <div class="calc-result-main"><strong id="calc-main-value">—</strong><span id="calc-main-unit"></span><p id="calc-main-label">Средняя скорость</p></div>
            <div class="calc-result-sub"><span id="calc-sub-label">Площадь сечения</span><strong id="calc-sub-value">—</strong></div>
          </div></div>
          ${request("Обсудить результат",{service:"ventilation",type:"calculator",style:"button-outline"})}
        </div>
      </div>
      <section class="compare" hidden><div class="section-head"><h2>Сравнение вариантов</h2><button class="text-link" type="button" data-csv>Скачать CSV</button></div><div data-rows></div><div class="actions"><button class="button" type="button" data-attach>Включить в задание</button><button class="text-link" type="button" data-reset>Очистить сравнение</button></div></section>
      <div class="calc-note"><p><strong>Как считаем.</strong> Средняя скорость равна объёмному расходу, делённому на площадь внутреннего сечения. Размеры вводятся в миллиметрах, расход автоматически приводится к м³/с.</p>
        <p>Это предварительная геометрическая оценка. Потери давления, шум и требования к системе уточняются в проекте. <a class="text-link" href="https://handbook.ashrae.org/handbooks/F25/SI/F25_Ch21/F25_Ch21_si.aspx" rel="external">Справочник ASHRAE</a></p></div>
    </section>`;
}

function partnersPage() {
  return innerHero({title:"Архитекторам и генподрядчикам", intro:"Подключаемся к инженерной части объекта на стадии концепции, рабочего проекта или монтажа.", pathParts:[["Партнёрам"]], action:request("Обсудить сотрудничество",{type:"partner"})})
    + `<section class="section wrap">${sectionHead("Где подключаемся")}<div class="scope-grid">
      <article data-reveal><h3>Проектные бюро</h3><p>Берём согласованные разделы и увязываем инженерные трассы с архитектурой.</p></article>
      <article data-reveal><h3>Генподрядчики</h3><p>Согласуем границы работ, этапы монтажа и документацию, которую нужно передать при сдаче.</p></article>
      <article data-reveal><h3>Собственники объектов</h3><p>Помогаем определить объём работ при новом строительстве, запуске помещения или реконструкции.</p></article>
    </div></section>` + casesSection(projects) + bigCta({type:"partner",title:"Есть объект на проработке?",copy:"Передайте краткое описание, стадию и нужные инженерные разделы."});
}

function contactsPage() {
  return innerHero({title:"Контакты", intro:"Расскажите о своём объекте. Уточним состав работ и что потребуется для расчёта.", pathParts:[["Контакты"]], label:"Челябинск", action:request()})
    + `<section class="section wrap"><div class="contact-grid">
      <article data-reveal><h2>Позвонить</h2><a href="tel:${brand.tel}" class="contact-value">${brand.phone}</a></article>
      <article data-reveal><h2>Написать на почту</h2><a href="mailto:${brand.email}" class="contact-value">${brand.email}</a><p>К письму можно приложить план объекта или техническое задание.</p></article>
    </div></section>` + faq(commonQuestions);
}

const routes = new Map();
function page(path, title, description, content, data) {
  routes.set(path, layout(path, title, description, content, data));
}
page("/", `${brand.name} — инженерные системы`, "Проектирование и монтаж вентиляции, отопления, водоснабжения и канализации для домов, бизнеса и производства.", home());
page("/services/", `Инженерные услуги — ${brand.name}`, "Проектирование и монтаж инженерных сетей. Услуги по вентиляции, отоплению, воде и канализации.", servicesIndex());
for (const s of serviceDirectory) {
  const related = ["heating", "heat-supply", "itp"].includes(s.key) ? ["heating", "heat-supply", "itp"] : ["ventilation", "restaurant-ventilation", "air-conditioning"];
  const certificates = ['ventilation','restaurant-ventilation'].includes(s.key) ? equipmentDocuments({ request }) : '';
  const options = { h, crumbs, request, photo, projectFor, faq, button, brand, related: related.filter(key=>key!==s.key).map(serviceFor), certificates };
  const content = s.key === 'restaurant-ventilation' ? restaurantPage(s, options)
    : priorityByKey.has(s.key) ? priorityPage(s, options) : servicePage(s);
  page(serviceUrl(s.key), `${s.title} в Челябинске — ${brand.name}`, s.intro, content, {service:s.key});
}
page("/objects/", `Типы объектов — ${brand.name}`, "Инженерные системы для частных домов, коммерческих и промышленных объектов.", sectorsIndex());
for (const s of sectors) page(sectorUrl(s.key), `${s.title} — ${brand.name}`, s.intro, sectorPage(s), {sector:s.key});
page("/projects/", `Выполненные работы — ${brand.name}`, "Кейсы по вентиляции, отоплению, водоснабжению и канализации.", casesIndex());
for (const p of allProjects) page(projectUrl(p.key), `${p.title} — ${brand.name}`, p.intro, p.key === 'iampho' ? iamPhoPage(p, { photo, brand, crumbs }) : casePage(p), {service:p.services[0],sector:p.sector});
page("/calculator/", `Калькулятор воздуховода — ${brand.name}`, "Предварительный расчёт средней скорости и площади внутреннего сечения воздуховода.", calculatorPage(), {service:"ventilation"});
page("/partners/", `Архитекторам и генподрядчикам — ${brand.name}`, "Сотрудничество по инженерным разделам, проектированию и монтажу.", partnersPage());
page("/brief/", "Задание для инженера — Проект 74", "Подготовьте исходные данные для проектирования и монтажа инженерных систем.", briefPage());
page("/contacts/", `Контакты — ${brand.name}`, "Связаться с командой Энергоэффективные технологии 74 в Челябинске.", contactsPage());

await mkdir(dist, {recursive:true});
await cp(resolve("src/assets"), join(dist,"assets"), {recursive:true});
await cp(resolve("public/media"), join(dist,"media"), {recursive:true});
for (const [path,html] of routes) {
  const filename = join(dist, path.slice(1), "index.html");
  await mkdir(dirname(filename), {recursive:true});
  await writeFile(filename, html);
}
await writeFile(join(dist,"robots.txt"), "User-agent: *\nDisallow: /\n");
await writeFile(join(dist,"404.html"), layout("/404.html","Страница не найдена — Проект 74","Страница не найдена.",innerHero({title:"Страница не найдена", intro:"Вернитесь на главную или откройте список инженерных услуг.", pathParts:[["404"]], action:button("На главную","/")+button("Инженерные услуги","/services/","button-outline")})));
console.log(`Built ${routes.size} pages and 404.`);

