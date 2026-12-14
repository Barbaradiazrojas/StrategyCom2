import api from './api';

let activeAccount = null;
let items = new Map();
let writeQueue = Promise.resolve();
let requestSequence = 0;
const revisions = new Map();
const failedWrites = new Map();
const listeners = new Set();

function emit(event) {
  for (const listener of listeners) listener(event);
}

function scopeKey(userId, key) {
  return `${userId}:${key}`;
}

function sendWrite(record) {
  const requestId = ++requestSequence;
  emit({ type: 'pending', requestId, userId: record.userId });

  const operation = () => {
    const config = { headers: { Authorization: `Bearer ${record.token}` } };
    if (record.method === 'put') {
      return api.put(
        `/account-data/${encodeURIComponent(record.key)}`,
        { value: record.value },
        config
      );
    }
    return api.delete(`/account-data/${encodeURIComponent(record.key)}`, config);
  };

  const request = writeQueue.then(operation);
  writeQueue = request.catch(() => undefined);
  request.then(() => {
    const id = scopeKey(record.userId, record.key);
    if (revisions.get(id) === record.revision) failedWrites.delete(id);
    emit({ type: 'success', requestId, userId: record.userId });
    if (activeAccount?.userId === record.userId && failedWrites.size === 0) {
      emit({ type: 'recovered', userId: record.userId });
    }
  }, (error) => {
    const id = scopeKey(record.userId, record.key);
    if (activeAccount?.userId === record.userId && revisions.get(id) === record.revision) {
      failedWrites.set(id, record);
    }
    emit({
      type: 'error',
      requestId,
      userId: record.userId,
      message: error.userMessage || 'No se pudieron sincronizar tus datos con el servidor.'
    });
  });
}

function persist(key, method, value) {
  if (!activeAccount) {
    throw new Error('No hay una cuenta activa para guardar estos datos');
  }

  const { userId, token } = activeAccount;
  const id = scopeKey(userId, key);
  const revision = (revisions.get(id) || 0) + 1;
  revisions.set(id, revision);
  const record = { userId, token, key, method, value, revision };
  sendWrite(record);
}

export function configureAccountData({ userId, token, data }) {
  activeAccount = { userId, token };
  items = new Map(Object.entries(data));
  revisions.clear();
  failedWrites.clear();
}

export function clearAccountData() {
  activeAccount = null;
  items = new Map();
  revisions.clear();
  failedWrites.clear();
}

export const accountDataStorage = {
  getItem(key) {
    return items.has(key) ? items.get(key) : null;
  },

  setItem(key, value) {
    const serialized = String(value);
    items.set(key, serialized);
    persist(key, 'put', serialized);
  },

  removeItem(key) {
    items.delete(key);
    persist(key, 'delete');
  },

  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  retryFailedWrites() {
    if (!activeAccount) return;
    for (const record of failedWrites.values()) {
      sendWrite({ ...record, token: activeAccount.token });
    }
  }
};
