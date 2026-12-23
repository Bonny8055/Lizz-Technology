(function () {
  const session = LizzAuth.requireAuth('Login.html');
  if (!session) return;

  const OPS_KEY = 'lizz_portal_ops_v1';
  const QUOTE_ITEMS_KEY = 'lizz_quotation_items_v1';
  const QUOTE_META_KEY = 'lizz_quotation_meta_v1';

  const DEFAULT_DATA = {
    company: {
      name: 'LIZZ Technologies',
      regNo: '36CEEPJ1029J1ZN',
      proprietor: 'Tammali Bhanu Prakash',
      phone: '+91 9346145612',
      address: 'Jayanilayam, Venkataramanacolony, Mahabubnagar, Telangana, 509001'
    },
    quotes: [
      {
        id: 'q_seed_1',
        no: 'lizz/2026/003',
        client: 'RPF Training Centre, Moula-Ali',
        title: 'Virtualab Budget Estimation',
        amount: 0,
        date: '26/11/2026',
        status: 'Draft'
      }
    ],
    tasks: [
      {
        id: 't_seed_1',
        title: 'Finalize Virtualab hardware quotation & send PDF',
        area: 'Sales & Quotes',
        assignee: 'Bhanu Prakash',
        priority: 'High',
        status: 'In Progress'
      },
      {
        id: 't_seed_2',
        title: 'Set up robot-to-VR WebSocket telemetry prototype',
        area: 'Robotics',
        assignee: 'Lead Developer',
        priority: 'High',
        status: 'Todo'
      },
      {
        id: 't_seed_3',
        title: 'Update Journey Gallery images and mobile layout',
        area: 'VR Simulations',
        assignee: 'Lead Developer',
        priority: 'Medium',
        status: 'Todo'
      },
      {
        id: 't_seed_4',
        title: 'Prepare waitlist form backend integration',
        area: 'Operations',
        assignee: 'Bhanu Prakash',
        priority: 'Low',
        status: 'Done'
      }
    ],
    projects: [
      {
        id: 'p_1',
        name: 'Foundation & Research',
        phase: 'Phase 1 · 2025–26',
        status: 'In Progress',
        progress: 65,
        desc: 'Core AI agent architecture, robot-to-virtual protocols, VR simulation engine.'
      },
      {
        id: 'p_2',
        name: 'Portal Beta Launch',
        phase: 'Phase 2 · 2026',
        status: 'Coming Soon',
        progress: 25,
        desc: 'First unified interface connecting VR environments to real-world robots.'
      },
      {
        id: 'p_3',
        name: 'AI Agent Ecosystem',
        phase: 'Phase 3 · 2027',
        status: 'Planned',
        progress: 10,
        desc: 'Marketplace to deploy, customize, and share cross-reality AI agents.'
      },
      {
        id: 'p_4',
        name: 'The Complete Metaverse',
        phase: 'Phase 4 · 2028+',
        status: 'Planned',
        progress: 5,
        desc: 'Fully operational bridge uniting physical robotics and virtual worlds.'
      }
    ],
    clients: [
      {
        id: 'c_seed_1',
        name: 'RPF Training Centre',
        type: 'Client',
        contact: 'The Principal, Moula-Ali',
        stage: 'Proposal Sent',
        notes: 'Hyderabad, Telangana — Virtualab budget estimation.'
      }
    ],
    notes: [
      {
        id: 'n_seed_1',
        title: 'Quotation Checklist',
        tag: 'Finance',
        body: 'Verify unit prices with hardware vendors before converting draft quotation to final invoice. Standard payment: 50% advance, 50% on delivery.',
        updatedAt: '2026-12-23'
      },
      {
        id: 'n_seed_2',
        title: 'Portal Security Reminder',
        tag: 'Engineering',
        body: 'Move login authentication and internal ops storage to a backend database before onboarding external partners.',
        updatedAt: '2026-12-23'
      }
    ],
    activity: [
      {
        text: 'Internal operations hub initialized for LIZZ Technologies.',
        time: new Date().toLocaleString('en-IN')
      }
    ]
  };

  let state = loadState();
  let taskFilter = 'All';
  let toastTimer = null;

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function loadState() {
    const saved = safeParse(localStorage.getItem(OPS_KEY), null);
    if (!saved || typeof saved !== 'object') {
      const initial = clone(DEFAULT_DATA);
      localStorage.setItem(OPS_KEY, JSON.stringify(initial));
      return initial;
    }
    return {
      company: Object.assign({}, DEFAULT_DATA.company, saved.company || {}),
      quotes: Array.isArray(saved.quotes) ? saved.quotes : [],
      tasks: Array.isArray(saved.tasks) ? saved.tasks : [],
      projects: Array.isArray(saved.projects) ? saved.projects : [],
      clients: Array.isArray(saved.clients) ? saved.clients : [],
      notes: Array.isArray(saved.notes) ? saved.notes : [],
      activity: Array.isArray(saved.activity) ? saved.activity : []
    };
  }

  function saveState() {
    localStorage.setItem(OPS_KEY, JSON.stringify(state));
  }

  function logActivity(text) {
    state.activity.unshift({
      text,
      time: new Date().toLocaleString('en-IN', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit'
      })
    });
    state.activity = state.activity.slice(0, 12);
    saveState();
  }

  function formatINR(value) {
    const num = Number(value) || 0;
    const hasDecimals = Math.abs(num % 1) > 0.0001;
    return '₹ ' + num.toLocaleString('en-IN', {
      minimumFractionDigits: hasDecimals ? 2 : 0,
      maximumFractionDigits: 2
    });
  }

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function showToast(msg) {
    const toast = document.getElementById('toast');
    toast.textContent = msg;
    toast.classList.add('show');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2600);
  }

  function getLiveQuoteDraft() {
    const items = safeParse(localStorage.getItem(QUOTE_ITEMS_KEY), []);
    const meta = safeParse(localStorage.getItem(QUOTE_META_KEY), null);
    const list = Array.isArray(items) ? items : [];
    const total = list.reduce((sum, item) => {
      const qty = Number(item.qty) || 0;
      const price = Number(item.unitPrice != null ? item.unitPrice : item.price) || 0;
      return sum + qty * price;
    }, 0);
    return { items: list, meta, total };
  }

  function statusBadgeClass(status) {
    const s = String(status || '').toLowerCase();
    if (s === 'done' || s === 'paid' || s === 'approved' || s === 'completed' || s === 'active') return 'badge-green';
    if (s === 'in progress' || s === 'sent' || s === 'proposal sent') return 'badge-cyan';
    if (s === 'high' || s === 'follow up') return 'badge-red';
    if (s === 'medium' || s === 'coming soon' || s === 'draft') return 'badge-amber';
    if (s === 'low' || s === 'planned' || s === 'todo' || s === 'new') return 'badge-purple';
    return 'badge-muted';
  }

  // Hydrate header user info
  document.getElementById('userName').textContent = session.name;
  document.getElementById('userRole').textContent = session.role;
  document.getElementById('userAvatar').textContent = (session.name || 'U').charAt(0).toUpperCase();

  // Navigation Tabs
  const tabMeta = {
    overview: ['Overview', 'LIZZ Technologies — Internal Command Center'],
    quotations: ['Quotations', 'Manage estimates & sync with the Quotation Builder'],
    tasks: ['Tasks & Operations', 'Track daily engineering, robotics & business work'],
    projects: ['Projects & Roadmap', 'Update LIZZ build milestones and completion progress'],
    clients: ['Clients & Leads', 'Track customers, partners, investors & outreach'],
    notes: ['Internal Notes', 'Company scratchpad, specs & meeting summaries'],
    team: ['Team & Access', 'Manage Owner and Developer portal credentials'],
    settings: ['Settings', 'Company profile, JSON backups & data controls']
  };

  const sidebar = document.getElementById('sidebar');
  const backdrop = document.getElementById('sidebarBackdrop');

  function closeMobileSidebar() {
    sidebar.classList.remove('open');
    backdrop.classList.remove('show');
  }

  function switchTab(tabId) {
    if (!tabMeta[tabId]) return;
    document.querySelectorAll('.side-link[data-tab]').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tabId);
    });
    document.querySelectorAll('.tab-panel').forEach((panel) => {
      panel.classList.toggle('active', panel.id === 'tab-' + tabId);
    });
    document.getElementById('topbarTitle').textContent = tabMeta[tabId][0];
    document.getElementById('topbarSub').textContent = tabMeta[tabId][1];
    closeMobileSidebar();
    renderAll();
  }

  document.querySelectorAll('.side-link[data-tab]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.tab));
  });

  document.querySelectorAll('[data-jump]').forEach((btn) => {
    btn.addEventListener('click', () => switchTab(btn.dataset.jump));
  });

  document.getElementById('mobileMenuBtn').addEventListener('click', () => {
    sidebar.classList.toggle('open');
    backdrop.classList.toggle('show');
  });
  backdrop.addEventListener('click', closeMobileSidebar);

  document.getElementById('logoutBtn').addEventListener('click', () => {
    LizzAuth.logout();
    window.location.replace('Login.html');
  });

  // Renderers
  function renderOverview() {
    const draft = getLiveQuoteDraft();
    const totalQuotesValue = state.quotes.reduce((sum, q) => sum + (Number(q.amount) || 0), 0);
    const openTasks = state.tasks.filter((t) => t.status !== 'Done');
    const doneTasks = state.tasks.length - openTasks.length;
    const users = LizzAuth.getUsers();

    document.getElementById('statLiveQuoteTotal').textContent = formatINR(draft.total);
    document.getElementById('statLiveQuoteMeta').textContent =
      draft.items.length + (draft.items.length === 1 ? ' item' : ' items') + ' in builder';
    document.getElementById('statQuoteCount').textContent = state.quotes.length;
    document.getElementById('statQuotePipeline').textContent = formatINR(totalQuotesValue) + ' registered value';
    document.getElementById('statOpenTasks').textContent = openTasks.length;
    document.getElementById('statDoneTasks').textContent = doneTasks + ' completed';
    document.getElementById('statClientsTeam').textContent = state.clients.length + ' / ' + users.length;

    document.getElementById('navQuoteCount').textContent = state.quotes.length;
    document.getElementById('navTaskCount').textContent = openTasks.length;

    const overviewTasksBody = document.getElementById('overviewTasksBody');
    const topTasks = openTasks.slice(0, 5);
    if (topTasks.length === 0) {
      overviewTasksBody.innerHTML = '<tr><td colspan="3" class="empty-state">All tasks completed.</td></tr>';
    } else {
      overviewTasksBody.innerHTML = topTasks.map((t) => (
        '<tr>' +
          '<td><strong>' + escapeHtml(t.title) + '</strong></td>' +
          '<td><span style="color:var(--muted);">' + escapeHtml(t.area) + '</span></td>' +
          '<td><span class="badge ' + statusBadgeClass(t.status) + '">' + escapeHtml(t.status) + '</span></td>' +
        '</tr>'
      )).join('');
    }

    const activityList = document.getElementById('activityList');
    if (state.activity.length === 0) {
      activityList.innerHTML = '<div class="empty-state">No recent activity yet.</div>';
    } else {
      activityList.innerHTML = state.activity.slice(0, 6).map((a) => (
        '<div class="activity-item">' +
          '<div class="activity-dot"></div>' +
          '<div><div>' + escapeHtml(a.text) + '</div><div class="activity-time">' + escapeHtml(a.time) + '</div></div>' +
        '</div>'
      )).join('');
    }
  }

  function renderQuotations() {
    const draft = getLiveQuoteDraft();
    const heading = document.getElementById('liveQuoteHeading');
    const details = document.getElementById('liveQuoteDetails');

    if (draft.meta && draft.items.length > 0) {
      heading.textContent = (draft.meta.quoteNo || 'Draft') + ' — ' + (draft.meta.docTitle || 'Quotation') + ' (' + formatINR(draft.total) + ')';
      details.textContent = draft.items.length + ' line item(s) · Client: ' + (draft.meta.toAddress || '').split('\n')[0];
    } else if (draft.meta) {
      heading.textContent = (draft.meta.quoteNo || 'Draft') + ' — ' + (draft.meta.docTitle || 'Quotation');
      details.textContent = '0 line items added yet. Open the Quotation Builder to add products.';
    } else {
      heading.textContent = 'No active draft saved yet';
      details.textContent = 'Open the Quotation Builder to create or print an official LIZZ estimate.';
    }

    const body = document.getElementById('quotesTableBody');
    if (state.quotes.length === 0) {
      body.innerHTML = '<tr><td colspan="7" class="empty-state">No quotation records yet.</td></tr>';
      return;
    }

    body.innerHTML = state.quotes.map((q) => (
      '<tr>' +
        '<td><strong>' + escapeHtml(q.no) + '</strong></td>' +
        '<td>' + escapeHtml(q.client) + '</td>' +
        '<td style="color:var(--muted);">' + escapeHtml(q.title) + '</td>' +
        '<td><strong>' + formatINR(q.amount) + '</strong></td>' +
        '<td style="color:var(--dim);">' + escapeHtml(q.date) + '</td>' +
        '<td><span class="badge ' + statusBadgeClass(q.status) + '">' + escapeHtml(q.status) + '</span></td>' +
        '<td><div class="row-actions">' +
          '<button class="btn btn-secondary btn-sm" data-quote-cycle="' + escapeHtml(q.id) + '">Next Status</button>' +
          '<button class="btn btn-danger btn-sm" data-quote-del="' + escapeHtml(q.id) + '">Delete</button>' +
        '</div></td>' +
      '</tr>'
    )).join('');

    body.querySelectorAll('[data-quote-cycle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const order = ['Draft', 'Sent', 'Approved', 'Paid'];
        const q = state.quotes.find((item) => item.id === btn.dataset.quoteCycle);
        if (!q) return;
        q.status = order[(order.indexOf(q.status) + 1) % order.length];
        logActivity('Quotation ' + q.no + ' marked as ' + q.status + '.');
        renderAll();
        showToast('Status updated to ' + q.status);
      });
    });

    body.querySelectorAll('[data-quote-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.quoteDel;
        const target = state.quotes.find((item) => item.id === id);
        state.quotes = state.quotes.filter((item) => item.id !== id);
        if (target) logActivity('Removed quotation ' + target.no + '.');
        saveState();
        renderAll();
        showToast('Quotation record removed.');
      });
    });
  }

  function renderTasks() {
    const body = document.getElementById('tasksTableBody');
    const filtered = state.tasks.filter((t) => taskFilter === 'All' || t.status === taskFilter);

    if (filtered.length === 0) {
      body.innerHTML = '<tr><td colspan="6" class="empty-state">No tasks in this view.</td></tr>';
      return;
    }

    body.innerHTML = filtered.map((t) => (
      '<tr>' +
        '<td><strong>' + escapeHtml(t.title) + '</strong></td>' +
        '<td style="color:var(--muted);">' + escapeHtml(t.area) + '</td>' +
        '<td style="color:var(--muted);">' + escapeHtml(t.assignee || 'Unassigned') + '</td>' +
        '<td><span class="badge ' + statusBadgeClass(t.priority) + '">' + escapeHtml(t.priority) + '</span></td>' +
        '<td><span class="badge ' + statusBadgeClass(t.status) + '">' + escapeHtml(t.status) + '</span></td>' +
        '<td><div class="row-actions">' +
          '<button class="btn btn-secondary btn-sm" data-task-cycle="' + escapeHtml(t.id) + '">Advance</button>' +
          '<button class="btn btn-danger btn-sm" data-task-del="' + escapeHtml(t.id) + '">Delete</button>' +
        '</div></td>' +
      '</tr>'
    )).join('');

    body.querySelectorAll('[data-task-cycle]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const order = ['Todo', 'In Progress', 'Done'];
        const t = state.tasks.find((item) => item.id === btn.dataset.taskCycle);
        if (!t) return;
        t.status = order[(order.indexOf(t.status) + 1) % order.length];
        logActivity('Task "' + t.title + '" moved to ' + t.status + '.');
        renderAll();
        showToast('Task moved to ' + t.status);
      });
    });

    body.querySelectorAll('[data-task-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.taskDel;
        state.tasks = state.tasks.filter((item) => item.id !== id);
        logActivity('Deleted a task.');
        saveState();
        renderAll();
        showToast('Task deleted.');
      });
    });
  }

  function renderProjects() {
    const grid = document.getElementById('projectsGrid');
    if (state.projects.length === 0) {
      grid.innerHTML = '<div class="empty-state">No projects added yet.</div>';
      return;
    }

    grid.innerHTML = state.projects.map((p) => (
      '<article class="project-card">' +
        '<div class="project-top">' +
          '<div>' +
            '<div style="font-size:0.7rem; text-transform:uppercase; letter-spacing:0.1em; color:var(--accent2); font-weight:700;">' + escapeHtml(p.phase) + '</div>' +
            '<div class="project-title" style="margin-top:0.2rem;">' + escapeHtml(p.name) + '</div>' +
          '</div>' +
          '<span class="badge ' + statusBadgeClass(p.status) + '">' + escapeHtml(p.status) + '</span>' +
        '</div>' +
        '<p class="project-desc">' + escapeHtml(p.desc || 'No description provided.') + '</p>' +
        '<div>' +
          '<div style="display:flex; justify-content:space-between; font-size:0.76rem; color:var(--muted); margin-bottom:0.35rem;">' +
            '<span>Progress</span><strong data-proj-pct="' + escapeHtml(p.id) + '">' + Number(p.progress || 0) + '%</strong>' +
          '</div>' +
          '<div class="progress-track"><div class="progress-fill" data-proj-bar="' + escapeHtml(p.id) + '" style="width:' + Number(p.progress || 0) + '%;"></div></div>' +
        '</div>' +
        '<div class="range-row">' +
          '<input type="range" min="0" max="100" value="' + Number(p.progress || 0) + '" data-proj-range="' + escapeHtml(p.id) + '" />' +
          '<button class="btn btn-danger btn-sm" data-proj-del="' + escapeHtml(p.id) + '">Remove</button>' +
        '</div>' +
      '</article>'
    )).join('');

    grid.querySelectorAll('[data-proj-range]').forEach((input) => {
      input.addEventListener('input', () => {
        const id = input.dataset.projRange;
        const pct = Number(input.value) || 0;
        const p = state.projects.find((item) => item.id === id);
        if (!p) return;
        p.progress = pct;
        if (pct === 100) p.status = 'Completed';
        else if (pct > 0 && p.status === 'Completed') p.status = 'In Progress';
        const label = grid.querySelector('[data-proj-pct="' + id + '"]');
        const bar = grid.querySelector('[data-proj-bar="' + id + '"]');
        if (label) label.textContent = pct + '%';
        if (bar) bar.style.width = pct + '%';
        saveState();
      });
    });

    grid.querySelectorAll('[data-proj-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.projects = state.projects.filter((item) => item.id !== btn.dataset.projDel);
        logActivity('Removed a roadmap project.');
        saveState();
        renderAll();
        showToast('Project removed.');
      });
    });
  }

  function renderClients() {
    const body = document.getElementById('clientsTableBody');
    if (state.clients.length === 0) {
      body.innerHTML = '<tr><td colspan="6" class="empty-state">No clients or leads added yet.</td></tr>';
      return;
    }

    body.innerHTML = state.clients.map((c) => (
      '<tr>' +
        '<td><strong>' + escapeHtml(c.name) + '</strong></td>' +
        '<td><span class="badge badge-muted">' + escapeHtml(c.type) + '</span></td>' +
        '<td style="color:var(--muted);">' + escapeHtml(c.contact || '—') + '</td>' +
        '<td><span class="badge ' + statusBadgeClass(c.stage) + '">' + escapeHtml(c.stage) + '</span></td>' +
        '<td style="color:var(--dim);">' + escapeHtml(c.notes || '—') + '</td>' +
        '<td><button class="btn btn-danger btn-sm" data-client-del="' + escapeHtml(c.id) + '">Delete</button></td>' +
      '</tr>'
    )).join('');

    body.querySelectorAll('[data-client-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.clients = state.clients.filter((item) => item.id !== btn.dataset.clientDel);
        logActivity('Removed a client/lead entry.');
        saveState();
        renderAll();
        showToast('Entry deleted.');
      });
    });
  }

  function renderNotes() {
    const grid = document.getElementById('notesGrid');
    if (state.notes.length === 0) {
      grid.innerHTML = '<div class="empty-state">No internal notes yet.</div>';
      return;
    }

    grid.innerHTML = state.notes.map((n) => (
      '<article class="note-card">' +
        '<div class="note-card-head">' +
          '<h4>' + escapeHtml(n.title) + '</h4>' +
          '<span class="badge badge-purple">' + escapeHtml(n.tag) + '</span>' +
        '</div>' +
        '<p>' + escapeHtml(n.body) + '</p>' +
        '<div class="note-meta">' +
          '<span>' + escapeHtml(n.updatedAt || '') + '</span>' +
          '<button class="btn btn-danger btn-sm" data-note-del="' + escapeHtml(n.id) + '">Delete</button>' +
        '</div>' +
      '</article>'
    )).join('');

    grid.querySelectorAll('[data-note-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.notes = state.notes.filter((item) => item.id !== btn.dataset.noteDel);
        logActivity('Deleted an internal note.');
        saveState();
        renderAll();
        showToast('Note deleted.');
      });
    });
  }

  function renderTeam() {
    const isOwner = session.role === 'Owner';
    const addUserCard = document.getElementById('addUserCard');
    addUserCard.style.opacity = isOwner ? '1' : '0.65';
    addUserCard.querySelectorAll('input, select, button').forEach((el) => {
      el.disabled = !isOwner;
    });

    const body = document.getElementById('teamTableBody');
    const users = LizzAuth.getUsers();
    body.innerHTML = users.map((u) => {
      const canRemove = isOwner && u.id !== session.userId;
      return (
        '<tr>' +
          '<td><strong>' + escapeHtml(u.name) + '</strong>' + (u.id === session.userId ? ' <span style="font-size:0.72rem;color:var(--accent2);">(You)</span>' : '') + '</td>' +
          '<td><code>' + escapeHtml(u.username) + '</code></td>' +
          '<td style="color:var(--muted);">' + escapeHtml(u.email) + '</td>' +
          '<td><span class="badge ' + (u.role === 'Owner' ? 'badge-cyan' : 'badge-purple') + '">' + escapeHtml(u.role) + '</span></td>' +
          '<td style="color:var(--dim);">' + escapeHtml(u.createdAt || '—') + '</td>' +
          '<td>' + (canRemove
            ? '<button class="btn btn-danger btn-sm" data-user-del="' + escapeHtml(u.id) + '">Remove</button>'
            : '<span style="font-size:0.75rem;color:var(--dim);">—</span>') + '</td>' +
        '</tr>'
      );
    }).join('');

    body.querySelectorAll('[data-user-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const res = LizzAuth.removeUser(btn.dataset.userDel, session.userId);
        if (!res.ok) {
          showToast(res.error);
          return;
        }
        logActivity('Removed a portal member account.');
        renderAll();
        showToast('Account removed.');
      });
    });
  }

  function renderSettings() {
    document.getElementById('coName').value = state.company.name || '';
    document.getElementById('coReg').value = state.company.regNo || '';
    document.getElementById('coProprietor').value = state.company.proprietor || '';
    document.getElementById('coPhone').value = state.company.phone || '';
    document.getElementById('coAddress').value = state.company.address || '';
  }

  function renderAll() {
    renderOverview();
    renderQuotations();
    renderTasks();
    renderProjects();
    renderClients();
    renderNotes();
    renderTeam();
    renderSettings();
  }

  // Event Handlers
  document.getElementById('syncQuoteToRegisterBtn').addEventListener('click', () => {
    const draft = getLiveQuoteDraft();
    if (!draft.meta) {
      showToast('No quotation draft found in builder yet.');
      return;
    }
    const no = draft.meta.quoteNo || 'lizz/draft';
    const existing = state.quotes.find((q) => q.no === no);
    const client = (draft.meta.toAddress || draft.meta.toTitle || 'Client').split('\n')[0];
    if (existing) {
      existing.amount = draft.total;
      existing.client = client;
      existing.title = draft.meta.docTitle || existing.title;
      existing.date = draft.meta.quoteDate || existing.date;
      logActivity('Synced live quotation ' + no + ' (' + formatINR(draft.total) + ').');
    } else {
      state.quotes.unshift({
        id: 'q_' + Date.now(),
        no,
        client,
        title: draft.meta.docTitle || 'Quotation',
        amount: draft.total,
        date: draft.meta.quoteDate || new Date().toLocaleDateString('en-GB'),
        status: 'Draft'
      });
      logActivity('Saved quotation draft ' + no + ' to register.');
    }
    saveState();
    renderAll();
    showToast('Synced draft ' + no + ' to register.');
  });

  document.getElementById('quoteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const record = {
      id: 'q_' + Date.now(),
      no: document.getElementById('qNo').value.trim(),
      client: document.getElementById('qClient').value.trim(),
      title: document.getElementById('qTitle').value.trim(),
      amount: Number(document.getElementById('qAmount').value) || 0,
      date: new Date().toLocaleDateString('en-GB'),
      status: document.getElementById('qStatus').value
    };
    state.quotes.unshift(record);
    logActivity('Added quotation ' + record.no + ' for ' + record.client + '.');
    e.target.reset();
    renderAll();
    showToast('Quotation added.');
  });

  document.getElementById('taskForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const task = {
      id: 't_' + Date.now(),
      title: document.getElementById('tTitle').value.trim(),
      area: document.getElementById('tArea').value,
      priority: document.getElementById('tPriority').value,
      assignee: document.getElementById('tOwner').value.trim() || session.name,
      status: 'Todo'
    };
    state.tasks.unshift(task);
    logActivity('Created task: ' + task.title);
    e.target.reset();
    renderAll();
    showToast('Task created.');
  });

  document.querySelectorAll('#taskFilters .pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('#taskFilters .pill').forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      taskFilter = pill.dataset.filter;
      renderTasks();
    });
  });

  document.getElementById('projectForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const proj = {
      id: 'p_' + Date.now(),
      name: document.getElementById('pName').value.trim(),
      phase: document.getElementById('pPhase').value.trim(),
      status: document.getElementById('pStatus').value,
      desc: document.getElementById('pDesc').value.trim(),
      progress: document.getElementById('pStatus').value === 'Completed' ? 100 : 10
    };
    state.projects.push(proj);
    logActivity('Added project: ' + proj.name);
    e.target.reset();
    renderAll();
    showToast('Project added.');
  });

  document.getElementById('clientForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const client = {
      id: 'c_' + Date.now(),
      name: document.getElementById('cName').value.trim(),
      type: document.getElementById('cType').value,
      contact: document.getElementById('cContact').value.trim(),
      stage: document.getElementById('cStage').value,
      notes: document.getElementById('cNotes').value.trim()
    };
    state.clients.unshift(client);
    logActivity('Added ' + client.type.toLowerCase() + ': ' + client.name);
    e.target.reset();
    renderAll();
    showToast('Client/lead added.');
  });

  document.getElementById('noteForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const note = {
      id: 'n_' + Date.now(),
      title: document.getElementById('nTitle').value.trim(),
      tag: document.getElementById('nTag').value,
      body: document.getElementById('nBody').value.trim(),
      updatedAt: new Date().toISOString().slice(0, 10)
    };
    state.notes.unshift(note);
    logActivity('Saved internal note: ' + note.title);
    e.target.reset();
    renderAll();
    showToast('Note saved.');
  });

  document.getElementById('changePwForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const pw1 = document.getElementById('newPw').value;
    const pw2 = document.getElementById('confirmPw').value;
    if (pw1 !== pw2) {
      showToast('Passwords do not match.');
      return;
    }
    const res = LizzAuth.updatePassword(session.userId, pw1);
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    e.target.reset();
    logActivity('Updated password for ' + session.username + '.');
    renderAll();
    showToast('Password updated.');
  });

  document.getElementById('addUserForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const res = LizzAuth.addUser({
      name: document.getElementById('uName').value,
      username: document.getElementById('uUsername').value,
      email: document.getElementById('uEmail').value,
      password: document.getElementById('uPassword').value,
      role: document.getElementById('uRole').value
    });
    if (!res.ok) {
      showToast(res.error);
      return;
    }
    e.target.reset();
    logActivity('Added portal account: ' + res.user.username + ' (' + res.user.role + ').');
    renderAll();
    showToast('Account added.');
  });

  document.getElementById('companyForm').addEventListener('submit', (e) => {
    e.preventDefault();
    state.company = {
      name: document.getElementById('coName').value.trim(),
      regNo: document.getElementById('coReg').value.trim(),
      proprietor: document.getElementById('coProprietor').value.trim(),
      phone: document.getElementById('coPhone').value.trim(),
      address: document.getElementById('coAddress').value.trim()
    };
    logActivity('Updated company profile settings.');
    saveState();
    renderAll();
    showToast('Company profile saved.');
  });

  document.getElementById('exportDataBtn').addEventListener('click', () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      ops: state,
      quotationItems: safeParse(localStorage.getItem(QUOTE_ITEMS_KEY), []),
      quotationMeta: safeParse(localStorage.getItem(QUOTE_META_KEY), null)
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'lizz-operations-backup-' + new Date().toISOString().slice(0, 10) + '.json';
    a.click();
    URL.revokeObjectURL(url);
    showToast('Backup exported.');
  });

  document.getElementById('importDataInput').addEventListener('change', (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (parsed && parsed.ops) {
          localStorage.setItem(OPS_KEY, JSON.stringify(parsed.ops));
          if (Array.isArray(parsed.quotationItems)) {
            localStorage.setItem(QUOTE_ITEMS_KEY, JSON.stringify(parsed.quotationItems));
          }
          if (parsed.quotationMeta) {
            localStorage.setItem(QUOTE_META_KEY, JSON.stringify(parsed.quotationMeta));
          }
          state = loadState();
          renderAll();
          showToast('Backup imported successfully.');
        } else {
          showToast('Invalid backup file format.');
        }
      } catch (err) {
        showToast('Could not parse backup JSON.');
      }
      e.target.value = '';
    };
    reader.readAsText(file);
  });

  document.getElementById('resetDataBtn').addEventListener('click', () => {
    if (!confirm('Reset operations dashboard back to default demo data? Your quotation builder data will stay intact.')) {
      return;
    }
    state = clone(DEFAULT_DATA);
    saveState();
    renderAll();
    showToast('Demo data restored.');
  });

  renderAll();
})();
