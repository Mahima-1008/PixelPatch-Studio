import { createWorker } from 'tesseract.js';
import { preprocessImageForOcr } from '../utils/imageCoordinates.js';

export const SUPPORTED_OCR_LANGUAGES = [
  { code: 'eng', label: 'English' },
];

let activeWorker = null;
let activeLanguage = null;
let workerInitPromise = null;
let currentProgressListener = null;

/**
 * Reuse an existing Tesseract.js worker when the language matches, or
 * initialize a new one cleanly.
 */
async function getOrCreateWorker(language = 'eng') {
  if (activeWorker && activeLanguage === language) {
    return activeWorker;
  }

  if (workerInitPromise) {
    return workerInitPromise;
  }

  workerInitPromise = (async () => {
    try {
      if (activeWorker) {
        await activeWorker.terminate();
        activeWorker = null;
        activeLanguage = null;
      }

      const worker = await createWorker(language, 1, {
        logger: (message) => {
          if (currentProgressListener) {
            currentProgressListener(message);
          }
        },
      });

      activeWorker = worker;
      activeLanguage = language;
      return worker;
    } catch (error) {
      activeWorker = null;
      activeLanguage = null;
      throw new Error(
        error?.message || 'Failed to initialize the OCR engine.'
      );
    } finally {
      workerInitPromise = null;
    }
  })();

  return workerInitPromise;
}

/**
 * Run OCR recognition on an uploaded image URL with optional canvas
 * preprocessing and real Tesseract.js progress reporting.
 */
export async function recognizeImageText({
  imageUrl,
  language = 'eng',
  preprocess = false,
  onProgress,
}) {
  if (!imageUrl) {
    throw new Error('No image URL provided for OCR.');
  }

  currentProgressListener = onProgress || null;

  try {
    const worker = await getOrCreateWorker(language);
    const input = preprocess
      ? await preprocessImageForOcr(imageUrl)
      : imageUrl;

    const result = await worker.recognize(
      input,
      {},
      { text: true, blocks: true }
    );

    return result.data;
  } catch (error) {
    throw new Error(
      error?.message || 'OCR processing failed for this image.'
    );
  } finally {
    currentProgressListener = null;
  }
}

/**
 * Terminate the active Tesseract.js worker to free memory when unmounting.
 */
export async function terminateOcrWorker() {
  currentProgressListener = null;
  if (activeWorker) {
    const workerToClose = activeWorker;
    activeWorker = null;
    activeLanguage = null;
    try {
      await workerToClose.terminate();
    } catch {
      // Ignore termination errors during teardown
    }
  }
}
