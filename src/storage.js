export async function getStorageItem(key, defaultValue) {
  if (typeof window !== 'undefined' && window.storage && typeof window.storage.get === 'function') {
    try {
      const r = await window.storage.get(key, false);
      if (r && r.value) {
        return JSON.parse(r.value);
      }
    } catch (e) {
      console.error(`window.storage.get failed for key "${key}":`, e);
    }
  }
  
  // Fallback to localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      const localVal = localStorage.getItem(key);
      return localVal ? JSON.parse(localVal) : defaultValue;
    } catch (e) {
      console.error(`localStorage.getItem failed for key "${key}":`, e);
    }
  }
  
  return defaultValue;
}

export async function setStorageItem(key, value) {
  if (typeof window !== 'undefined' && window.storage && typeof window.storage.set === 'function') {
    try {
      await window.storage.set(key, JSON.stringify(value), false);
      return;
    } catch (e) {
      console.error(`window.storage.set failed for key "${key}":`, e);
    }
  }

  // Fallback to localStorage
  if (typeof window !== 'undefined' && window.localStorage) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error(`localStorage.setItem failed for key "${key}":`, e);
    }
  }
}
