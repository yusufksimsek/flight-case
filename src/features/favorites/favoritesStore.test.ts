import type AsyncStorageType from '@react-native-async-storage/async-storage';

import type { useFavoritesStore as FavoritesStore } from './favoritesStore';

type App = { store: typeof FavoritesStore; storage: typeof AsyncStorageType };

/**
 * Starts the app from scratch, like reopening it: everything in memory is gone,
 * and only what was saved before (`saved`) is on the "disk".
 */
async function startApp(saved: string | null = null): Promise<App> {
  // After resetModules, require loads fresh copies of the modules; a top-level import cannot.
  jest.resetModules();
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const storage: typeof AsyncStorageType = require('@react-native-async-storage/async-storage');
  if (saved !== null) await storage.setItem('favorites', saved);
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { useFavoritesStore } = require('./favoritesStore');
  return { store: useFavoritesStore, storage };
}

/** Resolves once saved favorites have been read from storage. */
function hydrated({ store }: App): Promise<void> {
  return new Promise((resolve) => {
    if (store.getState().hydrated) return resolve();
    const unsubscribe = store.subscribe((state) => {
      if (state.hydrated) {
        unsubscribe();
        resolve();
      }
    });
  });
}

async function savedIds({ storage }: App): Promise<string[]> {
  const raw = await storage.getItem('favorites');
  return raw ? JSON.parse(raw).state.ids : [];
}

describe('favorites store', () => {
  it('adds and removes favorites and saves every change', async () => {
    const app = await startApp();
    await hydrated(app);

    app.store.getState().toggle('FL001');
    app.store.getState().toggle('FL002');
    expect(app.store.getState().ids).toEqual(['FL001', 'FL002']);
    expect(await savedIds(app)).toEqual(['FL001', 'FL002']);

    app.store.getState().toggle('FL001');
    expect(app.store.getState().ids).toEqual(['FL002']);
    expect(await savedIds(app)).toEqual(['FL002']);
  });

  it('restores saved favorites after the app is reopened', async () => {
    const first = await startApp();
    await hydrated(first);
    first.store.getState().toggle('FL003');
    first.store.getState().toggle('FL007');
    const saved = await first.storage.getItem('favorites');

    const second = await startApp(saved);
    await hydrated(second);

    expect(second.store.getState().ids).toEqual(['FL003', 'FL007']);
  });

  it('does not overwrite saved favorites with a tap made before they load', async () => {
    const first = await startApp();
    await hydrated(first);
    first.store.getState().toggle('FL003');
    const saved = await first.storage.getItem('favorites');

    const second = await startApp(saved);
    // Saved favorites are still being read: this tap must change nothing.
    second.store.getState().toggle('FL009');
    expect(await savedIds(second)).toEqual(['FL003']);

    await hydrated(second);
    expect(second.store.getState().ids).toEqual(['FL003']);
    expect(await savedIds(second)).toEqual(['FL003']);
  });
});
