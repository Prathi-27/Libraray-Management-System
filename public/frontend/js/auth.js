/**
 * Authentication Module
 */

onReady(() => {
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error-alert');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const usernameInput = document.getElementById('username');
      const passwordInput = document.getElementById('password');
      const username = usernameInput ? usernameInput.value.trim() : 'admin';
      const password = passwordInput ? passwordInput.value.trim() : 'admin123';

      if (loginError) loginError.style.display = 'none';

      const submitBtn = loginForm.querySelector('button[type="submit"]');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Signing in...';
      }

      try {
        const res = await ApiClient.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });

        if (res.success) {
          ApiClient.setSessionId(res.sessionId);
          showToast('Login successful! Redirecting...', 'success');
          setTimeout(() => {
            window.location.replace('dashboard.html');
          }, 100);
        } else {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Sign In to Portal';
          }
          if (loginError) {
            loginError.textContent = res.error || 'Login failed.';
            loginError.style.display = 'block';
          }
        }
      } catch (err) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Sign In to Portal';
        }
        if (loginError) {
          loginError.textContent = err.message || 'Server authentication error.';
          loginError.style.display = 'block';
        }
      }
    });
  }
});

async function checkAuthSession() {
  try {
    const res = await ApiClient.request('/auth/session');
    if (!res.authenticated) {
      window.location.href = 'index.html';
    }
  } catch (err) {
    window.location.href = 'index.html';
  }
}

async function handleLogout() {
  try {
    await ApiClient.request('/auth/logout', { method: 'POST' });
  } catch (ignored) {}
  ApiClient.setSessionId('');
  window.location.href = 'index.html';
}
