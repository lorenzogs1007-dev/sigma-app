const CHANNEL_NAME = 'sigma_attempt_sync';
const STORAGE_KEY = 'sigma_last_attempt_ts';

export function getDataEpoch() {
  try {
    return localStorage.getItem(STORAGE_KEY) || '0';
  } catch (_) {
    return '0';
  }
}

export function notifyAttemptFinished(payload = {}) {
  const detail = { ts: Date.now(), ...payload };
  try {
    window.dispatchEvent(new CustomEvent('sigma:attempt-finished', { detail }));
  } catch (_) {}

  try {
    if (typeof BroadcastChannel !== 'undefined') {
      const bc = new BroadcastChannel(CHANNEL_NAME);
      bc.postMessage(detail);
      bc.close();
    }
  } catch (_) {}

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(detail));
  } catch (_) {}
}

export function subscribeAttemptFinished(callback) {
  let debounceTimer = null;
  const trigger = (detail) => {
    if (debounceTimer) clearTimeout(debounceTimer);
    debounceTimer = setTimeout(() => {
      callback(detail);
    }, 350);
  };

  const onCustom = (e) => trigger(e.detail || {});
  const onStorage = (e) => {
    if (e.key === STORAGE_KEY && e.newValue) {
      try {
        trigger(JSON.parse(e.newValue));
      } catch (_) {
        trigger({});
      }
    }
  };

  window.addEventListener('sigma:attempt-finished', onCustom);
  window.addEventListener('storage', onStorage);

  let bc = null;
  try {
    if (typeof BroadcastChannel !== 'undefined') {
      bc = new BroadcastChannel(CHANNEL_NAME);
      bc.onmessage = (e) => trigger(e.data || {});
    }
  } catch (_) {}

  return () => {
    if (debounceTimer) clearTimeout(debounceTimer);
    window.removeEventListener('sigma:attempt-finished', onCustom);
    window.removeEventListener('storage', onStorage);
    if (bc) {
      try {
        bc.close();
      } catch (_) {}
    }
  };
}
