// IndexedDB helper for offline-first sync
const DB_NAME = 'LifeAdminAutopilot';
const DB_VERSION = 1;

function getDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
    req.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('users')) {
        db.createObjectStore('users', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('households')) {
        db.createObjectStore('households', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('tasks')) {
        db.createObjectStore('tasks', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('documents')) {
        db.createObjectStore('documents', { keyPath: 'id' });
      }
      if (!db.objectStoreNames.contains('syncQueue')) {
        db.createObjectStore('syncQueue', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

async function saveUser(user) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['users'], 'readwrite');
    const store = tx.objectStore('users');
    const req = store.put(user);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(user);
  });
}

async function getUser(id) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['users'], 'readonly');
    const store = tx.objectStore('users');
    const req = store.get(id);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

async function saveHousehold(household) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['households'], 'readwrite');
    const store = tx.objectStore('households');
    const req = store.put(household);
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(household);
  });
}

async function listHouseholds() {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['households'], 'readonly');
    const store = tx.objectStore('households');
    const req = store.getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

async function saveTasks(tasks) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['tasks'], 'readwrite');
    const store = tx.objectStore('tasks');
    const req = store.clear();
    req.onsuccess = () => {
      tasks.forEach(t => store.put(t));
      resolve(tasks);
    };
    req.onerror = () => reject(req.error);
  });
}

async function listTasks(householdId) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['tasks'], 'readonly');
    const store = tx.objectStore('tasks');
    const req = store.getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => {
      const results = req.result.filter(t => t.household_id === parseInt(householdId));
      resolve(results);
    };
  });
}

async function queueSync(action, payload) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['syncQueue'], 'readwrite');
    const store = tx.objectStore('syncQueue');
    const req = store.add({ action, payload, timestamp: Date.now(), synced: false });
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result);
  });
}

async function getSyncQueue() {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['syncQueue'], 'readonly');
    const store = tx.objectStore('syncQueue');
    const req = store.getAll();
    req.onerror = () => reject(req.error);
    req.onsuccess = () => resolve(req.result.filter(i => !i.synced));
  });
}

async function markSynced(id) {
  const db = await getDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(['syncQueue'], 'readwrite');
    const store = tx.objectStore('syncQueue');
    const req = store.get(id);
    req.onsuccess = () => {
      const item = req.result;
      item.synced = true;
      store.put(item);
      resolve();
    };
    req.onerror = () => reject(req.error);
  });
}

export { getDB, saveUser, getUser, saveHousehold, listHouseholds, saveTasks, listTasks, queueSync, getSyncQueue, markSynced };
