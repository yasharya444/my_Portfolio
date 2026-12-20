// Vertical-scroll portfolio: native scrolling, section-aware navigation and reveal animations.
const year = document.getElementById('year');
if (year) year.textContent = new Date().getFullYear();

const panels = [...document.querySelectorAll('.page-panel')];
const navLinks = [...document.querySelectorAll('[data-page-link]')];
const prevButton = document.getElementById('prevPage');
const nextButton = document.getElementById('nextPage');
const pageCount = document.getElementById('pageCount');
const progressFill = document.getElementById('pageProgressFill');
const menuToggle = document.getElementById('menuToggle');
const navMenu = document.getElementById('navMenu');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
let activeIndex = 0;

function closeMenu() {
  navMenu?.classList.remove('open');
  menuToggle?.setAttribute('aria-expanded', 'false');
}
function goTo(index, updateHash = true) {
  const target = Math.max(0, Math.min(panels.length - 1, index));
  const panel = panels[target];
  if (!panel) return;
  panel.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
  if (updateHash && location.hash !== `#${panel.id}`) history.pushState({ page: panel.id }, '', `#${panel.id}`);
  closeMenu();
}
function updateNavigation(index) {
  activeIndex = index;
  const panel = panels[index];
  navLinks.forEach(link => {
    const active = link.dataset.pageLink === panel.id;
    link.classList.toggle('active', active);
    if (active) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  });
  if (pageCount) pageCount.textContent = `${String(index + 1).padStart(2, '0')} / ${String(panels.length).padStart(2, '0')}`;
  if (progressFill) progressFill.style.width = `${((index + 1) / panels.length) * 100}%`;
  if (prevButton) prevButton.disabled = index === 0;
  if (nextButton) nextButton.disabled = index === panels.length - 1;
}

navLinks.forEach(link => link.addEventListener('click', event => {
  const index = panels.findIndex(panel => panel.id === link.dataset.pageLink);
  if (index < 0) return;
  event.preventDefault();
  goTo(index);
}));
prevButton?.addEventListener('click', () => goTo(activeIndex - 1));
nextButton?.addEventListener('click', () => goTo(activeIndex + 1));
menuToggle?.addEventListener('click', () => {
  const open = navMenu?.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(Boolean(open)));
});
window.addEventListener('popstate', () => {
  const index = panels.findIndex(panel => panel.id === location.hash.slice(1));
  if (index >= 0) goTo(index, false);
});

// Keep the navigation state synced to whichever section occupies the viewport.
const sectionObserver = new IntersectionObserver(entries => {
  const visible = entries.filter(entry => entry.isIntersecting)
    .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
  if (visible) updateNavigation(panels.indexOf(visible.target));
}, { rootMargin: '-18% 0px -48% 0px', threshold: [0, .1, .25, .5, .75] });
panels.forEach(panel => sectionObserver.observe(panel));

// Reveal section content as it enters view. Elements animate once, avoiding distracting repetition.
const revealSelector = '.section-index, .section-title, .section-heading-row, .about-copy, .explore-card, .skill-row, .project-card, .timeline-item, .hobby-card, .contact-wrap';
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (!entry.isIntersecting) return;
    entry.target.classList.add('in-view');
    revealObserver.unobserve(entry.target);
  });
}, { threshold: .12, rootMargin: '0px 0px -35px 0px' });
document.querySelectorAll(revealSelector).forEach(element => revealObserver.observe(element));

// Initial deep-link support.
const initialIndex = panels.findIndex(panel => panel.id === location.hash.slice(1));
if (initialIndex > 0) requestAnimationFrame(() => goTo(initialIndex, false));
else updateNavigation(0);

// Cursor glow and restrained parallax on pointer devices.
const cursorGlow = document.querySelector('.cursor-glow');
if (cursorGlow && !reduceMotion && matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', event => {
    cursorGlow.style.left = `${event.clientX}px`;
    cursorGlow.style.top = `${event.clientY}px`;
    cursorGlow.style.opacity = '1';
    const x = (event.clientX / innerWidth - .5) * 2;
    const y = (event.clientY / innerHeight - .5) * 2;
    document.documentElement.style.setProperty('--pointer-x', `${x * 9}px`);
    document.documentElement.style.setProperty('--pointer-y', `${y * 7}px`);
  }, { passive: true });
  document.querySelectorAll('.project-card').forEach(card => card.addEventListener('pointermove', event => {
    const rect = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${event.clientX - rect.left}px`);
    card.style.setProperty('--my', `${event.clientY - rect.top}px`);
  }));
}

// Small ambient gold particles remain decorative and never intercept scrolling.
const sparkleLayer = document.querySelector('.gold-sparkles');
if (sparkleLayer && !reduceMotion) {
  [[8,18],[17,74],[27,11],[38,88],[49,16],[61,78],[72,10],[84,69],[93,25],[12,48],[31,59],[55,42],[76,51],[90,87],[4,91],[67,29],[43,34],[22,91]].forEach(([x,y], i) => {
    const dot = document.createElement('i');
    dot.style.left = `${x}%`; dot.style.top = `${y}%`;
    dot.style.setProperty('--delay', `${(i % 7) * -0.73}s`);
    dot.style.setProperty('--duration', `${3.6 + (i % 5) * .7}s`);
    sparkleLayer.appendChild(dot);
  });
}
