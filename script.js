/**
 * Richmond's Air — script.js
 * Handles: Navbar scroll, hamburger, scroll reveal, counter animation,
 *          urgency buttons, form submission, active nav
 */

'use strict';

/* ── ELEMENTS ── */
const navbar     = document.getElementById('navbar');
const hamburger  = document.getElementById('hamburger');
const mobileMenu = document.getElementById('mobile-menu');
const navLinks   = document.querySelectorAll('.nav-link');
const revealEls  = document.querySelectorAll('.reveal');
const sections   = document.querySelectorAll('section[id]');
const contactForm = document.getElementById('contact-form');
const formSuccess = document.getElementById('form-success-ra');

/* ── NAVBAR SCROLL ── */
let lastScroll = 0;
function onScroll() {
  const current = window.scrollY;
  navbar.classList.toggle('scrolled', current > 80);
  lastScroll = current;
}
window.addEventListener('scroll', onScroll, { passive: true });
onScroll();

/* ── HAMBURGER ── */
hamburger.addEventListener('click', () => {
  const open = mobileMenu.classList.toggle('open');
  hamburger.setAttribute('aria-expanded', open);
  mobileMenu.setAttribute('aria-hidden', !open);
  const [s1, s2, s3] = hamburger.querySelectorAll('span');
  if (open) {
    s1.style.transform = 'rotate(45deg) translate(5px, 5px)';
    s2.style.opacity = '0';
    s3.style.transform = 'rotate(-45deg) translate(5px, -5px)';
  } else {
    [s1, s2, s3].forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  }
});
mobileMenu.querySelectorAll('a').forEach(a => {
  a.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    hamburger.setAttribute('aria-expanded', 'false');
    mobileMenu.setAttribute('aria-hidden', 'true');
    hamburger.querySelectorAll('span').forEach(s => { s.style.transform = ''; s.style.opacity = ''; });
  });
});

/* ── SCROLL REVEAL ── */
const revObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('visible');
      revObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.1, rootMargin: '0px 0px -32px 0px' });

revealEls.forEach(el => revObserver.observe(el));

/* ── ACTIVE NAV ── */
const sectionObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      const id = e.target.id;
      navLinks.forEach(l => {
        l.classList.toggle('active', l.getAttribute('href') === `#${id}`);
      });
    }
  });
}, { threshold: 0.35 });
sections.forEach(s => sectionObs.observe(s));

/* ── SMOOTH SCROLL ── */
document.querySelectorAll('a[href^="#"]').forEach(a => {
  a.addEventListener('click', e => {
    const target = document.querySelector(a.getAttribute('href'));
    if (target) {
      e.preventDefault();
      const offset = navbar.offsetHeight + 16;
      const top = target.getBoundingClientRect().top + window.scrollY - offset;
      window.scrollTo({ top, behavior: 'smooth' });
    }
  });
});

/* ── COUNTER ANIMATION ── */
function animateCounter(el) {
  const target = parseInt(el.dataset.target, 10);
  const duration = 1800;
  const step = 16;
  const increment = (target / duration) * step;
  let current = 0;

  const timer = setInterval(() => {
    current = Math.min(current + increment, target);
    el.textContent = Math.round(current);
    if (current >= target) clearInterval(timer);
  }, step);
}

const counterObs = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) {
      animateCounter(e.target);
      counterObs.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('.counter').forEach(el => counterObs.observe(el));

/* ── URGENCY BUTTONS ── */
const urgBtns = document.querySelectorAll('.urg-btn');
const urgInput = document.getElementById('r-urgency');

urgBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    urgBtns.forEach(b => b.classList.remove('urg-active'));
    btn.classList.add('urg-active');
    if (urgInput) urgInput.value = btn.dataset.val;
  });
  btn.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      btn.click();
    }
  });
});

/* ── PHONE FORMAT ── */
const phoneInput = document.getElementById('r-phone');
if (phoneInput) {
  phoneInput.addEventListener('input', e => {
    let v = e.target.value.replace(/\D/g, '');
    if (v.length >= 6) v = `(${v.slice(0,3)}) ${v.slice(3,6)}-${v.slice(6,10)}`;
    else if (v.length >= 3) v = `(${v.slice(0,3)}) ${v.slice(3)}`;
    e.target.value = v;
  });
}

/* ── FORM SUBMISSION ── */
if (contactForm) {
  contactForm.addEventListener('submit', async e => {
    e.preventDefault();

    const fname = contactForm.querySelector('#r-fname')?.value.trim();
    const phone = contactForm.querySelector('#r-phone')?.value.trim();
    const service = contactForm.querySelector('#r-service')?.value;

    if (!fname || !phone || !service) {
      showError(contactForm, 'Please fill in all required fields.');
      return;
    }
    if (phone.replace(/\D/g, '').length < 10) {
      showError(contactForm, 'Please enter a valid 10-digit phone number.');
      return;
    }

    const btn = contactForm.querySelector('[type="submit"]');
    btn.textContent = 'Sending request…';
    btn.disabled = true;
    btn.style.opacity = '0.7';

    /* Replace this with your actual backend endpoint */
    await new Promise(res => setTimeout(res, 1400));

    contactForm.reset();
    if (formSuccess) {
      formSuccess.removeAttribute('hidden');
      formSuccess.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      setTimeout(() => formSuccess.setAttribute('hidden', ''), 9000);
    }

    btn.textContent = 'Request Service →';
    btn.disabled = false;
    btn.style.opacity = '';

    /* Reset urgency */
    urgBtns.forEach(b => b.classList.remove('urg-active'));
    const asapBtn = contactForm.querySelector('[data-val="asap"]');
    if (asapBtn) asapBtn.classList.add('urg-active');
    if (urgInput) urgInput.value = 'asap';
  });
}

function showError(form, msg) {
  const old = form.querySelector('.form-error-msg');
  if (old) old.remove();
  const p = document.createElement('p');
  p.className = 'form-error-msg';
  p.setAttribute('role', 'alert');
  p.style.cssText = 'color:#ff6060;font-size:13px;text-align:center;margin-top:8px;';
  p.textContent = msg;
  form.appendChild(p);
  setTimeout(() => p.remove(), 4000);
}

/* ── LAZY LOAD (future images) ── */
if ('IntersectionObserver' in window) {
  const imgObs = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && e.target.dataset.src) {
        e.target.src = e.target.dataset.src;
        imgObs.unobserve(e.target);
      }
    });
  });
  document.querySelectorAll('img[data-src]').forEach(img => imgObs.observe(img));
}
