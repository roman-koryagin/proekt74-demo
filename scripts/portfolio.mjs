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
        <div class="portfolio-caption"><p>${h([project.type, project.location].filter(Boolean).join(' · '))}</p><h3><a href="/projects/${project.key}/">${h(project.title)}</a></h3><p>${h(project.intro)}</p></div>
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

export function equipmentDocuments({ request }) {
  return `<section class="wrap equipment-documents" id="certificates" aria-labelledby="equipment-title">
    <div><p class="eyebrow">Оборудование и документация</p><h2 id="equipment-title">Проверьте комплектацию до монтажа</h2><p>Если оборудование уже выбрано, укажите марку и модель. Если подбираете систему, перечислите позиции, по которым нужны документы.</p></div>
    <div class="equipment-certificate">
      <div class="equipment-certificate-icon">${icon('doc')}</div><h3>Сертификаты производителей вентиляции</h3>
      <p>Запросите у инженера сертификаты по оборудованию, которое рассматриваете для своего объекта.</p>
      ${request('Запросить сертификаты', {service:'ventilation',type:'certificates',style:'button-outline'})}
    </div>
  </section>`;
}
