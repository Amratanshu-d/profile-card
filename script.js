const root = document.documentElement;
const toggle = document.querySelector('.theme-toggle');
const themeLabel = document.querySelector('.theme-label');
const themeIcon = document.querySelector('.sun-icon');
const themeColor = document.querySelector('meta[name="theme-color"]');
const preferredTheme = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(theme) {
  const dark = theme === 'dark';
  root.dataset.theme = theme;
  toggle.setAttribute('aria-pressed', String(dark));
  toggle.setAttribute('aria-label', `Switch to ${dark ? 'light' : 'dark'} mode`);
  themeLabel.textContent = dark ? 'Dark' : 'Light';
  themeIcon.textContent = dark ? '☾' : '☼';
  themeColor.content = dark ? '#17131d' : '#f8f6f3';
}

applyTheme(root.dataset.theme);
toggle.addEventListener('click', () => {
  const theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  applyTheme(theme);
  try { localStorage.setItem('profile-theme', theme); } catch {}
});
preferredTheme.addEventListener('change', (event) => {
  let savedTheme;
  try { savedTheme = localStorage.getItem('profile-theme'); } catch {}
  if (!savedTheme) applyTheme(event.matches ? 'dark' : 'light');
});

const revealElements = document.querySelectorAll('.reveal');
if ('IntersectionObserver' in window) {
  root.classList.add('reveal-enabled');
  const revealObserver = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      if (entry.intersectionRatio >= 0.13) entry.target.classList.add('visible');
      else if (!entry.isIntersecting) entry.target.classList.remove('visible');
    }
  }, { threshold: [0, 0.13] });
  revealElements.forEach((element) => revealObserver.observe(element));
}

const progress = document.querySelector('.scroll-progress');
const navLinks = document.querySelectorAll('.nav-link');
const sections = [...document.querySelectorAll('main > section')];
let ticking = false;
let previousSection = '';

const motion = matchMedia('(prefers-reduced-motion: no-preference)');
const projects = document.querySelector('.project-scroll');
const panel = projects.querySelector('.project-window');
const track = panel.querySelector('.principles-grid');
let travel = 0;
let pinTop = 0;
let lastOffset = -1;

function measureProjects() {
  travel = 0;
  lastOffset = -1;
  projects.classList.toggle('pinned', motion.matches);
  if (!motion.matches) return;

  const header = document.querySelector('.site-header').offsetHeight;
  const space = document.documentElement.clientHeight - header - panel.offsetHeight;
  if (space < 32) {
    projects.classList.remove('pinned');
    return;
  }
  pinTop = header + Math.round(space / 2);
  const gutter = parseFloat(getComputedStyle(track).paddingRight);
  travel = track.lastElementChild.offsetLeft + track.lastElementChild.offsetWidth + gutter - panel.clientWidth;
  projects.style.setProperty('--pin-top', pinTop + 'px');
  projects.style.setProperty('--travel-height', (panel.offsetHeight + travel) + 'px');
  requestScrollUpdate();
}

function moveProjects() {
  if (!travel) return;
  const offset = Math.max(0, Math.min(travel, pinTop - projects.getBoundingClientRect().top));
  if (offset === lastOffset) return;
  lastOffset = offset;
  const fraction = offset / travel;
  track.style.setProperty('--shift', -offset + 'px');
  panel.style.setProperty('--blend', fraction);
}

function updateScroll() {
  const scrollable = root.scrollHeight - window.innerHeight;
  const scrollPosition = window.scrollY;
  moveProjects();
  progress.style.transform = `scaleX(${scrollable > 0 ? Math.min(1, Math.max(0, scrollPosition / scrollable)) : 0})`;
  const marker = window.innerHeight * 0.35;
  let activeSection = sections[0].id;
  for (const section of sections) {
    if (section.getBoundingClientRect().top <= marker) activeSection = section.id;
  }
  if (scrollable > 0 && scrollPosition >= scrollable - 2) activeSection = sections.at(-1).id;
  if (activeSection !== previousSection) {
    navLinks.forEach((link) => {
      const active = link.hash === `#${activeSection}`;
      link.classList.toggle('active', active);
      if (active) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
    previousSection = activeSection;
  }
  ticking = false;
}

function requestScrollUpdate() {
  if (!ticking) {
    ticking = true;
    requestAnimationFrame(updateScroll);
  }
}
window.addEventListener('scroll', requestScrollUpdate, { passive: true });
let layoutWidth = innerWidth;
window.addEventListener('resize', () => {
  // Keep the pinned track steady while mobile browser controls slide away.
  if (innerWidth !== layoutWidth || !matchMedia('(pointer: coarse)').matches) {
    layoutWidth = innerWidth;
    measureProjects();
  }
  requestScrollUpdate();
});
motion.addEventListener('change', measureProjects);
measureProjects();
requestScrollUpdate();

const toast = document.querySelector('.toast');
let toastTimeout;
function notify(message) {
  clearTimeout(toastTimeout);
  toast.hidden = false;
  toast.textContent = message;
  toastTimeout = setTimeout(() => { toast.hidden = true; }, 4000);
}

async function shareProfile() {
  const url = new URL(window.location.href);
  url.hash = '';
  const local = url.protocol === 'file:' || ['localhost', '127.0.0.1', '[::1]'].includes(url.hostname);
  const link = local ? 'https://github.com/Amratanshu-d/' : url.href;
  const shareData = { title: document.title, text: 'Amratanshu Dwivedi — Software Engineer', url: link };
  if (navigator.share) {
    try {
      await navigator.share(shareData);
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(link);
    notify(local ? 'GitHub profile link copied.' : 'Profile link copied.');
  } catch {
    window.prompt('Copy the profile link:', link);
  }
}
document.querySelectorAll('.share-button').forEach((button) => button.addEventListener('click', shareProfile));
document.querySelector('#year').textContent = new Date().getFullYear();
