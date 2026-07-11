let allRequests = [];
const currentUser = Auth.getUser() || {};
const isStaff = (currentUser.role || '').toUpperCase() === 'STAFF';

function urgencyBadge(urgency){
  const u = (urgency || '').toUpperCase();
  if (u === 'CRITICAL' || u === 'URGENT') return `<span class="badge urgent">${urgency}</span>`;
  return `<span class="badge pending">${urgency || 'Routine'}</span>`;
}
function statusBadge(status){
  const s = (status || '').toLowerCase();
  return `<span class="badge ${s}">${status}</span>`;
}

function renderRequests(requests){
  const body = document.getElementById('requestsBody');
  if (!requests || requests.length === 0){
    body.innerHTML = `<tr><td colspan="8" class="text-soft">No requests found.</td></tr>`;
    return;
  }
  body.innerHTML = requests.map(r => `
    <tr>
      <td>${r.patientName}</td>
      <td><span class="badge type-${r.bloodType[0]}">${r.bloodType}</span></td>
      <td class="mono">${r.units}</td>
      <td>${urgencyBadge(r.urgency)}</td>
      <td class="text-soft">${r.requestedBy || '—'}</td>
      <td>${statusBadge(r.status)}</td>
      <td class="mono">${new Date(r.createdAt).toLocaleDateString()}</td>
      <td>
        ${isStaff && r.status === 'PENDING' ? `
          <div class="flex gap-8">
            <button class="btn btn-ghost btn-sm" data-action="FULFILLED" data-id="${r.id}">Fulfill</button>
            <button class="btn btn-ghost btn-sm" data-action="REJECTED" data-id="${r.id}">Reject</button>
          </div>` : ''}
      </td>
    </tr>`).join('');

  body.querySelectorAll('button[data-action]').forEach(btn => {
    btn.addEventListener('click', () => updateStatus(btn.dataset.id, btn.dataset.action));
  });
}

async function updateStatus(id, status){
  try{
    await Api.updateRequestStatus(id, status);
    await loadRequests();
    showToast(`Request marked as ${status.toLowerCase()}`, 'success');
  }catch(err){
    showToast(err.message || 'Could not update request.', 'error');
  }
}

document.getElementById('statusFilter').addEventListener('change', (e) => {
  const val = e.target.value;
  const filtered = val ? allRequests.filter(r => r.status === val) : allRequests;
  renderRequests(filtered);
});

async function loadRequests(){
  try{
    allRequests = (await Api.getRequests() || [])
      .sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt));
    renderRequests(allRequests);
  }catch(err){
    showToast(err.message || 'Could not load requests.', 'error');
    document.getElementById('requestsBody').innerHTML =
      `<tr><td colspan="8" class="text-soft">Could not load requests.</td></tr>`;
  }
}

// ---- Modal ----
const backdrop = document.getElementById('reqModalBackdrop');
const form = document.getElementById('reqForm');
const formMsg = document.getElementById('reqFormMsg');
const saveBtn = document.getElementById('saveReqBtn');

function openModal(){ backdrop.classList.add('open'); }
function closeModal(){ backdrop.classList.remove('open'); form.reset(); formMsg.className = 'form-msg'; }

document.getElementById('openAddRequest').addEventListener('click', openModal);
document.getElementById('closeReqModal').addEventListener('click', closeModal);
document.getElementById('cancelReqModal').addEventListener('click', closeModal);
backdrop.addEventListener('click', (e) => { if (e.target === backdrop) closeModal(); });

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  formMsg.className = 'form-msg';

  const payload = {
    patientName: document.getElementById('patientName').value.trim(),
    bloodType: document.getElementById('reqBloodType').value,
    units: parseInt(document.getElementById('reqUnits').value, 10),
    urgency: document.getElementById('reqUrgency').value,
    hospitalWard: document.getElementById('reqHospital').value.trim(),
    notes: document.getElementById('reqNotes').value.trim()
  };

  saveBtn.disabled = true;
  saveBtn.innerHTML = '<span class="spinner"></span> Submitting…';

  try{
    await Api.createRequest(payload);
    closeModal();
    await loadRequests();
    showToast('Request submitted', 'success');
  }catch(err){
    formMsg.className = 'form-msg error';
    formMsg.textContent = err.message || 'Could not submit request.';
  }finally{
    saveBtn.disabled = false;
    saveBtn.textContent = 'Submit request';
  }
});

loadRequests();
