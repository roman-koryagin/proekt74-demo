const workOptions = {
  design: ['Проектирование', 'Для проектирования уточним ожидаемый комплект документов и стадию работ.'],
  installation: ['Монтаж', 'Если проект уже есть, подготовьте чертежи и спецификацию.'],
  both: ['Проектирование и монтаж', 'Укажите, когда планируете начать работы и какие сети уже есть на объекте.'],
};

for (const section of document.querySelectorAll('[data-service-selector]')) {
  const form = section.querySelector('form');
  const objects = [...section.querySelectorAll('[data-service-object]')];
  const next = section.querySelector('[data-request]');
  const hint = section.querySelector('[data-work-inputs]');

  function updateSelection() {
    const inputs = new FormData(form);
    const current = objects.find((object) => object.dataset.serviceObject === inputs.get('object'));
    const [stage, description] = workOptions[inputs.get('work')];
    for (const object of objects) object.hidden = object !== current;
    hint.textContent = description;
    next.dataset.sector = current.dataset.objectSector;
    next.dataset.requestNote = `Объект или задача — ${current.dataset.objectLabel}\nВид работ — ${stage}`;
  }

  form.addEventListener('change', updateSelection);
  form.addEventListener('submit', (event) => event.preventDefault());
  updateSelection();
}
