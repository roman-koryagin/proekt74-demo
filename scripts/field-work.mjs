const steps = [
  {
    label: "Проектирование", title: "Сначала согласуем трассы",
    copy: "Планировка, оборудование и условия площадки определяют, где пройдут сети. Чертежи и спецификация помогают оценить объём монтажа.",
    key: "plov-iz-love",
    work: "Проект вентиляции, водоснабжения и водоотведения для ресторана в ТРЦ.",
  },
  {
    label: "Монтаж", title: "Собираем системы на объекте",
    copy: "Монтируем сети по проекту и увязываем их с работами других подрядчиков. Состав монтажа определяем до выхода на площадку.",
    key: "spirit-fitness",
    work: "Монтаж водоснабжения, водоотведения и теплогенераторной установки.",
  },
  {
    label: "Пусконаладка", title: "Проверяем работу систем",
    copy: "После монтажа проводим согласованные проверки и наладку. Объём испытаний и комплект документов зависят от проекта и договора.",
    key: "iampho",
    work: "Монтаж систем в сочинском ТРЦ «МореМолл» и пусконаладочные работы. На фото — ресторан сети из портфолио.",
  },
];

export function fieldTimeline({ photo, h, projectFor }) {
  return `<section class="field-timeline" id="engineering-model" data-job-timeline>
    <div class="wrap">
      <header class="timeline-heading"><h2>Как идёт работа</h2><p>Три этапа на примерах разных объектов из портфолио компании.</p></header>
      <div class="timeline-controls" role="group" aria-label="Этапы работы">
        ${steps.map((step, index) => `<button type="button" aria-pressed="${index === 0}" aria-controls="job-stage-${index}"><span aria-hidden="true">0${index + 1}</span>${step.label}</button>`).join("")}
      </div>
      <div class="timeline-panels">
        ${steps.map((step, index) => {
          const project = projectFor(step.key);
          return `<article id="job-stage-${index}" class="timeline-panel">
            <figure>${photo(project.image, project.imageAlt, { sizes: "(max-width:760px) 100vw, 58vw" })}<figcaption>${h(project.title)}${project.location ? " · " + h(project.location) : ""}</figcaption></figure>
            <div class="timeline-copy"><p class="timeline-kicker">${step.label}</p><h3>${step.title}</h3><p>${step.copy}</p>
              <div class="timeline-proof"><p>${step.work}</p><a class="text-link" href="/projects/${step.key}/">Смотреть кейс<span class="sr-only"> — ${h(project.title)}</span></a></div>
            </div>
          </article>`;
        }).join("")}
      </div>
      <p class="sr-only" data-job-stage-status aria-live="polite"></p>
    </div>
  </section>`;
}

export function designerIntake({ brand, request }) {
  return `<section class="design-intake" id="submit-plan">
    <div class="wrap design-intake-grid">
      <div><h2>Проверим план до утверждения потолка</h2><p>Выберите, на каком этапе объект, и отметьте материалы, которые уже есть. Инженер сразу увидит, что нужно проверить.</p></div>
      <div class="design-form" data-design-intake>
        <label>Стадия<select data-design-stage>
          <option value="Планировка и концепция">Планировка и концепция</option>
          <option value="План потолка уже есть, идёт согласование">Согласуем потолок и свет</option>
          <option value="Дизайн утверждён, нужен разбор перед монтажом">Дизайн уже утверждён</option>
        </select></label>
        <fieldset><legend>Что есть на руках</legend>
          <label><input type="checkbox" value="План помещения">План помещения</label>
          <label><input type="checkbox" value="План потолка и освещения">План потолка и освещения</label>
          <label><input type="checkbox" value="Разрезы или отметки высот">Разрезы или отметки высот</label>
        </fieldset>
        <div class="actions">${request("Подготовить обращение по плану", {type:"interior",service:"ventilation",note:"Стадия — планировка и концепция."})}<a class="text-link" href="tel:${brand.tel}">Позвонить</a></div>
        <p>План можно приложить при отправке сообщения в WhatsApp или по почте.</p>
      </div>
    </div>
  </section>`;
}
