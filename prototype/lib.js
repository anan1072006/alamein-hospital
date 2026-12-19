// Shared layout for the clickable HTML prototype.
const NAV = {
  PATIENT: [
    ['patient-dashboard.html', 'Dashboard'],
    ['patient-book.html', 'Book a queue slot'],
    ['patient-ticket.html', 'My ticket'],
    ['patient-feedback.html', 'Give feedback'],
    ['patient-complaints.html', 'My complaints'],
    ['patient-history.html', 'Consultation history'],
    ['patient-documents.html', 'My documents'],
    ['patient-notifications.html', 'Notifications']
  ],
  RECEPTIONIST: [
    ['reception-desk.html', 'Desk overview'],
    ['reception-walkin.html', 'Walk-in registration'],
    ['reception-queue.html', 'Queue board'],
    ['reception-cash.html', 'Cash desk'],
    ['reception-terminals.html', 'Terminals'],
    ['reception-shift-report.html', 'Shift report']
  ],
  DOCTOR: [['doctor-queue.html', 'My queue']],
  MANAGER: [
    ['manager-dashboard.html', 'Analytics dashboard'],
    ['manager-feedback.html', 'Feedback report'],
    ['manager-complaints.html', 'Complaints'],
    ['manager-actions.html', 'Improvement actions'],
    ['manager-roster.html', 'Rosters'],
    ['manager-safety.html', 'Safety audits']
  ],
  ADMIN: [
    ['admin-overview.html', 'Platform overview'],
    ['admin-users.html', 'User accounts']
  ]
};

const ALL = [
  ['index.html', 'Start'],
  ['login.html', 'Sign in'],
  ['register.html', 'Register + OTP'],
  ['patient-dashboard.html', 'Patient'],
  ['patient-book.html', 'Booking'],
  ['patient-ticket.html', 'Ticket'],
  ['patient-pay.html', 'Payment'],
  ['patient-feedback.html', 'Feedback'],
  ['patient-complaints.html', 'Complaints'],
  ['patient-complaint-detail.html', 'Complaint status'],
  ['reception-desk.html', 'Reception'],
  ['reception-walkin.html', 'Walk-in'],
  ['reception-queue.html', 'Queue'],
  ['reception-cash.html', 'Cash desk'],
  ['doctor-queue.html', 'Doctor'],
  ['manager-dashboard.html', 'Manager'],
  ['manager-feedback.html', 'Report'],
  ['manager-complaints.html', 'Complaints mgmt'],
  ['manager-actions.html', 'Actions'],
  ['admin-overview.html', 'Admin'],
  ['admin-users.html', 'Users'],
  ['reception-terminals.html', 'Terminals'],
  ['reception-shift-report.html', 'Shift report'],
  ['patient-documents.html', 'Documents'],
  ['patient-notifications.html', 'Notifications'],
  ['patient-history.html', 'History'],
  ['manager-roster.html', 'Rosters'],
  ['manager-safety.html', 'Safety'],
  ['forgot.html', 'Password recovery'],
  ['reset.html', 'New password']
];

function shell({ file, title, role, who, roleLabel, body, note }) {
  const nav = role ? NAV[role] : [];
  const map = ALL.map(([f, label]) => `<a href="${f}" class="${f === file ? 'here' : ''}">${label}</a>`).join('');
  const navHtml = nav.length
    ? `<aside class="sidebar" style="height:auto;position:static;border-radius:0">
        <div class="brand"><span class="dot">✚</span><span>Alamein Hospital</span></div>
        <div class="who"><b>${who ?? 'Demo user'}</b>${roleLabel ?? role}</div>
        <nav class="nav">${nav
          .map(
            ([href, label]) =>
              `<a href="${href}" class="${href === file ? 'active' : ''}">${label}</a>`
          )
          .join('')}</nav>
        <div class="foot"><a class="btn secondary small block" href="login.html">Sign out</a></div>
      </aside>`
    : '';

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Alamein Hospital prototype</title>
<link rel="stylesheet" href="style.css">
</head>
<body>
<div class="proto-bar">
  <b>Alamein Hospital · clickable prototype</b>
  <span>${title}</span>
  <span style="margin-left:auto;display:flex;gap:12px;align-items:center">
    <button id="themeToggle" type="button" style="border:1px solid #2b4566;background:transparent;color:#c3d2e2;border-radius:999px;padding:4px 12px;font:inherit;font-size:11.5px;cursor:pointer">Dark mode</button>
    <a href="index.html">All screens</a>
  </span>
</div>
<div class="proto-map">${map}</div>
<div class="app" style="grid-template-columns:${nav.length ? '248px 1fr' : '1fr'};min-height:auto">
  ${navHtml}
  <main class="main">
    ${note ? `<div class="proto-note">${note}</div>` : ''}
    ${body}
  </main>
</div>
<script>
  // Same cookie name as the app: the prototype remembers the choice per browser.
  (function () {
    var root = document.documentElement;
    var saved = null;
    try { saved = localStorage.getItem('alamein-theme'); } catch (e) {}
    if (saved === 'dark') root.setAttribute('data-theme', 'dark');
    var btn = document.getElementById('themeToggle');
    function label() {
      btn.textContent = root.getAttribute('data-theme') === 'dark' ? 'Light mode' : 'Dark mode';
    }
    label();
    btn.addEventListener('click', function () {
      var next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      root.setAttribute('data-theme', next);
      try { localStorage.setItem('alamein-theme', next); } catch (e) {}
      label();
    });
  })();
</script>
</body>
</html>`;
}

module.exports = { shell, NAV, ALL };
