// Small, dependency-free interactions for the portfolio.
const menuButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const themeButton = document.querySelector('.theme-toggle');
const backToTop = document.querySelector('.back-to-top');
const toast = document.querySelector('.toast');

// Show or hide the mobile navigation menu.
menuButton.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(isOpen));
  menuButton.setAttribute('aria-label', isOpen ? 'Close navigation' : 'Open navigation');
});

// Close the mobile menu after a section is selected.
navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuButton.setAttribute('aria-expanded', 'false');
  });
});

// Remember the visitor's theme choice on this device.
const savedTheme = localStorage.getItem('portfolio-theme');
if (savedTheme === 'light') document.body.classList.add('light-theme');
updateThemeButton();
themeButton.addEventListener('click', () => {
  document.body.classList.toggle('light-theme');
  localStorage.setItem('portfolio-theme', document.body.classList.contains('light-theme') ? 'light' : 'dark');
  updateThemeButton();
});

function updateThemeButton() {
  const lightMode = document.body.classList.contains('light-theme');
  themeButton.setAttribute('aria-label', lightMode ? 'Switch to dark theme' : 'Switch to light theme');
  themeButton.querySelector('.theme-icon').textContent = lightMode ? '☾' : '☼';
}

// Fade content into view as the visitor scrolls.
const revealObserver = new IntersectionObserver((entries, observer) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach((element) => revealObserver.observe(element));

// Highlight the navigation item for the section in view.
const sections = document.querySelectorAll('main section[id]');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.querySelectorAll('a').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-30% 0px -60% 0px' });
sections.forEach((section) => sectionObserver.observe(section));

// Back-to-top button appears after scrolling down.
window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > 500);
});
backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));

// Typing animation cycles through beginner-friendly roles.
const typingTarget = document.querySelector('.typing-text');
const phrases = ['BCA student', 'curious learner', 'future builder'];
let phraseIndex = 0;
let letterIndex = phrases[0].length;
let deleting = true;
function typeRole() {
  const phrase = phrases[phraseIndex];
  letterIndex += deleting ? -1 : 1;
  typingTarget.textContent = phrase.slice(0, letterIndex);
  let delay = deleting ? 55 : 95;
  if (letterIndex === 0) {
    deleting = false;
    phraseIndex = (phraseIndex + 1) % phrases.length;
    delay = 350;
  } else if (letterIndex === phrases[phraseIndex].length) {
    deleting = true;
    delay = 1350;
  }
  window.setTimeout(typeRole, delay);
}
window.setTimeout(typeRole, 1800);

// Keep demo placeholders clear instead of navigating to a broken link.
document.querySelectorAll('.demo-link').forEach((link) => {
  link.addEventListener('click', (event) => {
    event.preventDefault();
    showToast(`${link.dataset.demo} placeholder — add your live project URL here.`);
  });
});

// Certificate buttons explain where a real file or link should be added.
document.querySelectorAll('.cert-view').forEach((button) => {
  button.addEventListener('click', () => showToast(`${button.dataset.certificate}: add your certificate file in assets/certificates/ and link it here.`));
});

let toastTimer;
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove('show'), 3600);
}

// Validate the contact form, then prepare an email in the visitor's mail app.
const contactForm = document.querySelector('#contact-form');
contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  const values = Object.fromEntries(new FormData(contactForm).entries());
  const checks = {
    name: values.name.trim() ? '' : 'Please enter your name.',
    email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) ? '' : 'Enter a valid email address.',
    subject: values.subject.trim() ? '' : 'Please add a subject.',
    message: values.message.trim().length >= 10 ? '' : 'Please write at least 10 characters.'
  };
  Object.entries(checks).forEach(([field, error]) => {
    document.querySelector(`#${field}-error`).textContent = error;
    document.querySelector(`#${field}`).setAttribute('aria-invalid', String(Boolean(error)));
  });
  const firstError = Object.keys(checks).find((field) => checks[field]);
  if (firstError) {
    document.querySelector(`#${firstError}`).focus();
    document.querySelector('#form-status').textContent = 'Please check the highlighted fields.';
    return;
  }
  // Replace this address with the student's real email before publishing.
  const recipient = 'your.email@example.com';
  const body = `${values.message.trim()}\n\nFrom: ${values.name.trim()} (${values.email.trim()})`;
  const mailto = `mailto:${recipient}?subject=${encodeURIComponent(values.subject.trim())}&body=${encodeURIComponent(body)}`;
  document.querySelector('#form-status').textContent = 'Opening your email app. Replace the sample email address before publishing.';
  window.location.href = mailto;
});
