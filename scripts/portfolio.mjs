import { icon } from './studio.mjs';

const entryServices = [
  ['Вентиляция и кондиционирование', 'ventilation'],
  ['Отопление и тепловые сети', 'heating'],
  ['Индивидуальные тепловые пункты', 'itp'],
];

export function projectCover({ photo, h, projectFor, request }) {
  const project = projectFor('iampho');
  return `<section class="project-cover" aria-labelledby="project-cover-heading">
    <div class="wrap project-cover-layout">
      <div class="project-cover-copy">
        <p class="eyebrow">${icon('pin')} Челябинск и область</p>
        <h1 id="project-cover-heading">Инженерные <br class="cover-break">системы <em>под&nbsp;ваш объект</em></h1>
        <p>Проектируем и монтируем вентиляцию, кондиционирование и теплоснабжение для домов, бизнеса и производств.</p>
        <div class="actions">${request('Запросить расчёт')}<a class="button button-outline" href="#works">Смотреть работы</a></div>
      </div>
      <a class="project-cover-image" href="/projects/${project.key}/">
        ${photo(project.image, project.imageAlt, { eager: true, sizes: '(max-width:760px) 100vw, 48vw' })}
        <div class="project-cover-caption"><p>${h(project.location)}</p><strong>${h(project.title)}</strong><span>Вентиляция, монтаж и пусконаладка</span></div>
      </a>
      <nav class="cover-services" aria-label="Основные направления">${entryServices.map(([title, key]) => `<a href="/services/${key}/">${h(title)}</a>`).join('')}</nav>
    </div>
  </section>`;
}

export function portfolioShowcase({ items, h, photo }) {
  return `<section class="portfolio-showcase" id="works" aria-labelledby="portfolio-heading"><div class="wrap">
    <header class="portfolio-heading"><div><p class="eyebrow">Портфолио</p><h2 id="portfolio-heading">Инженерия на объектах</h2></div><a class="button button-outline" href="/projects/">Все выполненные работы</a></header>
    <div class="portfolio-grid" data-photo-gallery>${items.map((project) => `
      <article class="portfolio-tile">
        <a class="portfolio-image" href="/media/${project.image}.webp" data-gallery-image data-caption="${h(project.title)}" data-location="${h(project.location)}" aria-label="Увеличить изображение объекта ${h(project.title)}">
          ${photo(project.image, project.imageAlt, {sizes: '(max-width:760px) 100vw, 45vw'})}<span aria-hidden="true">⤢</span>
        </a>
        <div class="portfolio-caption"><p>${h([project.type, project.location].filter(Boolean).join(' · '))}</p><h3><a href="/projects/${project.key}/">${h(project.title)}</a></h3><p>${h(project.intro)}</p><a class="text-link case-open" href="/projects/${project.key}/">Открыть кейс<span class="sr-only"> — ${h(project.title)}</span></a></div>
      </article>`).join('')}
      <dialog class="portfolio-dialog" aria-labelledby="portfolio-photo-title" data-gallery-dialog>
        <div class="portfolio-dialog-inner"><button class="close-button" type="button" data-close-gallery aria-label="Закрыть фотографию">×</button>
          <img alt="" decoding="async" data-gallery-preview>
          <div class="portfolio-dialog-bar"><div aria-live="polite"><h2 id="portfolio-photo-title"></h2><p data-gallery-location></p></div><div class="portfolio-dialog-controls"><button type="button" data-gallery-previous aria-label="Предыдущее фото">‹</button><span data-gallery-position></span><button type="button" data-gallery-next aria-label="Следующее фото">›</button></div></div>
        </div>
      </dialog>
    </div>
  </div></section>`;
}

const protocolUrl = "https://npspo.ru/Docs/%D0%9F%D1%80%D0%BE%D1%82%D0%BE%D0%BA%D0%BE%D0%BB%D1%8B%20%D0%BF%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D1%8F/2025/%D0%9F%D1%80%D0%BE%D1%82%D0%BE%D0%BA%D0%BE%D0%BB%20%E2%84%96330%20%D0%B7%D0%B0%D1%81%D0%B5%D0%B4%D0%B0%D0%BD%D0%B8%D1%8F%20%D0%9F%D1%80%D0%B0%D0%B2%D0%BB%D0%B5%D0%BD%D0%B8%D1%8F%20%D0%90%D1%81%D1%81%D0%BE%D1%86%D0%B8%D0%B0%D1%86%D0%B8%D0%B8%20%C2%AB%D0%A1%D0%9F%D0%95%D0%A6%D0%9F%D0%A0%D0%9E%D0%95%D0%9A%D0%A2%D0%9E%D0%91%D0%AA%D0%95%D0%94%D0%98%D0%9D%D0%95%D0%9D%D0%98%D0%95%C2%BB%20%D0%BE%D1%82%2026.11.2025.pdf#page=2";

export function equipmentDocuments({ request }) {
  return `<section class="wrap document-section" id="certificates" aria-labelledby="equipment-title">
    <header class="workshop-heading"><h2 id="equipment-title">Документы к проекту и оборудованию</h2><p>Проверяйте документ по организации или модели, указанной в вашем предложении.</p></header>
    <div class="document-grid">
      <article class="document-card">
        <p class="workshop-label">Проектирование · СРО</p>
        <h3>Протокол о приёме в проектную СРО</h3>
        <p>Решение по ООО «Энергоэффективные технологии 74», ИНН 7452168731. Протокол №330 от 26.11.2025, пункт 2 на второй странице.</p>
        <a class="document-preview" href="/media/sro-protocol-330.png" target="_blank" rel="noopener" aria-label="Увеличить фрагмент протокола №330"><img src="/media/sro-protocol-330.png" width="1280" height="322" loading="lazy" alt="Фрагмент протокола №330 о приёме ООО «Энергоэффективные технологии 74» в проектную СРО"></a>
        <div class="actions"><a class="text-link" href="${protocolUrl}" target="_blank" rel="noopener noreferrer">Открыть оригинал PDF</a><a class="text-link" href="https://reestr.nopriz.ru/" target="_blank" rel="noopener noreferrer">Проверить актуальную запись</a></div>
      </article>
      <article class="document-card document-equipment">
        <p class="workshop-label">Вентиляция и кондиционирование</p>
        <h3>Документы на конкретное оборудование</h3>
        <p>Укажите модель установки или пришлите спецификацию. По этим данным можно запросить паспорт, сертификат или декларацию на выбранную позицию.</p>
        ${request('Запросить документы на оборудование', {service:'ventilation',type:'certificates',style:'button-outline',note:'Прошу прислать документы на оборудование. Марка и модель указаны в описании или во вложении.'})}
      </article>
    </div>
  </section>`;
}
