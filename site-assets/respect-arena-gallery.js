/* Respect Arena gallery: maps the 20 uploaded WebP filenames to the gallery. */
(() => {
  const files = [
    '0z6z55r.webp', '178w8xp.webp', '1bmfb6f.webp', '57qx117.webp',
    '67rk47r.webp', '8272mmp.webp', '99z7n08.webp', '9qh7sq8.webp',
    'b13xfdz.webp', 'h114nd9.webp', 'j1572d2.webp', 'jt7jw5z.webp',
    'm684117.webp', 'npvrf3f.webp', 'qb34h59.webp', 'rsb16kj.webp',
    'sm6zmjn.webp', 'tt2378h.webp', 'wp6t03r.webp', 'x0091kp.webp'
  ];

  const gallery = document.querySelector('.product-gallery[data-pack="Respect-Arena"]');
  const dialog = document.querySelector('#previewDialog');
  if (!gallery || !dialog) return;

  const base = 'assets/previews/Respect-Arena/';
  const cover = gallery.querySelector('.gallery-cover');
  const coverImage = cover && cover.querySelector('img');
  const thumbs = [...gallery.querySelectorAll('[data-image]')];
  const previewImage = dialog.querySelector('#previewImage');
  const previewTitle = dialog.querySelector('#previewTitle');
  const previewCounter = dialog.querySelector('#previewCounter');
  const previous = dialog.querySelector('#previewPrevious');
  const next = dialog.querySelector('#previewNext');
  const close = dialog.querySelector('#previewClose');
  let index = 0;

  function setImage(i) {
    index = (i + files.length) % files.length;
    const src = base + files[index];
    if (coverImage) coverImage.src = src;
    if (previewImage) previewImage.src = src;
    thumbs.forEach((button, i) => {
      const img = button.querySelector('img');
      if (img) img.src = base + files[i];
      button.setAttribute('aria-pressed', String(i === index));
    });
    if (previewTitle) previewTitle.textContent = 'RESPECT ARENA';
    if (previewCounter) previewCounter.textContent = `${index + 1} / ${files.length}`;
  }

  setImage(0);
  thumbs.forEach((button) => {
    button.onclick = () => setImage(Number(button.dataset.image));
  });
  if (cover) cover.onclick = () => {
    setImage(index);
    if (typeof dialog.showModal === 'function') dialog.showModal();
  };
  if (previous) previous.onclick = () => setImage(index - 1);
  if (next) next.onclick = () => setImage(index + 1);
  if (close) close.onclick = () => dialog.close();
  dialog.addEventListener('keydown', (event) => {
    if (!dialog.open) return;
    if (event.key === 'ArrowLeft') { event.preventDefault(); setImage(index - 1); }
    if (event.key === 'ArrowRight') { event.preventDefault(); setImage(index + 1); }
  });
})();
