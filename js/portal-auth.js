/*
 * LIZZ Technologies — Portal Auth Helper (Client-Side Prototype)
 * Note: For production security, replace localStorage auth with a real backend API.
 */
(function (global) {
  const USERS_KEY = 'lizz_portal_users_v1';
  const SESSION_KEY = 'lizz_portal_session_v1';

  const DEFAULT_USERS = [
    {
      id: 'usr_owner',
      name: 'Bhanu Prakash',
      username: 'owner',
      email: 'owner@lizztech.in',
      password: 'Lizz@2026',
      role: 'Owner',
      title: 'Founder & Proprietor',
      createdAt: '2026-01-01'
    },
    {
      id: 'usr_dev',
      name: 'Lead Developer',
      username: 'dev',
      email: 'dev@lizztech.in',
      password: 'Dev@2026',
      role: 'Developer',
      title: 'Core Platform Engineer',
      createdAt: '2026-01-01'
    }
  ];

  function safeParse(raw, fallback) {
    try {
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function getUsers() {
    const stored = safeParse(localStorage.getItem(USERS_KEY), null);
    if (Array.isArray(stored) && stored.length > 0) {
      return stored;
    }
    localStorage.setItem(USERS_KEY, JSON.stringify(DEFAULT_USERS));
    return DEFAULT_USERS.slice();
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getSession() {
    const session = safeParse(sessionStorage.getItem(SESSION_KEY), null);
    if (session && session.userId) return session;

    const persistent = safeParse(localStorage.getItem(SESSION_KEY), null);
    if (persistent && persistent.userId) return persistent;

    return null;
  }

  function login(identifier, password, remember) {
    const id = String(identifier || '').trim().toLowerCase();
    const pw = String(password || '');

    if (!id || !pw) {
      return { ok: false, error: 'Please enter both your email/username and password.' };
    }

    const users = getUsers();
    const matched = users.find((u) => {
      return (
        (u.email && u.email.toLowerCase() === id) ||
        (u.username && u.username.toLowerCase() === id)
      ) && u.password === pw;
    });

    if (!matched) {
      return { ok: false, error: 'Invalid credentials. Please check your username and password.' };
    }

    const session = {
      userId: matched.id,
      name: matched.name,
      username: matched.username,
      email: matched.email,
      role: matched.role,
      title: matched.title || matched.role,
      loginAt: new Date().toISOString()
    };

    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);

    if (remember) {
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } else {
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
    }

    return { ok: true, session };
  }

  function logout() {
    sessionStorage.removeItem(SESSION_KEY);
    localStorage.removeItem(SESSION_KEY);
  }

  function requireAuth(redirectTo) {
    const session = getSession();
    if (!session) {
      window.location.replace(redirectTo || 'Login.html');
      return null;
    }
    return session;
  }

  function updatePassword(userId, newPassword) {
    const pw = String(newPassword || '');
    if (pw.length < 4) {
      return { ok: false, error: 'Password must be at least 4 characters.' };
    }
    const users = getUsers();
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) {
      return { ok: false, error: 'User not found.' };
    }
    users[idx].password = pw;
    saveUsers(users);
    return { ok: true };
  }

  function addUser(payload) {
    const name = String(payload.name || '').trim();
    const username = String(payload.username || '').trim().toLowerCase();
    const email = String(payload.email || '').trim().toLowerCase();
    const password = String(payload.password || '');
    const role = payload.role === 'Owner' ? 'Owner' : 'Developer';
    const title = String(payload.title || role).trim();

    if (!name || !username || !email || password.length < 4) {
      return { ok: false, error: 'Fill name, username, email, and a password (min 4 chars).' };
    }

    const users = getUsers();
    const exists = users.some(
      (u) => u.username.toLowerCase() === username || u.email.toLowerCase() === email
    );
    if (exists) {
      return { ok: false, error: 'A user with that username or email already exists.' };
    }

    const newUser = {
      id: 'usr_' + Date.now(),
      name,
      username,
      email,
      password,
      role,
      title,
      createdAt: new Date().toISOString().slice(0, 10)
    };
    users.push(newUser);
    saveUsers(users);
    return { ok: true, user: newUser };
  }

  function removeUser(userId, currentUserId) {
    if (userId === currentUserId) {
      return { ok: false, error: 'You cannot remove your own active account.' };
    }
    const users = getUsers();
    const filtered = users.filter((u) => u.id !== userId);
    if (filtered.length === 0) {
      return { ok: false, error: 'At least one account must remain.' };
    }
    saveUsers(filtered);
    return { ok: true };
  }

  function resetUsers() {
    saveUsers(DEFAULT_USERS);
  }

  global.LizzAuth = {
    USERS_KEY,
    SESSION_KEY,
    getUsers,
    saveUsers,
    getSession,
    login,
    logout,
    requireAuth,
    updatePassword,
    addUser,
    removeUser,
    resetUsers
  };
})(window);
