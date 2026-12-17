import type { StateStorage } from 'zustand/middleware';

export function createSafeStorage(onError: (message: string) => void): StateStorage {
  return {
    getItem(name) {
      try {
        return window.localStorage.getItem(name);
      } catch {
        onError('Saved history could not be loaded on this device.');
        return null;
      }
    },
    setItem(name, value) {
      try {
        window.localStorage.setItem(name, value);
      } catch {
        onError("History couldn't be saved. Your browser storage may be full or disabled.");
      }
    },
    removeItem(name) {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // nothing useful to tell the user here
      }
    },
  };
}