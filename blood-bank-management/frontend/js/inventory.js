const BLOOD_TYPES = ['A+','A-','B+','B-','AB+','AB-','O+','O-'];
const LOW_THRESHOLD = 10;
const CRITICAL_THRESHOLD = 4;
const MAX_VIAL_UNITS = 50;

function statusForUnits(units){
  if (units <= CRITICAL_THRESHOLD) return { cls:'critical', label:'Critical' };
  if (units <= LOW_THRESHOLD) return { cls:'low', label:'Low' };
  return { cls:'ok', label:'Healthy' };
}

let inventoryMap = {};

function render(inventory){
  inventoryMap = {};
  inventory.forEach(i => inventoryMap[i.bloodType] = i);

  // Ensure every type shows even if backend has no record yet.
  BLOOD_TYPES.forEach(t => { if (!inventoryMap[t]) inventoryMap[t] = { bloodType: t, units: 0, updatedAt: null }; });

  const vialGrid = document.getElementById('vialGrid');
  vialGrid.innerHTML = BLOOD_TYPES.map(type => {
    const item = inventoryMap[type];
    const pct = Math.min(100, Math.round((item.units / MAX_VIAL_UNITS) * 100));
    const status = statusForUnits(item.units);
    return `
      <div class="vial-card">
        <div class="type">${type}</div>
        <div class="vial"><div class="fill" style="height:${pct}%"></div></div>
        <div class="count">${item.units} units</div>
        <span class="status ${status.cls}">${status.label}</span>
      </div>`;
  }).join('');

  const body = document.getElementById('inventoryBody');
  body.innerHTML = BLOOD_TYPES.map(type => {
    const item = inventoryMap[type];
    const status = statusForUnits(item.units);
    const updated = item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '—';
    return `
      <tr>
        <td><span class="badge type-${type[0]}">${type}</span></td>
        <td class="mono">${item.units}</td>
        <td><span class="status ${status.cls}">${status.label}</span></td>
        <td class="text-soft">${updated}</td>
        <td>
          <div class="flex gap-8">
            <button class="btn btn-ghost btn-sm" data-adjust="-1" data-type="${type}">−1</button>
            <button class="btn btn-ghost btn-sm" data-adjust="1" data-type="${type}">+1</button>
            <button class="btn btn-ghost btn-sm" data-adjust="10" data-type="${type}">+10</button>
          </div>
        </td>
      </tr>`;
  }).join('');

  body.querySelectorAll('button[data-adjust]').forEach(btn => {
    btn.addEventListener('click', () => adjust(btn.dataset.type, parseInt(btn.dataset.adjust, 10), btn));
  });
}

async function adjust(bloodType, delta, btn){
  const original = btn.textContent;
  btn.disabled = true;
  try{
    const updated = await Api.updateInventory(bloodType, delta);
    inventoryMap[bloodType] = updated;
    render(Object.values(inventoryMap));
    showToast(`${bloodType} updated to ${updated.units} units`, 'success');
  }catch(err){
    showToast(err.message || 'Could not update inventory.', 'error');
  }finally{
    btn.disabled = false;
    btn.textContent = original;
  }
}

async function load(){
  try{
    const inventory = await Api.getInventory();
    render(inventory || []);
  }catch(err){
    showToast(err.message || 'Could not load inventory.', 'error');
    document.getElementById('inventoryBody').innerHTML =
      `<tr><td colspan="5" class="text-soft">Could not load inventory.</td></tr>`;
  }
}

load();
