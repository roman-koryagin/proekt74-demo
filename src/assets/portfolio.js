for (const gallery of document.querySelectorAll('[data-photo-gallery]')) {
  const pictures = [...gallery.querySelectorAll('[data-gallery-image]')];
  const dialog = gallery.querySelector('[data-gallery-dialog]');
  if (typeof dialog.showModal !== 'function') continue;

  const preview = dialog.querySelector('[data-gallery-preview]');
  const heading = dialog.querySelector('h2');
  const location = dialog.querySelector('[data-gallery-location]');
  const position = dialog.querySelector('[data-gallery-position]');
  let current = 0;
  let opener;

  function show(index) {
    current = (index + pictures.length) % pictures.length;
    const picture = pictures[current];
    preview.src = picture.href;
    preview.alt = picture.querySelector('img').alt;
    heading.textContent = picture.dataset.caption;
    location.textContent = picture.dataset.location;
    position.textContent = `${current + 1} / ${pictures.length}`;
  }

  pictures.forEach((picture, index) => {
    picture.addEventListener('click', (event) => {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = picture;
      show(index);
      dialog.showModal();
    });
  });
  dialog.querySelector('[data-close-gallery]').onclick = () => dialog.close();
  dialog.querySelector('[data-gallery-previous]').onclick = () => show(current - 1);
  dialog.querySelector('[data-gallery-next]').onclick = () => show(current + 1);
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      show(current + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  dialog.addEventListener('close', () => opener?.focus({ preventScroll: true }));
}
