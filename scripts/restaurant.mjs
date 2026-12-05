const restaurant = '/services/restaurant-ventilation/';
const stages = [
  ['premises', 'Выбираю помещение', 'Проверить вводные до ремонта', 'Начните с плана, формата кухни и требований собственника. Важно выяснить, куда можно проложить вытяжку, откуда взять приток и где есть место для оборудования.'],
  ['installation', 'Есть проект, нужен монтаж', 'Сверить проект с площадкой', 'Подготовьте чертежи и спецификацию. По ним можно обсудить объём монтажа, доступ к трассам и какие работы войдут в пусконаладку.'],
  ['renewal', 'Обновляю систему', 'Понять, что происходит сейчас', 'Опишите симптом: запахи в зале, духота или шум. Пригодятся схема, фото действующих узлов и график работы заведения.'],
];

const systems = [
  ['supply', 'Приток в зал', 'Свежий воздух для гостей', 'Расход и распределение воздуха зависят от загрузки зала, планировки и режима работы. Места подачи увязывают с потолком и рассадкой.'],
  ['kitchen', 'Вытяжка кухни', 'Удаление воздуха у источника', 'Положение вытяжных зонтов и трассы определяют по оборудованию и технологическим процессам. Подачу компенсационного воздуха учитывают вместе с вытяжкой.'],
  ['exhaust', 'Общая вытяжка', 'Воздухообмен всего помещения', 'Смотрят, как воздух движется между зонами, где проходят каналы и как к оборудованию будут добираться для обслуживания.'],
];

export function workshopHome({ photo, request }) {
  return `<section class="workshop-home site-cover">
    <div class="site-cover-visual">${photo('project-spirit','Интерьер фитнес-клуба Spirit Fitness из портфолио компании',{eager:true,sizes:'100vw'})}</div>
    <div class="wrap site-cover-inner">
      <div class="site-cover-copy">
        <p class="workshop-label">Проект 74 · Челябинск</p>
        <h1>Инженерия<br>от проекта<br>до запуска</h1>
        <p>Проектируем и монтируем вентиляцию, отопление, водоснабжение и канализацию. Берём отдельную систему и весь комплекс работ.</p>
        <div class="actions">${request('Обсудить проект')}<a class="button button-outline" href="#engineering-model">Смотреть этапы</a></div>
        <a class="design-entry" href="/partners/#submit-plan">Передать дизайн-проект на проверку</a>
      </div>
      <a class="site-cover-case" href="/projects/spirit-fitness/"><span>Выполненный объект</span><strong>Spirit Fitness</strong><span>Водоснабжение, водоотведение, теплогенераторная</span></a>
    </div>
  </section>
  <nav class="wrap site-project-routes" aria-label="Начать по типу объекта">
    <a href="${restaurant}"><strong>Кафе и рестораны</strong><span>Приток зала и вытяжка кухни</span></a>
    <a href="/objects/business/"><strong>Офисы и магазины</strong><span>Климат и инженерные сети</span></a>
    <a href="/objects/home/"><strong>Дома и коттеджи</strong><span>Отопление, вода и вентиляция</span></a>
    <a href="/objects/industry/"><strong>Производства и склады</strong><span>Новые системы и реконструкция</span></a>
  </nav>`;
}

export function interiorCoordination({ photo, onPartners = false }) {
  return `<section class="wrap coordination" id="interior">
    <figure>
      <a href="/media/ventilation-plan.webp" target="_blank" rel="noopener" aria-label="Открыть план воздуховодов в полном размере">${photo('ventilation-plan','Рабочий план вентиляционных трасс из раздела проектирования компании',{sizes:'(max-width:760px) 100vw, 48vw'})}</a>
      <figcaption>Пример плана вентиляции из раздела проектирования компании</figcaption>
    </figure>
    <div class="coordination-copy">
      <p class="workshop-label">Для дизайнеров, архитекторов и владельцев помещений</p>
      <h2>Вписываем вентиляцию в интерьер</h2>
      <p>Сверяем проект вентиляции с потолками, светом и расстановкой мебели до начала монтажа. Так можно заранее понять, где пройдут каналы и как будут выглядеть решётки.</p>
      <dl>
        <div><dt>Потолки и трассы</dt><dd>Проверяем высоты и места пересечения со светом, балками и другими сетями.</dd></div>
        <div><dt>Решётки и диффузоры</dt><dd>Согласуем расположение и привязки на плане потолка.</dd></div>
        <div><dt>Доступ для обслуживания</dt><dd>Находим места под оборудование и ревизионные люки.</dd></div>
      </dl>
      <div class="actions"><a class="button" href="${onPartners ? '#submit-plan' : '/partners/#submit-plan'}">Передать план на проверку</a>${onPartners ? '' : '<a class="text-link" href="/partners/#interior">Как работаем с дизайнерами</a>'}</div>
      ${onPartners ? '<p class="coordination-note">Для первого разговора пригодятся план помещения, план потолков и разрезы с отметками высот. Если чертежей пока нет, можно начать с планировки.</p>' : ''}
    </div>
  </section>`;
}

function airflow() {
  return `<section id="airflow" class="airflow" data-airflow data-active="supply">
    <div class="wrap">
      <header class="workshop-heading"><h2>Как разделяют воздух кухни и зала</h2><p>Выберите систему, чтобы увидеть её путь на схеме.</p></header>
      <div class="airflow-grid">
        <figure class="airflow-figure">
          <svg viewBox="0 0 640 410" role="img" aria-labelledby="airflow-svg-title">
            <title id="airflow-svg-title">Условный план кафе, разделённого на кухню и гостевой зал, с тремя линиями движения воздуха</title>
            <defs><pattern id="air-grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#30483e" stroke-width="1"/></pattern></defs>
            <rect width="640" height="410" fill="url(#air-grid)"/>
            <g stroke="#81998a" stroke-width="2" fill="#162e25">
              <path d="M94 110H548V342H94Z M282 110V251M282 291V342"/>
              <path d="M106 216H139V316H106M139 308H254V333H139" fill="#233e33"/>
            </g>
            <g fill="#213e32" stroke="#668575" stroke-width="1.5">
              <rect x="323" y="214" width="57" height="55" rx="6"/><rect x="421" y="214" width="57" height="55" rx="6"/>
              <rect x="323" y="281" width="57" height="34" rx="6"/><rect x="421" y="281" width="57" height="34" rx="6"/>
              <path d="M151 191H247L230 223H168Z"/>
            </g>
            <g fill="#b9cbbf" font-size="21" font-family="system-ui,sans-serif"><text x="111" y="143">Кухня</text><text x="309" y="143">Зал</text></g>
            <g class="air-line air-supply" stroke="#c5f788" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M525 52V179H349V202M446 179V202"/>
              <path class="air-dash" d="M525 52V179H349V202M446 179V202"/>
              <path d="m340 193 9 10 9-10m79 0 9 10 9-10" stroke-width="4"/>
            </g>
            <g class="air-line air-kitchen" stroke="#ffb28d" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M195 192V83H119V51"/>
              <path class="air-dash" d="M195 192V83H119V51"/>
              <path d="m110 60 9-10 9 10" stroke-width="4"/>
            </g>
            <g class="air-line air-exhaust" stroke="#9cdcea" fill="none" stroke-width="9" stroke-linecap="round" stroke-linejoin="round">
              <path d="M506 296H574V80H486V51"/>
              <path class="air-dash" d="M506 296H574V80H486V51"/>
              <path d="m477 60 9-10 9 10" stroke-width="4"/>
            </g>
          </svg>
          <figcaption>Принципиальная схема для кафе</figcaption>
        </figure>
        <div class="airflow-controls">
          <div class="airflow-switch" role="group" aria-label="Система вентиляции">${systems.map(([key,label],i)=>`<button type="button" data-air-system="${key}" aria-pressed="${i===0}"><i aria-hidden="true"></i>${label}</button>`).join('')}</div>
          <div aria-live="polite">${systems.map(([key,,heading,copy],i)=>`<article data-air-copy="${key}" ${i?'hidden':''}><h3>${heading}</h3><p>${copy}</p></article>`).join('')}</div>
        </div>
      </div>
    </div>
  </section>`;
}

function inquiry(brand) {
  const draft = encodeURIComponent('Здравствуйте! Хочу обсудить вентиляцию для заведения.');
  return `<section class="wrap field-inquiry" id="your-object" data-field-inquiry>
    <div class="workshop-heading"><h2>С чего вы начинаете?</h2><p>Выберите ситуацию. Подскажем, какие материалы помогут обсудить работу с инженером.</p></div>
    <div class="field-inquiry-grid">
      <fieldset class="field-stage"><legend>Стадия объекта</legend>${stages.map(([key,label],i)=>`<label><input type="radio" name="stage" value="${key}" ${i?'':'checked'}><span>${label}</span></label>`).join('')}</fieldset>
      <div class="field-inquiry-body">
        <div aria-live="polite">${stages.map(([key,,heading,copy],i)=>`<article data-stage-detail="${key}" ${i?'hidden':''}><h3>${heading}</h3><p>${copy}</p></article>`).join('')}</div>
        <div class="field-fields">
          <label>Формат<select name="business"><option value="">Выберите формат</option><option>Кофейня или пекарня</option><option>Кафе или ресторан</option><option>Фуд-корт или помещение в ТЦ</option><option>Другое заведение</option></select></label>
          <label>Город <small>по желанию</small><input name="city" maxlength="60" placeholder="Например, Челябинск"></label>
          <label>Площадь, м² <small>по желанию</small><input name="area" maxlength="12" inputmode="decimal" placeholder="Например, 85"></label>
        </div>
        <div class="actions"><a class="button" data-field-chat href="${brand.whatsapp}?text=${draft}" target="_blank" rel="noopener noreferrer">Открыть WhatsApp</a><a class="button button-outline" href="tel:${brand.tel}">Позвонить</a></div>
        <p class="field-note">В чате появится текст обращения. Добавьте план или фото и отправьте сообщение инженеру.</p>
      </div>
    </div>
  </section>`;
}

export function restaurantPage(service, { photo, brand, projectFor, crumbs, faq, h, certificates }) {
  const examples = service.projects.map(projectFor);
  return `<div class="restaurant-page">
    <section class="restaurant-cover"><div class="wrap">
      ${crumbs([['Услуги','/services/'],['Кафе и рестораны']])}
      <div class="restaurant-cover-grid">
        <div><p class="workshop-label">Вентиляция общепита · Челябинск</p><h1>Вентиляция для кафе и ресторанов</h1>
        <p>Проектируем вытяжку кухни и приток в зал. Подключаемся, когда вы выбираете помещение, готовитесь к монтажу или меняете действующую систему.</p>
        <div class="actions"><a class="button" href="#your-object">Обсудить помещение</a><a class="button button-outline" href="#work-examples">Посмотреть работы</a></div></div>
        <figure>${photo('restaurant-reference','Интерьер ресторана с открытым потолком',{eager:true,sizes:'(max-width:760px) 100vw, 48vw'})}<figcaption>Иллюстрация к проектированию общепита</figcaption></figure>
      </div>
    </div></section>
    <nav class="service-jumps" aria-label="Разделы услуги"><div class="wrap"><a href="#your-object">Мой объект</a><a href="#design">Проектирование</a><a href="#installation">Монтаж</a><a href="#work-examples">Примеры работ</a></div></nav>
    ${inquiry(brand)}
    ${airflow()}
    <section class="wrap field-section" id="scope"><header class="workshop-heading"><h2>Проект и монтаж по отдельности</h2><p>Состав работ зависит от стадии объекта и доступных исходных данных.</p></header>
      <div class="field-scope">${[[ 'design','Проектирование',service.design ],[ 'installation','Монтаж',service.installation ]].map(([id,title,items])=>`<article id="${id}"><h3>${title}</h3><ul>${items.map(item=>`<li>${h(item)}</li>`).join('')}</ul><a href="#your-object" class="text-link">Обсудить этот этап</a></article>`).join('')}</div>
    </section>
    <section id="work-examples" class="field-projects"><div class="wrap field-section">
      <header class="workshop-heading"><h2>Выполненные работы</h2><p>Монтаж инженерии в Сочи и проектирование для помещения в Саратове.</p></header>
      <div class="field-works">${examples.map(p=>`<article>
        <a class="field-work-image" href="/projects/${p.key}/" tabindex="-1" aria-hidden="true">${photo(p.image,'')}</a>
        <h3><a href="/projects/${p.key}/">${h(p.title)}</a></h3><p>${h(p.intro)}</p>
      </article>`).join('')}</div>
    </div></section>
    <section id="estimate" class="wrap field-section"><div class="workshop-heading"><h2>Что влияет на смету</h2><p>Две кухни одинаковой площади могут требовать разного объёма работ.</p></div><ul class="field-factors">${service.factors.map(factor=>`<li>${h(factor)}</li>`).join('')}</ul><div class="actions"><a class="button" href="#your-object">Подготовить обращение</a><a class="button button-outline" href="/calculator/">Калькулятор воздуховода</a></div></section>
    ${certificates}${faq(service.faq)}
  </div>`;
}

export function iamPhoPage(project, { photo, brand, crumbs }) {
  return `<article class="restaurant-case">
    <header class="field-case-hero"><div class="wrap">
      ${crumbs([['Проекты','/projects/'],['I AM PHO']])}
      <div class="field-case-grid">
        <figure>${photo(project.image,project.imageAlt,{eager:true,sizes:'(max-width:760px) 100vw, 54vw'})}<figcaption>Ресторан сети I AM PHO. Фото из портфолио компании.</figcaption></figure>
        <div><p class="workshop-label">Кейс · общепит</p><h1>Инженерия для I AM PHO</h1><p>Проектирование сетей для ресторанов и монтаж инженерных систем в сочинском ТРЦ «МореМолл».</p>
        <div class="actions"><a class="button" href="#case-scope">Что сделала команда</a></div></div>
      </div>
    </div></header>
    <section class="wrap field-section" id="case-scope"><header class="workshop-heading"><h2>От проекта до пусконаладки</h2><p>Два уровня работы, которые компания описывает в портфолио проекта.</p></header>
      <div class="field-scope">
        <article><p class="workshop-label">Для ресторанов сети</p><h3>Проектирование сетей</h3><p>В портфолио указаны три раздела проекта для ресторанов I AM PHO.</p><ul><li>Вентиляция</li><li>Водоснабжение</li><li>Электроснабжение</li></ul></article>
        <article><p class="workshop-label">Сочи · ТРЦ «МореМолл»</p><h3>Монтаж на площадке</h3><p>Команда выполнила монтаж инженерных сетей и пусконаладочные работы.</p><ul><li>Общеобменная и технологическая вентиляция</li><li>Водоснабжение и электроснабжение</li><li>Комплектация инженерными материалами</li></ul></article>
      </div>
      <p class="case-source"><a class="text-link" href="${brand.original}keys" rel="external">Описание работ на действующем сайте</a></p>
    </section>
    ${airflow()}
    <section class="wrap field-section case-next"><div><h2>Планируете своё заведение?</h2><p>Подготовьте план помещения или готовый проект для первого разговора.</p></div><div class="actions"><a class="button" href="${restaurant}#your-object">Обсудить с инженером</a><a class="button button-outline" href="${restaurant}">Вентиляция для кафе</a></div></section>
  </article>`;
}
