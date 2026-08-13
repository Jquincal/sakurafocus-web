const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const header = document.querySelector('[data-header]');
const progress = document.querySelector('.scroll-progress span');
const menuButton = document.querySelector('[data-menu-button]');
const menu = document.querySelector('[data-menu]');

document.querySelector('[data-year]').textContent = new Date().getFullYear();

function updateScrollUI() {
  const scrollTop = window.scrollY;
  const max = document.documentElement.scrollHeight - window.innerHeight;
  progress.style.width = `${max > 0 ? (scrollTop / max) * 100 : 0}%`;
  header.classList.toggle('is-scrolled', scrollTop > 18);
}

updateScrollUI();
window.addEventListener('scroll', updateScrollUI, { passive: true });

menuButton.addEventListener('click', () => {
  const open = menuButton.getAttribute('aria-expanded') !== 'true';
  menuButton.setAttribute('aria-expanded', String(open));
  menu.classList.toggle('is-open', open);
  document.body.classList.toggle('menu-open', open);
});

menu.addEventListener('click', (event) => {
  if (!event.target.closest('a')) return;
  menuButton.setAttribute('aria-expanded', 'false');
  menu.classList.remove('is-open');
  document.body.classList.remove('menu-open');
});

const revealItems = document.querySelectorAll('.reveal');
if (reduceMotion || !('IntersectionObserver' in window)) {
  revealItems.forEach((item) => item.classList.add('is-visible'));
} else {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -7% 0px' });
  revealItems.forEach((item) => revealObserver.observe(item));
}

const petalField = document.querySelector('[data-petals]');
if (!reduceMotion && petalField) {
  const fragment = document.createDocumentFragment();
  for (let index = 0; index < 15; index += 1) {
    const petal = document.createElement('i');
    petal.className = 'petal';
    petal.style.left = `${4 + Math.random() * 92}%`;
    petal.style.top = `${-10 - Math.random() * 55}px`;
    petal.style.setProperty('--duration', `${7 + Math.random() * 7}s`);
    petal.style.setProperty('--delay', `${-Math.random() * 10}s`);
    petal.style.transform = `scale(${0.7 + Math.random() * 0.8})`;
    fragment.appendChild(petal);
  }
  petalField.appendChild(fragment);
}

const gallery = document.querySelector('[data-gallery]');
const galleryPrev = document.querySelector('[data-gallery-prev]');
const galleryNext = document.querySelector('[data-gallery-next]');

function moveGallery(direction) {
  const item = gallery.querySelector('.mockup-item');
  const step = item ? item.getBoundingClientRect().width + 34 : 350;
  gallery.scrollBy({ left: step * direction, behavior: reduceMotion ? 'auto' : 'smooth' });
}

galleryPrev.addEventListener('click', () => moveGallery(-1));
galleryNext.addEventListener('click', () => moveGallery(1));

let dragging = false;
let dragStart = 0;
let scrollStart = 0;

gallery.addEventListener('pointerdown', (event) => {
  dragging = true;
  dragStart = event.clientX;
  scrollStart = gallery.scrollLeft;
  gallery.classList.add('is-dragging');
  gallery.setPointerCapture(event.pointerId);
});

gallery.addEventListener('pointermove', (event) => {
  if (!dragging) return;
  gallery.scrollLeft = scrollStart - (event.clientX - dragStart);
});

function endDrag(event) {
  if (!dragging) return;
  dragging = false;
  gallery.classList.remove('is-dragging');
  if (gallery.hasPointerCapture(event.pointerId)) gallery.releasePointerCapture(event.pointerId);
}

gallery.addEventListener('pointerup', endDrag);
gallery.addEventListener('pointercancel', endDrag);

gallery.addEventListener('keydown', (event) => {
  if (event.key === 'ArrowRight') moveGallery(1);
  if (event.key === 'ArrowLeft') moveGallery(-1);
});
