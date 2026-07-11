/**
 * LifeLine Blood Bank — API client
 * Thin wrapper around fetch() that talks to the Spring Boot backend.
 * Change API_BASE if your backend runs on a different host/port.
 */
const API_BASE = window.LIFELINE_API_BASE || 'http://localhost:8080/api';

const Auth = {
  getToken(){ return localStorage.getItem('ll_token'); },
  getUser(){
    const raw = localStorage.getItem('ll_user');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(token, user){
    localStorage.setItem('ll_token', token);
    localStorage.setItem('ll_user', JSON.stringify(user));
  },
  clearSession(){
    localStorage.removeItem('ll_token');
    localStorage.removeItem('ll_user');
  },
  isLoggedIn(){ return !!this.getToken(); },
  requireAuth(){
    if (!this.isLoggedIn()){
      window.location.href = 'index.html';
    }
  },
  logout(){
    this.clearSession();
    window.location.href = 'index.html';
  }
};

async function apiRequest(path, { method = 'GET', body = null, auth = true } = {}){
  const headers = { 'Content-Type': 'application/json' };
  if (auth && Auth.getToken()){
    headers['Authorization'] = `Bearer ${Auth.getToken()}`;
  }

  let response;
  try{
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined
    });
  }catch(networkErr){
    throw new Error('Cannot reach the server. Confirm the backend is running.');
  }

  if (response.status === 401){
    Auth.clearSession();
    window.location.href = 'index.html';
    throw new Error('Session expired. Please sign in again.');
  }

  let data = null;
  const text = await response.text();
  if (text){
    try{ data = JSON.parse(text); }catch(e){ data = text; }
  }

  if (!response.ok){
    const message = (data && data.message) ? data.message : `Request failed (${response.status})`;
    throw new Error(message);
  }
  return data;
}

const Api = {
  // ---- Auth ----
  login(email, password){
    return apiRequest('/auth/login', { method:'POST', auth:false, body:{ email, password } });
  },
  register(payload){
    return apiRequest('/auth/register', { method:'POST', auth:false, body: payload });
  },

  // ---- Dashboard ----
  getDashboardSummary(){ return apiRequest('/dashboard/summary'); },

  // ---- Inventory ----
  getInventory(){ return apiRequest('/inventory'); },
  updateInventory(bloodType, unitsDelta){
    return apiRequest(`/inventory/${encodeURIComponent(bloodType)}/adjust`, { method:'PATCH', body:{ unitsDelta } });
  },

  // ---- Donors ----
  getDonors(){ return apiRequest('/donors'); },
  createDonor(payload){ return apiRequest('/donors', { method:'POST', body: payload }); },
  updateDonorEligibility(id, eligible){
    return apiRequest(`/donors/${id}/eligibility`, { method:'PATCH', body:{ eligible } });
  },
  deleteDonor(id){ return apiRequest(`/donors/${id}`, { method:'DELETE' }); },
  recordDonation(id, payload){ return apiRequest(`/donors/${id}/donate`, { method:'POST', body: payload }); },

  // ---- Blood Requests ----
  getRequests(){ return apiRequest('/requests'); },
  createRequest(payload){ return apiRequest('/requests', { method:'POST', body: payload }); },
  updateRequestStatus(id, status){
    return apiRequest(`/requests/${id}/status`, { method:'PATCH', body:{ status } });
  }
};

function showToast(message, type = ''){
  let toast = document.querySelector('.toast');
  if (!toast){
    toast = document.createElement('div');
    toast.className = 'toast';
    document.body.appendChild(toast);
  }
  toast.textContent = message;
  toast.className = `toast show ${type}`;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => toast.classList.remove('show'), 3200);
}
