if (Auth.isLoggedIn()) window.location.href = 'dashboard.html';

let selectedRole = 'DONOR';
const bloodTypeField = document.getElementById('bloodTypeField');
const specializationField = document.getElementById('specializationField');

document.querySelectorAll('.role-toggle button').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.role-toggle button').forEach(b => {
      b.classList.remove('active');
      b.setAttribute('aria-selected', 'false');
    });
    btn.classList.add('active');
    btn.setAttribute('aria-selected', 'true');
    selectedRole = btn.dataset.role;

    if (selectedRole === 'DONOR'){
      bloodTypeField.style.display = '';
      specializationField.style.display = 'none';
    } else {
      bloodTypeField.style.display = 'none';
      specializationField.style.display = '';
    }
  });
});

const form = document.getElementById('registerForm');
const msg = document.getElementById('formMsg');
const submitBtn = document.getElementById('submitBtn');

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  msg.className = 'form-msg';
  msg.textContent = '';

  const payload = {
    fullName: document.getElementById('fullName').value.trim(),
    email: document.getElementById('email').value.trim(),
    password: document.getElementById('password').value,
    phone: document.getElementById('phone').value.trim(),
    role: selectedRole,
    bloodType: selectedRole === 'DONOR' ? document.getElementById('bloodType').value : null,
    specialization: selectedRole === 'STAFF' ? document.getElementById('specialization').value.trim() : null
  };

  if (selectedRole === 'DONOR' && !payload.bloodType){
    msg.className = 'form-msg error';
    msg.textContent = 'Please select your blood type.';
    return;
  }

  submitBtn.disabled = true;
  submitBtn.innerHTML = '<span class="spinner"></span> Creating account…';

  try{
    const res = await Api.register(payload);
    Auth.setSession(res.token, res.user);
    window.location.href = 'dashboard.html';
  }catch(err){
    msg.className = 'form-msg error';
    msg.textContent = err.message || 'Registration failed. Please try again.';
    submitBtn.disabled = false;
    submitBtn.textContent = 'Create account';
  }
});
