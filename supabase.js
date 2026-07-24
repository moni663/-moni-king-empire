console.log("Supabase auth fallback loaded");

(function () {
  const STORAGE_USERS_KEY = 'moniAuthUsers';
  const STORAGE_CURRENT_KEY = 'moniAuthCurrent';
  const DEMO_USER_EMAIL = 'demo@moniking.com';
  const DEMO_USER_PASSWORD = 'Demo1234!';
  const DEMO_INITIAL_BALANCE = 5000;

  function getStoredUsers() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_USERS_KEY)) || {};
    } catch (error) {
      return {};
    }
  }

  function saveStoredUsers(users) {
    localStorage.setItem(STORAGE_USERS_KEY, JSON.stringify(users));
  }

  function getUserRecord(email) {
    const users = getStoredUsers();
    return users[email?.toLowerCase()];
  }

  function updateUserRecord(user) {
    const users = getStoredUsers();
    users[user.email.toLowerCase()] = user;
    saveStoredUsers(users);
    return user;
  }

  function ensureDemoUser() {
    const users = getStoredUsers();
    const normalizedEmail = DEMO_USER_EMAIL.toLowerCase();
    if (!users[normalizedEmail]) {
      users[normalizedEmail] = {
        email: normalizedEmail,
        password: DEMO_USER_PASSWORD,
        created_at: new Date().toISOString(),
        demo: true,
        balance: DEMO_INITIAL_BALANCE,
        totalProfit: 0,
        totalLoss: 0,
        activity: [],
      };
      saveStoredUsers(users);
    }
  }

  function getCurrentUser() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_CURRENT_KEY));
    } catch (error) {
      return null;
    }
  }

  function setCurrentUser(user) {
    if (user) {
      localStorage.setItem(STORAGE_CURRENT_KEY, JSON.stringify(user));
    } else {
      localStorage.removeItem(STORAGE_CURRENT_KEY);
    }
  }

  ensureDemoUser();

  const auth = {
    signUp: async ({ email, password }) => {
      const users = getStoredUsers();
      const normalizedEmail = email?.trim().toLowerCase();

      if (!normalizedEmail || !password) {
        return { error: { message: 'Email and password are required.' } };
      }

      if (users[normalizedEmail]) {
        return { error: { message: 'This email is already registered.' } };
      }

      const newUser = {
        email: normalizedEmail,
        password,
        created_at: new Date().toISOString(),
        demo: false,
        balance: 0,
        totalProfit: 0,
        totalLoss: 0,
        activity: [],
      };
      users[normalizedEmail] = newUser;
      saveStoredUsers(users);
      setCurrentUser(newUser);
      return { data: { user: newUser } };
    },

    signInWithPassword: async ({ email, password }) => {
      const user = getUserRecord(email);
      const normalizedEmail = email?.trim().toLowerCase();

      if (!normalizedEmail || !password) {
        return { error: { message: 'Email and password are required.' } };
      }

      if (!user || user.password !== password) {
        return { error: { message: 'Invalid email or password.' } };
      }

      setCurrentUser(user);
      return { data: { user } };
    },

    getUser: async () => {
      return { data: { user: getCurrentUser() } };
    },

    signOut: async () => {
      setCurrentUser(null);
      return { error: null };
    },

    recordActivity: async ({ type, amount, description }) => {
      const current = getCurrentUser();
      if (!current) {
        return { error: { message: 'User not signed in.' } };
      }

      const user = getUserRecord(current.email);
      if (!user) {
        return { error: { message: 'User record not found.' } };
      }

      const value = Number(amount);
      if (!value || value <= 0) {
        return { error: { message: 'Enter a valid amount for the activity.' } };
      }

      const activity = {
        type,
        amount: value,
        description: description || (type === 'profit' ? 'Profit trade' : 'Loss trade'),
        date: new Date().toLocaleString(),
      };

      if (type === 'profit') {
        user.balance = Number((user.balance + value).toFixed(2));
        user.totalProfit = Number((user.totalProfit + value).toFixed(2));
      } else {
        user.balance = Number((user.balance - value).toFixed(2));
        user.totalLoss = Number((user.totalLoss + value).toFixed(2));
      }

      user.activity = user.activity || [];
      user.activity.unshift(activity);
      updateUserRecord(user);
      setCurrentUser(user);
      return { data: { user } };
    },
  };

  window.supabase = window.supabase || {};
  window.supabase.createClient = function () {
    return { auth };
  };

  if (!window.supabase.auth) {
    window.supabase.auth = auth;
  }

  console.log('Local auth fallback is ready');
})();