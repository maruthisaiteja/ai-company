/* ============================================================
   GRAPHONE – Auth Pages JavaScript
   auth.js
   ============================================================ */

'use strict';

// ============================================================
// Utility helpers
// ============================================================
const $ = (sel, ctx = document) => ctx.querySelector(sel);
const $$ = (sel, ctx = document) => [...ctx.querySelectorAll(sel)];

function showError(fieldId, errorId, message) {
  const field = $(fieldId);
  const err   = $(errorId);
  if (!field || !err) return;
  field.classList.add('error');
  field.classList.remove('success');
  err.textContent = message;
}

function clearError(fieldId, errorId) {
  const field = $(fieldId);
  const err   = $(errorId);
  if (!field || !err) return;
  field.classList.remove('error');
  err.textContent = '';
}

function markSuccess(fieldId) {
  const field = $(fieldId);
  if (!field) return;
  field.classList.remove('error');
  field.classList.add('success');
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}

function setLoading(btn, isLoading) {
  const text    = btn.querySelector('.btn-text');
  const spinner = btn.querySelector('.btn-spinner');
  if (!text || !spinner) return;
  btn.disabled = isLoading;
  text.style.opacity    = isLoading ? '0' : '1';
  spinner.style.display = isLoading ? 'flex' : 'none';
}

// ============================================================
// Toggle Password Visibility
// ============================================================
$$('.toggle-password').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = btn.previousElementSibling || btn.parentElement.querySelector('input');
    if (!input) return;
    const isPass = input.type === 'password';
    input.type = isPass ? 'text' : 'password';

    const svg = btn.querySelector('svg');
    if (svg) {
      svg.innerHTML = isPass
        ? `<path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94" stroke="#9CA3AF" stroke-width="1.8" stroke-linecap="round"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19" stroke="#9CA3AF" stroke-width="1.8" stroke-linecap="round"/><line x1="1" y1="1" x2="23" y2="23" stroke="#9CA3AF" stroke-width="1.8" stroke-linecap="round"/>`
        : `<path d="M1 12C1 12 5 4 12 4s11 8 11 8-4 8-11 8S1 12 1 12z" stroke="#9CA3AF" stroke-width="1.8"/><circle cx="12" cy="12" r="3" stroke="#9CA3AF" stroke-width="1.8"/>`;
    }
  });
});

// ============================================================
// Real-time input validation on blur
// ============================================================
function attachBlurValidation(inputSel, errorSel, validator) {
  const input = $(inputSel);
  if (!input) return;

  input.addEventListener('input', () => {
    if (input.classList.contains('error')) {
      const result = validator(input.value);
      if (result === true) {
        clearError(inputSel, errorSel);
        markSuccess(inputSel);
      }
    }
  });

  input.addEventListener('blur', () => {
    const result = validator(input.value);
    if (result !== true) {
      showError(inputSel, errorSel, result);
    } else {
      clearError(inputSel, errorSel);
      markSuccess(inputSel);
    }
  });
}

// ============================================================
// Password Strength Meter (signup page)
// ============================================================
const signupPassInput = $('#signup-password');
if (signupPassInput) {
  signupPassInput.addEventListener('input', () => {
    const val = signupPassInput.value;
    const bars     = $('#pw-strength');
    const label    = $('#strength-label');
    if (!bars || !label) return;

    bars.className = 'strength-bars';

    let score = 0;
    if (val.length >= 8)                   score++;
    if (/[A-Z]/.test(val))                 score++;
    if (/[0-9]/.test(val))                 score++;
    if (/[^A-Za-z0-9]/.test(val))          score++;

    const container = bars.parentElement;
    container.className = 'password-strength';

    if (val.length === 0) {
      label.textContent  = '';
      label.style.color  = '';
      return;
    }

    const levels = [
      { cls: 'strength-1', text: 'Too weak',  color: '#EF4444' },
      { cls: 'strength-2', text: 'Fair',       color: '#F59E0B' },
      { cls: 'strength-3', text: 'Good',       color: '#3B82F6' },
      { cls: 'strength-4', text: 'Strong 🎉',  color: '#10B981' },
    ];

    const level = levels[Math.max(0, score - 1)];
    container.classList.add(level.cls);
    label.textContent = level.text;
    label.style.color = level.color;
  });
}

// ============================================================
// LOGIN FORM
// ============================================================
const loginForm = $('#login-form');
if (loginForm) {

  // Attach real-time validators
  attachBlurValidation('#login-email', '#email-error', val => {
    if (!val.trim()) return 'Email is required.';
    if (!isValidEmail(val)) return 'Enter a valid email address.';
    return true;
  });

  attachBlurValidation('#login-password', '#pass-error', val => {
    if (!val) return 'Password is required.';
    if (val.length < 6) return 'Password must be at least 6 characters.';
    return true;
  });

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;

    const email = $('#login-email').value;
    const pass  = $('#login-password').value;

    if (!email.trim()) {
      showError('#login-email', '#email-error', 'Email is required.');
      valid = false;
    } else if (!isValidEmail(email)) {
      showError('#login-email', '#email-error', 'Enter a valid email address.');
      valid = false;
    } else {
      clearError('#login-email', '#email-error');
      markSuccess('#login-email');
    }

    if (!pass) {
      showError('#login-password', '#pass-error', 'Password is required.');
      valid = false;
    } else if (pass.length < 6) {
      showError('#login-password', '#pass-error', 'Password must be at least 6 characters.');
      valid = false;
    } else {
      clearError('#login-password', '#pass-error');
      markSuccess('#login-password');
    }

    if (!valid) return;

    const btn = $('#login-submit');
    setLoading(btn, true);

    // Simulate API call
    await new Promise(r => setTimeout(r, 1800));
    setLoading(btn, false);

    // Show success state
    showLoginSuccess();
  });
}

function showLoginSuccess() {
  const card = $('.auth-form-card');
  if (!card) return;
  card.innerHTML = `
    <div class="success-state">
      <div class="success-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M5 12l5 5 9-9" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="success-title">Welcome back! 🎉</div>
      <div class="success-sub">You're now logged in to Graphone.<br/>Redirecting you to the dashboard...</div>
    </div>
  `;
  // Simulate redirect
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 2500);
}

// ============================================================
// SIGNUP FORM
// ============================================================
const signupForm = $('#signup-form');
if (signupForm) {

  // Attach real-time validators
  attachBlurValidation('#signup-fname', '#fname-error', val => {
    if (!val.trim()) return 'First name is required.';
    if (val.trim().length < 2) return 'Must be at least 2 characters.';
    return true;
  });

  attachBlurValidation('#signup-lname', '#lname-error', val => {
    if (!val.trim()) return 'Last name is required.';
    return true;
  });

  attachBlurValidation('#signup-email', '#semail-error', val => {
    if (!val.trim()) return 'Email is required.';
    if (!isValidEmail(val)) return 'Enter a valid email address.';
    return true;
  });

  attachBlurValidation('#signup-password', '#spass-error', val => {
    if (!val) return 'Password is required.';
    if (val.length < 8) return 'Password must be at least 8 characters.';
    return true;
  });

  signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    let valid = true;

    const fname = $('#signup-fname').value;
    const lname = $('#signup-lname').value;
    const email = $('#signup-email').value;
    const pass  = $('#signup-password').value;
    const terms = $('#agree-terms');

    if (!fname.trim() || fname.trim().length < 2) {
      showError('#signup-fname', '#fname-error', !fname.trim() ? 'First name is required.' : 'Must be at least 2 characters.');
      valid = false;
    } else { clearError('#signup-fname', '#fname-error'); markSuccess('#signup-fname'); }

    if (!lname.trim()) {
      showError('#signup-lname', '#lname-error', 'Last name is required.');
      valid = false;
    } else { clearError('#signup-lname', '#lname-error'); markSuccess('#signup-lname'); }

    if (!email.trim()) {
      showError('#signup-email', '#semail-error', 'Email is required.');
      valid = false;
    } else if (!isValidEmail(email)) {
      showError('#signup-email', '#semail-error', 'Enter a valid email address.');
      valid = false;
    } else { clearError('#signup-email', '#semail-error'); markSuccess('#signup-email'); }

    if (!pass) {
      showError('#signup-password', '#spass-error', 'Password is required.');
      valid = false;
    } else if (pass.length < 8) {
      showError('#signup-password', '#spass-error', 'Password must be at least 8 characters.');
      valid = false;
    } else { clearError('#signup-password', '#spass-error'); markSuccess('#signup-password'); }

    if (terms && !terms.checked) {
      alert('Please agree to the Terms of Service and Privacy Policy to continue.');
      valid = false;
    }

    if (!valid) return;

    const btn = $('#signup-submit');
    setLoading(btn, true);

    // Simulate API call
    await new Promise(r => setTimeout(r, 2000));
    setLoading(btn, false);

    showSignupSuccess();
  });
}

function showSignupSuccess() {
  const card = $('.auth-form-card');
  if (!card) return;
  card.innerHTML = `
    <div class="success-state">
      <div class="success-icon">
        <svg width="28" height="28" viewBox="0 0 24 24" fill="none">
          <path d="M5 12l5 5 9-9" stroke="#fff" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <div class="success-title">Account created! 🎉</div>
      <div class="success-sub">Welcome to Graphone. Your free account is ready.<br/>Taking you to explore AI companies...</div>
    </div>
  `;
  setTimeout(() => {
    window.location.href = 'index.html';
  }, 2500);
}

// ============================================================
// Social button mock interactions
// ============================================================
$$('.social-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const isGoogle = btn.id.includes('google');
    btn.style.opacity = '0.6';
    btn.textContent = isGoogle ? 'Connecting to Google...' : 'Connecting to GitHub...';
    setTimeout(() => {
      btn.style.opacity = '1';
      btn.innerHTML = btn.id.includes('google')
        ? `<svg width="18" height="18" viewBox="0 0 48 48">...</svg> Continue with Google`
        : `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">...</svg> Continue with GitHub`;
    }, 1500);
  });
});

// ============================================================
// Entrance animations on inputs (staggered)
// ============================================================
$$('.form-group').forEach((group, i) => {
  group.style.opacity = '0';
  group.style.transform = 'translateY(10px)';
  group.style.transition = `opacity 0.35s ease ${i * 0.06}s, transform 0.35s ease ${i * 0.06}s`;
  requestAnimationFrame(() => {
    group.style.opacity = '1';
    group.style.transform = 'translateY(0)';
  });
});
