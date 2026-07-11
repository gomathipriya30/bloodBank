let allDonors = [];

function eligibilityBadge(eligible){
  return eligible
    ? `<span class="badge eligible">Eligible</span>`
    : `<span class="badge rejected">Not eligible</span>`;
}

function renderDonors(donors){
  const body = document.getElementById('donorsBody');
  if (!donors || donors.length === 0){
    body.innerHTML = `<tr><td colspan="6" class="text-soft">No donors found.</td></tr>`;
    return;
  }
  body.innerHTML = donors.map(d => `
    <tr>
      <td>${d.fullName}</td>
      <td><span class="badge type-${d.bloodType[0]}">${d.bloodType}</span></td>
      <td class="mono">${d.phone || '—'}</td>
      <td class="text-soft">${d.lastDonationDate ? new Date(d.lastDonationDate).toLocaleDateString() : 'No record'}</td>
      <td>${eligibilityBadge(d.eligible)}</td>
      <td>
        <div class="flex gap-8">
          <button class="btn btn-ghost btn-sm" data-toggle="${d.id}" data-eligible="${d.eligible}">
            ${d.eligible ? 'Mark ineligible' : 'Mark eligible'}
          </button>
          <button class="btn btn-ghost btn-sm" data-delete="${d.id}">Remove</button>
        </div>
      </td>
    </tr>`).join('');

  body.querySelectorAll('button[data-toggle]').forEach(btn => {
    btn.addEventListener('click', () => toggleEligibility(btn.dataset.toggle, btn.dataset.eligible === 'true'));
  });
  body.querySelectorAll('button[data-delete]').forEach(btn => {
    btn.addEventListener('click', () => removeDonor(btn.dataset.delete));
  });
}

async function toggleEligibility(id, currentlyEligible){
  try{
    await Api.updateDonorEligibility(id, !currentlyEligible);
    await loadDonors();
    showToast('Eligibility updated', 'success');
  }catch(err){
    showToast(err.message || 'Could not update eligibility.', 'error');
  }
}

async function removeDonor(id){
  if (!confirm('Remove this donor from the registry?')) return;
  try{
    await Api.deleteDonor(id);
    await loadDonors();
    showToast('Donor removed', 'success');
  }catch(err){
    showToast(err.message || 'Could not remove donor.', 'error');
  }
}

async function loadDonors(){
  try{
    allDonors = await Api.getDonors() || [];
    renderDonors(allDonors);
  }catch(err){
    showToast(err.message || 'Could not load donors.', 'error');
    document.getElementById('donorsBody').innerHTML =
      `<tr><td colspan="6" class="text-soft">Could not load donors.</td></tr>`;
  }
}

document.getElementById('searchDonor').addEventListener('input', (e) => {
  const q = e.target.value.trim().toLowerCase();
  const filtered = allDonors.filter(d =>
    d.fullName.toLowerCase().includes(q) || d.bloodType.toLowerCase().includes(q));
  renderDonors(filtered);
});

// ---- Modal handling ----
const backdrop = document.getElementById('donorModalBackdrop');
const openBtn = document.getElementById('openAddDonor');
const closeBtn = document.getElementById('closeDonorModal');
const cancelBtn = document.getElementById('cancelDonorModal');
const form = document.getElementById('donorForm');
const formMsg = document.getElementById('donorFormMsg');
const saveBtn = document.getElementById('saveDonorBtn');

function openModal(){ backdrop.classList.add('open'); }
function closeModal(){
  backdrop.classList.remove('open');
  form.reset();
  formMsg.className = 'form-msg';
}

openBtn.addEventListener('click', openModal);
closeBtn.addEventListener('click', closeModal);
cancelBtn.addEventListener('click', closeModal);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMsg.className = 'form-msg';

  const payload = {
    fullName: document.getElementById('donorName').value.trim(),
    bloodType: document.getElementById('donorBloodType').value,
    phone: document.getElementById('donorPhone').value.trim(),
    email: document.getElementById('donorEmail').value.trim(),
    age: document.getElementById('donorAge').value ? parseInt(document.getElementById('donorAge').value, 10) : null,
    lastDonationDate: document.getElementById('donorLastDonation').value || null
  };

  saveBtn.disabled = true;
  saveBtn.innerHTML = '<span class="spinner"></span> Saving…';

  try{
    await Api.createDonor(payload);
    closeModal();
    await loadDonors();
    showToast('Donor added successfully', 'success');
  }catch(err){
    formMsg.className = 'form-msg error';
    formMsg.textContent = err.message || 'Could not save donor.';
  }finally{
    saveBtn.disabled = false;
    saveBtn.textContent = 'Save donor';
  }
});

loadDonors();
