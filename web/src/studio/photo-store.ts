"use client";

/**
 * Photos chosen before signing in. They live in this browser (IndexedDB), so
 * the draft survives the Google sign-in round trip and a reload, and are
 * uploaded to the new site once the owner has an account. Ids look like
 * "local-…" and are swapped for the server's media ids on upload.
 */
const DB_NAME = "welcomeme-studio";
const STORE = "photos";

function open(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, 1);
    request.onupgradeneeded = () => request.result.createObjectStore(STORE);
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

async function run<T>(mode: IDBTransactionMode, action: (store: IDBObjectStore) => IDBRequest<T>): Promise<T> {
  const db = await open();
  return new Promise<T>((resolve, reject) => {
    const tx = db.transaction(STORE, mode);
    const request = action(tx.objectStore(STORE));
    tx.oncomplete = () => {
      db.close();
      resolve(request.result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
  });
}

export const isLocalPhoto = (id: string | null | undefined): id is string => Boolean(id?.startsWith("local-"));

export async function savePhoto(file: File): Promise<string> {
  const id = `local-${crypto.randomUUID()}`;
  await run("readwrite", (store) => store.put(file, id));
  return id;
}

export async function loadPhoto(id: string): Promise<File | undefined> {
  try {
    return await run<File | undefined>("readonly", (store) => store.get(id) as IDBRequest<File | undefined>);
  } catch {
    return undefined;
  }
}

export async function deletePhoto(id: string): Promise<void> {
  try {
    await run("readwrite", (store) => store.delete(id));
  } catch {
    // Already gone, or storage blocked — nothing to clean up.
  }
}

export async function clearPhotos(): Promise<void> {
  try {
    await run("readwrite", (store) => store.clear());
  } catch {
    // Storage blocked: nothing was stored.
  }
}
