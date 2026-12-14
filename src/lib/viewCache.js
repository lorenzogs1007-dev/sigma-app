const memoryStore = new Map();

export function getCachedViewData(key) {
  if (memoryStore.has(key)) {
    return memoryStore.get(key);
  }
  try {
    const raw = sessionStorage.getItem(key);
    if (raw) {
      const parsed = JSON.parse(raw);
      memoryStore.set(key, parsed);
      return parsed;
    }
  } catch (_) {}
  return null;
}

export function setCachedViewData(key, value) {
  memoryStore.set(key, value);
  try {
    sessionStorage.setItem(key, JSON.stringify(value));
  } catch (_) {}
}

export function clearCachedViewPrefix(prefix) {
  for (const k of Array.from(memoryStore.keys())) {
    if (k.startsWith(prefix)) memoryStore.delete(k);
  }
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const k = sessionStorage.key(i);
      if (k && k.startsWith(prefix)) sessionStorage.removeItem(k);
    }
  } catch (_) {}
}
