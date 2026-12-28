import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';

import { storage } from './firebase/config';

const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // keep in sync with storage.rules

/**
 * Uploads a local image (file:// or blob: URI from the image picker) and
 * returns its public download URL and storage path.
 */
export async function uploadImage(localUri: string, path: string) {
  const response = await fetch(localUri);
  const blob = await response.blob();

  if (blob.size > MAX_UPLOAD_BYTES) {
    throw new Error('That photo is larger than 5 MB. Choose a smaller one.');
  }

  const storageRef = ref(storage, path);
  await uploadBytes(storageRef, blob, { contentType: 'image/jpeg' });
  const url = await getDownloadURL(storageRef);
  return { url, path };
}

export async function deleteImage(path: string) {
  if (!path) return;
  try {
    await deleteObject(ref(storage, path));
  } catch {
    // Missing files are fine to ignore; the listing is already gone.
  }
}
