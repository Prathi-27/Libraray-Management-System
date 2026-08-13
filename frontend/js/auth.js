/**
 * Authentication Module
 */

document.addEventListener('DOMContentLoaded', () => {
  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error-alert');

  if (loginForm) {
    loginForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const username = document.getElementById('username').value.trim();
      const password = document.getElementById('password').value.trim();

      loginError.style.display = 'none';

      try {
        const res = await ApiClient.request('/auth/login', {
          method: 'POST',
          body: JSON.stringify({ username, password })
        });

        if (res.success) {
          ApiClient.setSessionId(res.sessionId);
          showToast('Login successful! Redirecting...', 'success');
          setTimeout(() => {
            window.location.href = 'dashboard.html';
          }, 800);
        } else {
          loginError.textContent = res.error || 'Login failed.';
          loginError.style.display = 'block';
        }
      } catch (err) {
        loginError.textContent = err.message || 'Server authentication error.';
        loginError.style.display = 'block';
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
    // If not authenticated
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
