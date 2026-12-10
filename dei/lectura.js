'use strict';

const themeToggle = document.querySelector('.theme-toggle');
const frameTheme = new URLSearchParams(location.search).get('tema');

function setTheme(choice) {
  const theme = choice === 'light' ? 'light' : 'dark';
  document.documentElement.dataset.theme = theme;
  themeToggle?.setAttribute('aria-pressed', String(theme === 'light'));
}

let preferredTheme;
try { preferredTheme = localStorage.getItem('revision-tema'); } catch { /* Preferencia temporal en navegadores que restringen archivos locales. */ }
setTheme(frameTheme || preferredTheme);
if (themeToggle) {
  themeToggle.hidden = false;
  themeToggle.addEventListener('click', () => {
    const choice = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
    try { localStorage.setItem('revision-tema', choice); } catch { /* La selección sigue funcionando en esta página. */ }
    setTheme(choice);
  });
}

function openMemoryAnchor() {
  const memory = document.getElementById(location.hash.slice(1));
  if (memory?.classList.contains('memory-case')) memory.open = true;
}

const protocolViewer = document.querySelector('#protocol-viewer');
if (protocolViewer?.showModal) {
  const title = protocolViewer.querySelector('h4');
  const frame = protocolViewer.querySelector('iframe');
  const standalone = protocolViewer.querySelector('[data-protocol-standalone]');
  let opener;

  for (const link of document.querySelectorAll('[data-protocol-pdf]')) {
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = link;
      title.textContent = link.dataset.protocolPdf;
      frame.title = title.textContent;
      standalone.href = link.href;
      frame.src = link.href + '#view=FitH';
      protocolViewer.showModal();
    });
  }

  protocolViewer.addEventListener('close', () => {
    frame.removeAttribute('src');
    opener?.focus();
  });
}

window.addEventListener('hashchange', openMemoryAnchor);
openMemoryAnchor();

for (const player of document.querySelectorAll('[data-embed]')) {
  player.querySelector('button').addEventListener('click', () => {
    const frame = document.createElement('iframe');
    frame.src = player.dataset.embed;
    frame.title = player.dataset.label;
    frame.allow = 'fullscreen';
    frame.allowFullscreen = true;
    player.replaceChildren(frame);
  }, { once: true });
}

const printViewer = document.querySelector('#print-viewer');
if (printViewer?.showModal) {
  const previews = [...document.querySelectorAll('.print-preview')];
  const tabList = printViewer.querySelector('.print-tabs');
  const panel = printViewer.querySelector('#print-panel');
  const picture = panel.querySelector('img');
  const position = printViewer.querySelector('#print-position');
  const download = printViewer.querySelector('#print-download');
  const close = printViewer.querySelector('[data-print-close]');
  let current = 0;
  let opener;

  const items = previews.map(preview => {
    const image = preview.querySelector('img');
    const caption = preview.nextElementSibling;
    const id = caption.querySelector('strong').textContent;
    return {
      id,
      iteration: caption.querySelector('small').textContent,
      source: preview.href,
      name: caption.querySelector('a').download,
      description: image.alt
    };
  });

  const tabs = items.map((item, index) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.id = `pestana-impreso-${item.id.toLowerCase()}`;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    tab.textContent = item.id;
    tab.addEventListener('click', () => selectPrint(index));
    tabList.append(tab);
    return tab;
  });

  function selectPrint(index, focusTab = false) {
    current = (index + items.length) % items.length;
    const item = items[current];
    const tab = tabs[current];
    picture.src = item.source;
    picture.alt = item.description;
    position.textContent = `${item.id} · ${item.iteration} · ${current + 1} de ${items.length}`;
    download.href = item.source;
    download.download = item.name;
    panel.setAttribute('aria-labelledby', tab.id);
    for (const option of tabs) {
      option.tabIndex = option === tab ? 0 : -1;
      option.setAttribute('aria-selected', String(option === tab));
    }
    if (focusTab) tab.focus({ preventScroll: true });
    if (printViewer.open) tab.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }

  previews.forEach((preview, index) => {
    preview.setAttribute('aria-haspopup', 'dialog');
    preview.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = preview;
      printViewer.showModal();
      selectPrint(index, true);
    });
  });

  close.addEventListener('click', () => printViewer.close());
  printViewer.addEventListener('close', () => opener?.focus());
  for (const control of printViewer.querySelectorAll('[data-print-step]')) {
    control.addEventListener('click', () => selectPrint(current + Number(control.dataset.printStep)));
  }
  printViewer.addEventListener('keydown', event => {
    const directions = { ArrowLeft: current - 1, ArrowRight: current + 1, Home: 0, End: items.length - 1 };
    if (!Object.hasOwn(directions, event.key)) return;
    event.preventDefault();
    selectPrint(directions[event.key], tabList.contains(event.target));
  });

  if (items.length) selectPrint(0);
}

const slideTitles = {
  xalapa: [
    'Máquina Poética de Recuerdos Virtuales', 'Orígenes', 'Una cabina de recuerdos',
    'El dispositivo artístico percipiente', 'La captura como imagen operativa',
    'Imaginación perceptiva maquinal', 'Memoria técnica', 'Fotografía familiar y operatividad latente',
    'Cómo se decide un match', 'Virtualización del recuerdo', 'Imaginación generativa maquinal',
    'Pasado sintético contrafactual y hauntología', 'Recuerdo virtual y devolución',
    'Cómo cambia un recuerdo', 'Construcción asistida y agencia técnica delegada', 'Pregunta de cierre'
  ],
  tecnificacion: [
    'La tecnificación de lo invisible', 'Revelar lo imperceptible', 'Tensión imaginativa',
    'Percibir es imaginar', 'Espacio latente', 'Imaginación maquinal', 'El desplazamiento ontológico',
    'De la visión humana a la visualidad maquinal', 'La política del dataset',
    'Intervención crítica', 'Intervenir las condiciones de lo visible'
  ]
};

for (const slideViewer of document.querySelectorAll('dialog[data-slide-deck], dialog[data-gallery-source]')) {
  if (!slideViewer.showModal) continue;
  const deck = slideViewer.dataset.slideDeck;
  const gallery = document.getElementById(slideViewer.dataset.gallerySource);
  const launches = gallery ? [...gallery.querySelectorAll('figure > a')] :
    [...document.querySelectorAll(`.slide-launch[aria-controls="${slideViewer.id}"]`)];
  const picture = slideViewer.querySelector('.slide-stage img');
  const caption = slideViewer.querySelector('[data-slide-caption]');
  const picker = slideViewer.querySelector('select');
  const status = slideViewer.querySelector('[data-slide-status]');
  const close = slideViewer.querySelector('[data-slide-close]');
  const total = gallery ? launches.length : Number(slideViewer.dataset.slideCount);
  const items = gallery ? launches.map(link => ({
    title: link.closest('figure').querySelector('figcaption').textContent,
    src: link.href,
    alt: link.querySelector('img').alt,
  })) : Array.from({length: total}, (_, index) => ({
    title: slideTitles[deck]?.[index],
    src: `evidencias/${deck}/diapositiva-${String(index + 1).padStart(2, '0')}.webp`,
  }));
  const unit = gallery ? 'Imagen' : 'Diapositiva';
  let slide = 1;
  let opener;

  for (let number = 1; number <= total; number += 1) {
    const {title} = items[number - 1];
    const entry = document.createElement('option');
    entry.value = number;
    entry.textContent = title ? `${number} de ${total} · ${title}` : `${unit} ${number} de ${total}`;
    picker.append(entry);
  }

  function showSlide(number) {
    slide = ((number - 1 + total) % total) + 1;
    const {title, src, alt} = items[slide - 1];
    picture.src = src;
    picture.alt = alt || title || `${unit} ${slide}`;
    if (caption) caption.textContent = title;
    picker.value = String(slide);
    status.textContent = title ? `${unit} ${slide} de ${total}. ${title}` : `${unit} ${slide} de ${total}`;
  }

  launches.forEach((launch, index) => {
    launch.setAttribute('aria-haspopup', 'dialog');
    launch.setAttribute('aria-controls', slideViewer.id);
    launch.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      opener = launch;
      showSlide(gallery ? index + 1 : 1);
      slideViewer.showModal();
      close.focus();
    });
  });

  for (const control of slideViewer.querySelectorAll('[data-slide-step]')) {
    control.addEventListener('click', () => showSlide(slide + Number(control.dataset.slideStep)));
  }
  picker.addEventListener('change', () => showSlide(Number(picker.value)));
  close.addEventListener('click', () => slideViewer.close());
  slideViewer.addEventListener('close', () => opener?.focus());
  slideViewer.addEventListener('keydown', event => {
    if (event.target === picker) return;
    const destinations = { ArrowLeft: slide - 1, ArrowRight: slide + 1, Home: 1, End: total };
    if (!Object.hasOwn(destinations, event.key)) return;
    event.preventDefault();
    showSlide(destinations[event.key]);
  });
}
