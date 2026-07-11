const user = Auth.getUser();
document.getElementById('greetName').textContent = user && user.fullName ? `, ${user.fullName.split(' ')[0]}` : '';

const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const LOW_THRESHOLD = 10;
const CRITICAL_THRESHOLD = 4;
const MAX_VIAL_UNITS = 50; // used only to scale the visual fill height

function statusForUnits(units){
  if (units <= CRITICAL_THRESHOLD) return { cls:'critical', label:'Critical' };
  if (units <= LOW_THRESHOLD) return { cls:'low', label:'Low' };
  return { cls:'ok', label:'Healthy' };
}

function renderStats(summary){
  const grid = document.getElementById('statGrid');
  const cards = [
    { label:'Registered donors', value: summary.totalDonors ?? 0 },
    { label:'Units in stock', value: summary.totalUnits ?? 0 },
    { label:'Pending requests', value: summary.pendingRequests ?? 0 },
    { label:'Fulfilled this month', value: summary.fulfilledThisMonth ?? 0 },
  ];
  grid.innerHTML = cards.map(c => `
    <div class="stat-card">
      <span class="eyebrow">${c.label}</span>
      <div class="value">${c.value}</div>
    </div>`).join('');
}

function renderVials(inventory){
  const grid = document.getElementById('vialGrid');
  const byType = {};
  (inventory || []).forEach(i => byType[i.bloodType] = i.units);

  grid.innerHTML = BLOOD_TYPES.map(type => {
    const units = byType[type] ?? 0;
    const pct = Math.min(100, Math.round((units / MAX_VIAL_UNITS) * 100));
    const status = statusForUnits(units);
    return `
      <div class="vial-card">
        <div class="type">${type}</div>
        <div class="vial"><div class="fill" style="height:${pct}%"></div></div>
        <div class="count">${units} units</div>
        <span class="status ${status.cls}">${status.label}</span>
      </div>`;
  }).join('');
}

function urgencyBadge(urgency){
  const u = (urgency || '').toUpperCase();
  if (u === 'CRITICAL' || u === 'URGENT') return `<span class="badge urgent">${urgency}</span>`;
  return `<span class="badge pending">${urgency || 'Routine'}</span>`;
}

function statusBadge(status){
  const s = (status || '').toLowerCase();
  return `<span class="badge ${s}">${status}</span>`;
}

function renderRecentRequests(requests){
  const body = document.getElementById('recentRequestsBody');
  if (!requests || requests.length === 0){
    body.innerHTML = `<tr><td colspan="6" class="text-soft">No requests yet.</td></tr>`;
    return;
  }
  const recent = requests.slice(0, 6);
  body.innerHTML = recent.map(r => `
    <tr>
      <td>${r.patientName}</td>
      <td><span class="badge type-${r.bloodType[0]}">${r.bloodType}</span></td>
      <td class="mono">${r.units}</td>
      <td>${urgencyBadge(r.urgency)}</td>
      <td>${statusBadge(r.status)}</td>
      <td class="mono">${new Date(r.createdAt).toLocaleDateString()}</td>
    </tr>`).join('');
}

async function loadDashboard(){
  try{
    const [summary, inventory, requests] = await Promise.all([
      Api.getDashboardSummary(),
      Api.getInventory(),
      Api.getRequests()
    ]);
    renderStats(summary || {});
    renderVials(inventory || []);
    renderRecentRequests(requests || []);
  }catch(err){
    showToast(err.message || 'Could not load dashboard data.', 'error');
    document.getElementById('recentRequestsBody').innerHTML =
      `<tr><td colspan="6" class="text-soft">Could not load requests.</td></tr>`;
  }
}

loadDashboard();
