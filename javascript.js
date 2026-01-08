// Travel Agent Application JavaScript
// Uses sessionStorage for auth and travel goal storage

// -----------------------------
// Utility functions
// -----------------------------
function isAuthenticated() {
  return sessionStorage.getItem('isLoggedIn') === 'true';
}

function getCurrentUser() {
  return sessionStorage.getItem('currentUser');
}

function setAuthentication(username) {
  sessionStorage.setItem('isLoggedIn', 'true');
  sessionStorage.setItem('currentUser', username);
}

function clearAuthentication() {
  sessionStorage.removeItem('isLoggedIn');
  sessionStorage.removeItem('currentUser');
  sessionStorage.removeItem('travelGoal');
}

function requireAuth() {
  if (!isAuthenticated()) {
    // Send user to login page if not authenticated
    window.location.href = 'popup.html';
  }
}

// -----------------------------
// Index / Welcome page
// -----------------------------
function initIndexPage() {
  const container = document.querySelector('.containerbox');
  if (container) {
    container.style.opacity = '0';
    container.style.transform = 'translateY(20px)';
    setTimeout(() => {
      container.style.transition = 'all 0.6s ease';
      container.style.opacity = '1';
      container.style.transform = 'translateY(0)';
    }, 100);
  }

  const btn = document.querySelector('.btn');
  if (btn) {
    btn.addEventListener('mousedown', function() {
      this.style.transform = 'scale(0.95)';
    });
    btn.addEventListener('mouseup', function() {
      this.style.transform = 'scale(1)';
    });
  }
}

// -----------------------------
// Signup page
// -----------------------------
function initSignupPage() {
  const buttons = document.querySelectorAll('.login-button');

  buttons.forEach(button => {
    button.addEventListener('click', function(e) {
      e.preventDefault();

      const originalText = this.innerHTML;
      this.innerHTML = '<span>Loading...</span>';
      this.style.pointerEvents = 'none';

      setTimeout(() => {
        // Determine provider safely: prefer class names, fallback to text
        let provider = 'Guest';
        if (this.classList.contains('google')) provider = 'Google';
        else if (this.classList.contains('microsoft')) provider = 'Microsoft';
        else if (this.classList.contains('email')) provider = 'Email';
        else {
          const parts = this.textContent.trim().split(' ');
          if (parts.length >= 3) provider = parts[2];
        }

        const simulatedUsername = `user_${provider.toLowerCase()}`;
        setAuthentication(simulatedUsername);

        // Restore button state (in case navigation prevented)
        this.innerHTML = originalText;
        this.style.pointerEvents = '';

        // Redirect to home
        window.location.href = 'home.html';
      }, 900);
    });
  });

  // "Log in" link
  const signinButton = document.querySelector('.signin-button');
  if (signinButton) {
    signinButton.addEventListener('click', function(e) {
      e.preventDefault();
      window.location.href = 'popup.html';
    });
  }

  // Entrance animation
  const loginContainer = document.querySelector('.login-container');
  if (loginContainer) {
    loginContainer.style.opacity = '0';
    loginContainer.style.transform = 'scale(0.95)';
    setTimeout(() => {
      loginContainer.style.transition = 'all 0.5s ease';
      loginContainer.style.opacity = '1';
      loginContainer.style.transform = 'scale(1)';
    }, 100);
  }
}

// -----------------------------
// Login page (popup.html)
// -----------------------------
function initLoginPage() {
  const form = document.querySelector('form');

  if (form) {
    // Prevent accidental real submit
    form.addEventListener('submit', function(e) {
      e.preventDefault();
    });
  }

  const loginButton = document.querySelector('.loginin-button');
  if (loginButton) {
    loginButton.addEventListener('click', function(e) {
      e.preventDefault();

      const usernameInput = document.querySelector('input[name="Username"]');
      const passwordInput = document.querySelector('input[name="Password"]');
      const username = usernameInput ? usernameInput.value.trim() : '';
      const password = passwordInput ? passwordInput.value : '';

      if (!username || !password) {
        showError('Please fill in all fields');
        return;
      }

      if (username.length < 3) {
        showError('Username must be at least 3 characters');
        return;
      }

      if (password.length < 6) {
        showError('Password must be at least 6 characters');
        return;
      }

      // Visual state
      const originalText = this.innerHTML;
      this.innerHTML = 'Logging in...';
      this.style.pointerEvents = 'none';

      setTimeout(() => {
        setAuthentication(username);
        // restore (if needed)
        this.innerHTML = originalText;
        this.style.pointerEvents = '';
        window.location.href = 'home.html';
      }, 800);
    });
  }

  // Entrance animation for form
  const formEl = document.querySelector('form');
  if (formEl) {
    formEl.style.opacity = '0';
    formEl.style.transform = 'translateY(-12px)';
    setTimeout(() => {
      formEl.style.transition = 'all 0.45s ease';
      formEl.style.opacity = '1';
      formEl.style.transform = 'translateY(0)';
    }, 100);
  }
}

// Show a short error message in the form
function showError(message) {
  const existing = document.querySelector('.error');
  if (existing) existing.remove();

  const error = document.createElement('div');
  error.className = 'error';
  error.textContent = message;

  const form = document.querySelector('form');
  if (form) {
    form.insertBefore(error, form.firstChild);
    setTimeout(() => {
      error.style.transition = 'opacity 0.3s ease';
      error.style.opacity = '0';
      setTimeout(() => error.remove(), 300);
    }, 3000);
  } else {
    // fallback alert
    alert(message);
  }
}

// -----------------------------
// Home page
// -----------------------------
function initHomePage() {
  // Protect page
  requireAuth();

  const goalInput = document.getElementById('goalInput');
  const homeForm = document.getElementById('homeForm');
  const submitBtn = homeForm ? homeForm.querySelector('button[type="submit"]') : null;

  if (homeForm) {
    homeForm.addEventListener('submit', function(e) {
      // Prevent the native navigation so we can store the goal in sessionStorage
      e.preventDefault();

      const goal = goalInput ? goalInput.value.trim() : '';
      if (!goal) {
        alert('Please enter a travel goal.');
        if (goalInput) goalInput.focus();
        return;
      }

      // Store travel goal
      sessionStorage.setItem('travelGoal', goal);

      // Show loading state
      if (submitBtn) {
        submitBtn.innerHTML = 'Planning your trip...';
        submitBtn.disabled = true;
      }

      // Redirect to agent page
      setTimeout(() => {
        window.location.href = 'agent.html';
      }, 700);
    });
  }

  // Enter key support (ensure accessible behavior)
  if (goalInput) {
    goalInput.addEventListener('keypress', function(e) {
      if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (homeForm) homeForm.dispatchEvent(new Event('submit', { cancelable: true }));
      }
    });

    // Autofocus
    try { goalInput.focus(); } catch (err) {}
  }

  // Welcome message
  const username = getCurrentUser();
  if (username) {
    const heading = document.querySelector('h1');
    if (heading) heading.innerHTML = `🛩 Welcome, ${username}!`;
  }

  addLogoutButton();
}

// Add a logout button to the home panel (if present)
function addLogoutButton() {
  const container = document.querySelector('.bg-white');
  if (container && !document.querySelector('.logout-btn')) {
    const logoutBtn = document.createElement('button');
    logoutBtn.className = 'logout-btn mt-4 text-gray-500 hover:text-gray-700 text-sm';
    logoutBtn.textContent = 'Logout';
    logoutBtn.onclick = function() {
      clearAuthentication();
      window.location.href = 'signup.html';
    };
    container.appendChild(logoutBtn);
  }
}

// -----------------------------
// Agent page (agent.html)
// -----------------------------
function initAgentPage() {
  requireAuth();

  const travelGoal = sessionStorage.getItem('travelGoal');
  if (!travelGoal) {
    // If no goal stored, return user to home
    window.location.href = 'home.html';
    return;
  }

  displayTravelPlan(travelGoal);
}

// Show a simple plan (placeholder for real API)
function displayTravelPlan(goal) {
  console.log('Planning trip for:', goal);
  // If there's an element with id="plan", show the plan
  const planEl = document.getElementById('plan');
  if (planEl) {
    planEl.innerHTML = `<h2>Your Plan</h2><p>Plan for: <strong>${escapeHtml(goal)}</strong></p>`;
  } else {
    // Otherwise, show a quick alert / console message
    // (In real use you'd render a richer UI)
    // eslint-disable-next-line no-console
    console.info('Travel Goal:', goal);
  }
}

// Small utility to avoid injecting raw HTML into the page
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// -----------------------------
// Init on page load
// -----------------------------
document.addEventListener('DOMContentLoaded', function() {
  const path = window.location.pathname;
  const page = path.split('/').pop() || 'index.html';

  switch (page) {
    case 'index.html':
    case '':
    case 'welcome.html':
      initIndexPage();
      break;
    case 'signup.html':
      initSignupPage();
      break;
    case 'popup.html':
      initLoginPage();
      break;
    case 'home.html':
      initHomePage();
      break;
    case 'agent.html':
      initAgentPage();
      break;
    default:
      // No-op
      break;
  }
});

// -----------------------------
// Small UX helpers
// -----------------------------
function smoothTransition(url) {
  document.body.style.opacity = '0';
  setTimeout(() => (window.location.href = url), 300);
}

// Minimal style injection (keeps buttons consistent)
const style = document.createElement('style');
style.textContent = `
  body { transition: opacity 0.3s ease; }
  .logout-btn { display:block; width:100%; text-align:center; padding:8px; }
  button:disabled { opacity:0.6; cursor:not-allowed; }
  .error { background: #fee2e2; color:#b91c1c; padding:8px; margin-bottom:8px; border-radius:4px; }
`;
document.head.appendChild(style);