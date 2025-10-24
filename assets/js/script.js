/* Global UI behavior, accessibility helpers, and form validation */

// Set active nav link based on current path
(function setActiveNav() {
  const path = location.pathname.split('/').pop() || 'index.html';
  document.querySelectorAll('.navbar .nav-link').forEach(a => {
    const href = a.getAttribute('href');
    if (href === path) a.classList.add('active');
  });
})();

// Year in footer
document.getElementById('year')?.append(new Date().getFullYear());

// Back-to-top button
(function backToTop() {
  const btn = document.getElementById('backToTop');
  if (!btn) return;
  const onScroll = () => {
    btn.style.display = window.scrollY > 400 ? 'inline-flex' : 'none';
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
  onScroll();
})();

// Bootstrap tooltips
(function enableTooltips() {
  const t = document.querySelectorAll('[data-bs-toggle="tooltip"]');
  [...t].forEach(el => new bootstrap.Tooltip(el));
})();

// Theme toggle with localStorage
(function themeToggle() {
  const key = 'ec-theme';
  const root = document.documentElement;
  const saved = localStorage.getItem(key);
  if (saved) root.setAttribute('data-theme', saved);

  const btn = document.getElementById('themeToggle');
  if (!btn) return;
  btn.addEventListener('click', () => {
    const isDark = root.getAttribute('data-theme') === 'dark';
    const next = isDark ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    localStorage.setItem(key, next);
    btn.setAttribute('aria-pressed', String(!isDark));
  });
})();

/* ---------- Programs filter (About & Programs) ---------- */
(function programFilter(){
  const grid = document.getElementById('programGrid');
  if (!grid) return;
  const buttons = document.querySelectorAll('[data-filter]');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.getAttribute('data-filter');
      grid.querySelectorAll('.program-card').forEach(card => {
        const match = f === 'all' || card.dataset.dept === f;
        card.classList.toggle('d-none', !match);
      });
    });
  });
})();

/* ---------- News filter (Student Life) ---------- */
(function newsFilter(){
  const grid = document.getElementById('newsGrid');
  if (!grid) return;
  const buttons = document.querySelectorAll('[data-news]');
  buttons.forEach(btn => {
    btn.addEventListener('click', () => {
      buttons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      const f = btn.getAttribute('data-news');
      grid.querySelectorAll('.news-card').forEach(card => {
        const show = f === 'all' || card.dataset.type === f;
        card.classList.toggle('d-none', !show);
      });
    });
  });
})();

/* ---------- Contact Form (basic) ---------- */
(function contactForm(){
  const form = document.getElementById('contactForm');
  if (!form) return;

  const alertBox = document.getElementById('contactAlert');
  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Honeypot check
    const honey = form.querySelector('input[name="website"]');
    if (honey && honey.value.trim() !== '') {
      // likely bot
      alertBox.className = 'alert alert-danger';
      alertBox.textContent = 'Submission failed. Please try again.';
      alertBox.classList.remove('d-none');
      return;
    }

    // HTML5 validity + inline errors
    let valid = true;
    [...form.elements].forEach(el => {
      if (!('checkValidity' in el)) return;
      if (!el.checkValidity()) {
        el.classList.add('is-invalid');
        valid = false;
      } else {
        el.classList.remove('is-invalid');
        el.classList.add('is-valid');
      }
    });
    if (!valid) {
      alertBox.className = 'alert alert-warning';
      alertBox.textContent = 'Please correct the highlighted fields.';
      alertBox.classList.remove('d-none');
      return;
    }

    // Simulated success (static site)
    alertBox.className = 'alert alert-success';
    alertBox.textContent = 'Thanks! Your message has been sent.';
    alertBox.classList.remove('d-none');
    form.reset();
    form.querySelectorAll('.is-valid').forEach(el => el.classList.remove('is-valid'));
  });

  // Live validation feedback
  form.addEventListener('input', (e) => {
    const el = e.target;
    if (!('checkValidity' in el)) return;
    if (el.checkValidity()) {
      el.classList.remove('is-invalid');
      el.classList.add('is-valid');
    }
  });
})();

/* ---------- Registration Form (advanced) ---------- */
(function registrationForm(){
  const form = document.getElementById('registrationForm');
  if (!form) return;

  const alertBox = document.getElementById('regAlert');
  const submitBtn = document.getElementById('regSubmit');
  const terms = document.getElementById('terms');
  const password = document.getElementById('password');
  const confirmPassword = document.getElementById('confirmPassword');
  const studyRadios = form.querySelectorAll('input[name="studyMode"]');
  const studyError = document.getElementById('studyModeError');

  // Enable submit only when required controls are valid & terms checked
  const gate = () => {
    const required = ['fullName','email','phone','program','intake'];
    let ok = required.every(id => form.querySelector('#'+id)?.checkValidity());
    const studyPicked = [...studyRadios].some(r => r.checked);
    const pwOk = password.value.length >= 8 && password.value === confirmPassword.value;
    ok = ok && terms.checked && studyPicked && pwOk;
    submitBtn.disabled = !ok;
    studyError.hidden = studyPicked;
  };

  form.addEventListener('input', (e) => {
    const el = e.target;
    if ('checkValidity' in el) {
      el.classList.toggle('is-invalid', !el.checkValidity());
      el.classList.toggle('is-valid', el.checkValidity());
    }
    if (el === password || el === confirmPassword) {
      const match = password.value && password.value === confirmPassword.value;
      confirmPassword.classList.toggle('is-invalid', !match);
      confirmPassword.classList.toggle('is-valid', match);
    }
    gate();
  });
  studyRadios.forEach(r => r.addEventListener('change', gate));
  terms.addEventListener('change', gate);
  gate();

  form.addEventListener('submit', (e) => {
    e.preventDefault();

    // Final validation pass
    let valid = true;
    [...form.elements].forEach(el => {
      if (!('checkValidity' in el)) return;
      if (!el.checkValidity()) {
        el.classList.add('is-invalid');
        valid = false;
      }
    });
    const pwMatch = password.value === confirmPassword.value;
    if (!pwMatch) {
      confirmPassword.classList.add('is-invalid');
      valid = false;
    }
    const studyPicked = [...studyRadios].some(r => r.checked);
    studyError.hidden = studyPicked;
    if (!valid) {
      alertBox.className = 'alert alert-warning';
      alertBox.textContent = 'Please fix the highlighted errors before submitting.';
      alertBox.classList.remove('d-none');
      return;
    }

    // Simulated success state for static site
    alertBox.className = 'alert alert-success';
    alertBox.innerHTML = '<strong>Profile created!</strong> Check your email for next steps.';
    alertBox.classList.remove('d-none');

    // Optional: show a simple confirmation UI state
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitted ✓';
  });
})();
