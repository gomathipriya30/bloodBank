/**
 * Renders the sidebar into #sidebarMount and wires up the logout link.
 * Expects body[data-page] to mark the active nav item, e.g. data-page="dashboard".
 */
(function(){
  Auth.requireAuth();
  const user = Auth.getUser() || {};
  const page = document.body.dataset.page || '';

  const initials = (user.fullName || 'U')
    .split(' ')
    .map(s => s[0])
    .slice(0,2)
    .join('')
    .toUpperCase();

  const links = [
    { key:'dashboard', href:'dashboard.html', label:'Overview', icon:'grid' },
    { key:'inventory',  href:'inventory.html', label:'Blood Inventory', icon:'drop' },
    { key:'donors',     href:'donors.html',    label:'Donors', icon:'users' },
    { key:'requests',   href:'requests.html',  label:'Requests', icon:'clipboard' },
  ];

  const icons = {
    grid: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="3" y="3" width="8" height="8" rx="1.5"/><rect x="13" y="3" width="8" height="8" rx="1.5"/><rect x="3" y="13" width="8" height="8" rx="1.5"/><rect x="13" y="13" width="8" height="8" rx="1.5"/></svg>',
    drop: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M12 2s7 8.5 7 13a7 7 0 1 1-14 0c0-4.5 7-13 7-13Z"/></svg>',
    users: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="9" cy="8" r="3.2"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17.5" cy="8.5" r="2.6"/><path d="M15.5 14.2c2.8.4 5 2.5 5 5.8"/></svg>',
    clipboard: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="5" y="4" width="14" height="17" rx="2"/><rect x="8.5" y="2" width="7" height="4" rx="1"/><path d="M8.5 12h7M8.5 16h7"/></svg>'
  };

  const navHtml = links.map(l => `
    <a class="nav-link ${page === l.key ? 'active' : ''}" href="${l.href}">
      ${icons[l.icon]}<span>${l.label}</span>
    </a>`).join('');

  const sidebar = document.createElement('aside');
  sidebar.className = 'sidebar';
  sidebar.innerHTML = `
    <div class="brand-mark">
      <svg class="drop" viewBox="0 0 24 28" fill="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M12 1C12 1 3 12.5 3 18.5C3 23.7467 7.02944 26.9 12 26.9C16.9706 26.9 21 23.7467 21 18.5C21 12.5 12 1 12 1Z" fill="#A61C3C" stroke="#C9A227" stroke-width="0.5"/>
      </svg>
      LifeLine
    </div>
    <nav class="nav-group-label">Main</nav>
    ${navHtml}
    <div class="sidebar-foot">
      <div class="sidebar-user">
        <div class="avatar">${initials}</div>
        <div class="who">
          <div class="name">${user.fullName || 'User'}</div>
          <div class="role">${(user.role || '').toLowerCase()}</div>
        </div>
      </div>
      <a href="#" class="logout-link" id="logoutLink">Sign out</a>
    </div>
  `;

  const mount = document.getElementById('sidebarMount');
  mount.replaceWith(sidebar);

  document.getElementById('logoutLink').addEventListener('click', (e) => {
    e.preventDefault();
    Auth.logout();
  });
})();
