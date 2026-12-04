export function priorityNavigation(services, h) {
  const featured = services.filter(({ key }) => key !== 'restaurant-ventilation');
  return `<section class="section wrap priority-overview" aria-labelledby="priority-title">
    <div class="section-head"><h2 id="priority-title">Проектирование и монтаж</h2><p>От отдельного помещения до инженерных систем всего здания.</p></div>
    <div class="priority-links">${featured.map((service) => `
      <a href="/services/${service.key}/"><strong>${h(service.short)}</strong><span>${h(service.summary)}</span></a>`).join('')}</div>
  </section>`;
}

export function priorityPage(service, { h, crumbs, request, photo, projectFor, faq, button, related, certificates }) {
  const list = (items) => `<ul>${items.map((item) => `<li>${h(item)}</li>`).join('')}</ul>`;
  const [first] = service.objects;
  const primaryCase = projectFor(service.projects[0]);
  const casePhoto = photo(primaryCase.image, primaryCase.imageAlt, { eager: true, sizes: '(max-width:740px) 100vw, 45vw' });
  const restaurantLink = service.key === 'ventilation' ? '<a class="text-link" href="/services/restaurant-ventilation/">Отдельная страница для кафе и ресторанов</a>' : '';
  const calculator = ['ventilation', 'restaurant-ventilation'].includes(service.key) ? `<section class="wrap service-tool">
    <div><h2>Проверьте сечение воздуховода</h2><p>Если расход воздуха уже известен, сравните скорость для круглых и прямоугольных каналов.</p></div>
    ${button('Открыть калькулятор', '/calculator/')}
  </section>` : '';
  return `<section class="service-cover">
    <div class="wrap">${crumbs([['Услуги','/services/'],[service.short]])}
      <div class="service-cover-grid">
        <div class="service-lead"><p class="eyebrow">Проект 74 · Челябинск</p><h1>${h(service.title)}</h1><p>${h(service.intro)}</p>
          <div class="actions">${request('Запросить расчёт', { service: service.key })}${button('Смотреть состав работ','#scope','button-outline')}</div>
        </div>
        <figure class="service-cover-photo">${casePhoto}<figcaption><a href="/projects/${primaryCase.key}/">${h(primaryCase.title)}</a><span>${h(primaryCase.location)}</span></figcaption></figure>
      </div>
    </div>
  </section>
  <nav class="service-jumps" aria-label="Разделы услуги"><div class="wrap"><a href="#your-object">Мой объект</a><a href="#design">Проектирование</a><a href="#installation">Монтаж</a><a href="#work-examples">Примеры работ</a><a href="#estimate">Что влияет на цену</a></div></nav>
  <section class="section wrap service-section" id="your-object">
    <div class="section-head"><h2>Что подготовить по вашему объекту</h2>${restaurantLink}</div>
    <div class="service-selector" data-service-selector>
      <form class="service-options">
        <fieldset><legend>Объект или задача</legend><div class="service-options-list">${service.objects.map(([id,label], index) => `<label><input type="radio" name="object" value="${id}" ${index === 0 ? 'checked' : ''}><span>${h(label)}</span></label>`).join('')}</div></fieldset>
        <fieldset><legend>Какие работы нужны</legend><div class="service-options-list is-compact">
          <label><input type="radio" name="work" value="design" checked><span>Проектирование</span></label><label><input type="radio" name="work" value="installation"><span>Монтаж</span></label><label><input type="radio" name="work" value="both"><span>Проект и монтаж</span></label>
        </div></fieldset>
      </form>
      <div class="service-selection" aria-live="polite">
        ${service.objects.map(([id,label,sector,title,copy,inputs], index) => `<article data-service-object="${id}" data-object-label="${h(label)}" data-object-sector="${sector}" ${index ? 'hidden' : ''}>
          <h3>${h(title)}</h3><p>${h(copy)}</p><p><strong>Для первого расчёта</strong><span data-object-inputs>${h(inputs)}.</span></p>
        </article>`).join('')}
        <p data-work-inputs>Для проектирования уточним ожидаемый комплект документов и стадию работ.</p>
        ${request('Обсудить этот объект',{service:service.key,sector:first[2]})}
      </div>
    </div>
  </section>
  <section class="section section-mist service-section" id="scope"><div class="wrap">
    <div class="section-head"><h2>Что входит в работы</h2><p>Можно обратиться на любом этапе. Состав работ согласуем по объекту и исходным данным.</p></div>
    <div class="service-scope"><article id="design"><h3>Проектирование</h3>${list(service.design)}</article><article id="installation"><h3>Монтаж</h3>${list(service.installation)}</article></div>
  </div></section>
  <section class="section wrap service-section" id="work-examples">
    <div class="section-head"><h2>Выполненные работы</h2><a class="text-link" href="/projects/">Все проекты</a></div>
    <div class="service-proofs">${service.projects.map((key) => {
      const p = projectFor(key);
      return `<article><a class="service-proof-photo" href="/projects/${p.key}/" tabindex="-1" aria-hidden="true">${photo(p.image, '', {sizes: '(max-width:740px) 100vw, 48vw'})}${p.publishedPhoto ? '' : '<span class="image-note">Иллюстрация</span>'}</a><div class="service-proof-body">
        <p class="eyebrow">${h(p.location || p.type)}</p><h3><a href="/projects/${p.key}/">${h(p.title)}</a></h3><p>${h(p.intro)}</p>${list(p.works.slice(0,3))}<a class="text-link" href="/projects/${p.key}/">Посмотреть проект</a></div></article>`;
    }).join('')}</div>
  </section>
  <section class="section wrap service-section" id="estimate"><div class="estimate-panel">
    <div><h2>Что влияет на стоимость</h2><p>Для предварительной оценки достаточно плана и описания задачи. По ним инженер уточнит, какой состав работ нужно посчитать.</p>${request('Получить предварительную оценку',{service:service.key})}</div>
    ${list(service.factors)}
  </div></section>
  ${calculator}${certificates}${faq(service.faq)}
  <section class="section wrap service-section service-related"><div class="section-head"><h2>Смежные услуги</h2></div><div class="priority-links">${related.map(item=>`<a href="/services/${item.key}/"><strong>${h(item.short)}</strong><span>${h(item.summary)}</span></a>`).join('')}</div></section>`;
}
