const STORAGE_KEY = 'short-url-entries';
const MAX_ITEMS = 50;

export function getAll() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
  } catch {
    return [];
  }
}

export function save(entry) {
  const entries = getAll();
  entries.unshift(entry);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries.slice(0, MAX_ITEMS)));
}

export function findByCode(code) {
  return getAll().find((e) => e.shortCode === code) || null;
}

export function remove(id) {
  const entries = getAll().filter((e) => e.id !== id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
}

export function clearAll() {
  localStorage.removeItem(STORAGE_KEY);
}

export function generateId() {
  const random = Math.random().toString(36).substring(2, 6);
  return Date.now().toString(36) + random;
}
