// If already logged in, skip straight to dashboard.
if (Auth.isLoggedIn()) window.location.href = 'dashboard.html';

let selectedRole = 'STAFF';

document.querySelectorAll('.role-toggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.role-toggle button').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    selectedRole = btn.dataset.role;
  });
});

const form = document.getElementById('loginForm');
const msg = document.getElementById('formMsg');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.className = 'form-msg';
  msg.textContent = '';

  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="spinner"></span> Signing in…';

  try{
    const res = await Api.login(email, password);
    // res: { token, user: { id, fullName, email, role, ... } }
    Auth.setSession(res.token, res.user);
    window.location.href = 'dashboard.html';
  }catch(err){
    msg.className = 'form-msg error';
    msg.textContent = err.message || 'Unable to sign in. Check your credentials and try again.';
    submitBtn.disabled = false;
    submitBtn.textContent = 'Sign in';
  }
});
