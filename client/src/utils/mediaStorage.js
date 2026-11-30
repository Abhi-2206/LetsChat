/**
 * mediaStorage.js — Persistent media file management for MiniChat.
 *
 * Uses expo-file-system to:
 *   1. Distinguish temporary picker cache URIs from persistent storage.
 *   2. Copy picked images to the application's persistent document directory.
 *   3. Provide safe existence checks and graceful fallbacks for missing media.
 */

import * as FileSystem from 'expo-file-system/legacy';

const MEDIA_DIR = `${FileSystem.documentDirectory || ''}minichat_media/`;

/**
 * Ensures the persistent media directory exists.
 */
async function ensureMediaDirExists() {
  try {
    if (!FileSystem.documentDirectory) return;
    const dirInfo = await FileSystem.getInfoAsync(MEDIA_DIR);
    if (!dirInfo.exists) {
      await FileSystem.makeDirectoryAsync(MEDIA_DIR, { intermediates: true });
    }
  } catch (err) {
    console.warn('[mediaStorage] Error ensuring media directory:', err);
  }
}

/**
 * Copies a temporary image URI (from camera or image picker) to persistent storage.
 *
 * @param {string} tempUri - temporary file URI
 * @returns {Promise<string>} persistent file URI
 */
export async function saveImageToPersistentStorage(tempUri) {
  try {
    if (!tempUri) return null;

    // Web platform fallback — blob / data URIs are kept as-is
    if (!FileSystem.documentDirectory) {
      return tempUri;
    }

    await ensureMediaDirExists();

    const fileExtMatch = tempUri.match(/\.([a-zA-Z0-9]+)(\?|$)/);
    const extension = fileExtMatch ? fileExtMatch[1] : 'jpg';
    const fileName = `img_${Date.now()}_${Math.random().toString(36).substring(2, 8)}.${extension}`;
    const destination = `${MEDIA_DIR}${fileName}`;

    await FileSystem.copyAsync({
      from: tempUri,
      to: destination,
    });

    return destination;
  } catch (error) {
    console.warn('[mediaStorage] Error copying image to persistent storage:', error);
    // Graceful fallback to original URI if copy fails
    return tempUri;
  }
}

/**
 * Verifies if an image file exists at the given URI.
 *
 * @param {string} uri
 * @returns {Promise<boolean>}
 */
export async function verifyImageExists(uri) {
  try {
    if (!uri) return false;
    // Data URLs or remote URLs are considered existing
    if (uri.startsWith('data:') || uri.startsWith('http://') || uri.startsWith('https://')) {
      return true;
    }
    if (!FileSystem.documentDirectory) return true;

    const info = await FileSystem.getInfoAsync(uri);
    return Boolean(info && info.exists);
  } catch {
    return false;
  }
}
