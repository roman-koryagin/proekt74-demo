const stageMessages = {
  premises: 'Выбираю помещение. Хочу понять, что нужно проверить по вентиляции.',
  installation: 'Есть проект. Нужна оценка монтажа вентиляции.',
  renewal: 'Обновляю вентиляцию в действующем заведении.',
};

for (const inquiry of document.querySelectorAll('[data-field-inquiry]')) {
  const chat = inquiry.querySelector('[data-field-chat]');
  const fields = Object.fromEntries(['business','city','area'].map(name => [name, inquiry.querySelector(`[name="${name}"]`)]));
  const destination = new URL(chat.href);
  function updateInquiry() {
    const stage = inquiry.querySelector('[name="stage"]:checked').value;
    for (const detail of inquiry.querySelectorAll('[data-stage-detail]')) {
      detail.hidden = detail.dataset.stageDetail !== stage;
    }
    const parts = ['Здравствуйте! Хочу обсудить вентиляцию для заведения.', stageMessages[stage]];
    for (const [name, label] of [['business','Формат'],['city','Город'],['area','Площадь']]) {
      const value = fields[name].value.trim();
      if (value) parts.push(`${label} — ${value}${name === 'area' ? ' м²' : ''}`);
    }
    destination.searchParams.set('text', parts.join('\n'));
    chat.href = destination.href;
  }
  inquiry.addEventListener('change', updateInquiry);
  inquiry.addEventListener('input', updateInquiry);
  updateInquiry();
}

for (const airflow of document.querySelectorAll('[data-airflow]')) {
  const buttons = [...airflow.querySelectorAll('[data-air-system]')];
  const panels = [...airflow.querySelectorAll('[data-air-copy]')];
  for (const button of buttons) {
    button.addEventListener('click', () => {
      const key = button.dataset.airSystem;
      airflow.dataset.active = key;
      for (const option of buttons) option.setAttribute('aria-pressed', String(option === button));
      for (const panel of panels) panel.hidden = panel.dataset.airCopy !== key;
    });
  }
}
