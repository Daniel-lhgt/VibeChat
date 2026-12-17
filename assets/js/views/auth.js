/* VibeChat — auth views (login, signup, reset) rendered inside the SPA shell */
(function () {
  'use strict';

  const VC = window.VC;
  const views = (VC.views = VC.views || {});

  function authCard(title, sub, bodyHtml) {
    return VC.el(
      '<div class="auth-card">' +
        '<div class="auth-brand">' +
          '<span class="brand-mark">' + VC.icon('message-circle') + '</span>' +
          '<h1>' + title + '</h1>' +
        '</div>' +
        '<p class="auth-sub">' + sub + '</p>' +
        '<div class="form-error" role="alert">' + VC.icon('alert-circle') + '<span></span></div>' +
        bodyHtml +
      '</div>'
    );
  }

  function showFormError(root, msg) {
    const box = root.querySelector('.form-error');
    box.querySelector('span').textContent = msg;
    box.classList.add('show');
  }

  function wirePasswordToggle(root) {
    const btn = root.querySelector('[data-toggle-pw]');
    if (!btn) return;
    btn.addEventListener('click', () => {
      const input = root.querySelector('[data-pw-input]');
      const showing = input.type === 'text';
      input.type = showing ? 'password' : 'text';
      btn.innerHTML = VC.icon(showing ? 'eye' : 'eye-off');
      if (window.feather) feather.replace();
    });
  }

  const FIELD_EMAIL =
    '<div class="field"><i data-feather="mail" class="field-icon"></i>' +
    '<input type="email" id="authEmail" required placeholder=" " autocomplete="email">' +
    '<label for="authEmail">Email</label></div>';

  /* ---------- Login ---------- */

  views.login = function (root) {
    root.appendChild(authCard('Welcome back', 'Log in to catch up on your vibes.',
      '<form id="loginForm" novalidate>' +
        FIELD_EMAIL +
        '<div class="field"><i data-feather="lock" class="field-icon"></i>' +
          '<input type="password" id="authPassword" data-pw-input required placeholder=" " autocomplete="current-password">' +
          '<label for="authPassword">Password</label>' +
          '<button type="button" class="input-trailing" data-toggle-pw aria-label="Show password">' + VC.icon('eye') + '</button>' +
        '</div>' +
        '<p class="form-hint" style="text-align:right;"><a href="#/reset">Forgot password?</a></p>' +
        '<button type="submit" class="btn btn-primary btn-block" id="authSubmit">Log in</button>' +
      '</form>' +
      '<p class="auth-switch">New here? <a href="#/signup">Create an account</a></p>'
    ));

    wirePasswordToggle(root);

    root.querySelector('#loginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = root.querySelector('#authEmail').value.trim();
      const password = root.querySelector('#authPassword').value;
      const savedEmail = VC.db.get('email', '');
      const savedPassword = VC.db.get('password', '');

      if (!email || !password) { showFormError(root, 'Enter your email and password to continue.'); return; }
      if (savedPassword && savedEmail && (email !== savedEmail || password !== savedPassword)) {
        showFormError(root, 'Those credentials don\u2019t match. Try again or sign up.');
        return;
      }

      VC.data.profile.save({ name: VC.db.get('username', '') || email.split('@')[0] });
      VC.db.set('email', email);
      VC.data.session.login(email);
      VC.toast('Welcome back, ' + (VC.db.get('username', 'friend')) + '!', 'success');
      VC.router.go('#/home');
    });
  };

  /* ---------- Signup ---------- */

  views.signup = function (root) {
    root.appendChild(authCard('Create account', 'Join VibeChat — posts, chats, communities.',
      '<form id="signupForm" novalidate>' +
        '<div class="auth-row">' +
          '<div class="field"><i data-feather="user" class="field-icon"></i>' +
            '<input id="authFirst" placeholder=" " autocomplete="given-name"><label for="authFirst">First name</label></div>' +
          '<div class="field"><i data-feather="user" class="field-icon"></i>' +
            '<input id="authLast" placeholder=" " autocomplete="family-name"><label for="authLast">Last name</label></div>' +
        '</div>' +
        FIELD_EMAIL +
        '<div class="field"><i data-feather="lock" class="field-icon"></i>' +
          '<input id="authPass" type="password" data-pw-input required placeholder=" " autocomplete="new-password"><label for="authPass">Password</label></div>' +
        '<p class="form-hint">At least 6 characters.</p>' +
        '<div class="field"><i data-feather="shield" class="field-icon"></i>' +
          '<input id="authConfirm" type="password" required placeholder=" " autocomplete="new-password"><label for="authConfirm">Confirm password</label></div>' +
        '<button type="submit" class="btn btn-primary btn-block" id="authSubmit">Create account</button>' +
      '</form>' +
      '<p class="auth-switch">Already have an account? <a href="#/login">Log in</a></p>'
    ));

    wirePasswordToggle(root);

    root.querySelector('#signupForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const first = root.querySelector('#authFirst').value.trim();
      const last = root.querySelector('#authLast').value.trim();
      const email = root.querySelector('#authEmail').value.trim();
      const pass = root.querySelector('#authPass').value;
      const confirm = root.querySelector('#authConfirm').value;

      if (!first || !last || !email || !pass || !confirm) { showFormError(root, 'Please fill out every field.'); return; }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { showFormError(root, 'Enter a valid email address.'); return; }
      if (pass.length < 6) { showFormError(root, 'Password must be at least 6 characters.'); return; }
      if (pass !== confirm) { showFormError(root, 'Passwords do not match.'); return; }

      VC.data.profile.save({ name: (first + ' ' + last).trim(), password: pass });
      VC.db.set('email', email);
      VC.db.set('joinedAt', Date.now());
      VC.data.session.login(email);
      VC.toast('Account created — welcome to VibeChat 🎉', 'success');
      VC.router.go('#/home');
    });
  };

  /* ---------- Reset ---------- */

  views.reset = function (root) {
    root.appendChild(authCard('Reset password', 'Enter your email and we\u2019ll send a reset link.',
      '<form id="resetForm" novalidate>' +
        FIELD_EMAIL +
        '<button type="submit" class="btn btn-primary btn-block" id="authSubmit">Send reset link</button>' +
      '</form>' +
      '<div class="form-success" role="status" style="display:none;">' + VC.icon('check-circle') + '<span></span></div>' +
      '<p class="auth-switch">Remembered it? <a href="#/login">Back to login</a></p>'
    ));

    root.querySelector('#resetForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const email = root.querySelector('#authEmail').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        showFormError(root, 'Enter a valid email address.');
        return;
      }
      const box = root.querySelector('.form-success');
      box.querySelector('span').textContent = 'If an account exists for ' + email + ', a reset link is on its way.';
      box.style.display = 'flex';
      if (window.feather) feather.replace();
      root.querySelector('#authSubmit').disabled = true;
    });
  };
})();
