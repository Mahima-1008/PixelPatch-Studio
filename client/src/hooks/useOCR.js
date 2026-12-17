import { useCallback, useEffect, useRef, useState } from 'react';
import {
  recognizeImageText,
  terminateOcrWorker,
} from '../services/ocrService.js';
import { extractOcrRegions } from '../utils/imageCoordinates.js';

function formatTesseractStatus(status) {
  if (!status) return 'Processing image...';
  const normalized = status.toLowerCase();
  if (normalized.includes('loading tesseract')) return 'Initializing OCR engine...';
  if (normalized.includes('initializing tesseract')) return 'Initializing OCR...';
  if (normalized.includes('loading language')) return 'Loading language data...';
  if (normalized.includes('initializing api')) return 'Preparing recognition...';
  if (normalized.includes('recognizing text')) return 'Recognizing text...';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

/**
 * Manages real Tesseract.js OCR execution, stale-job cancellation when images
 * change, detected text regions, selection, and manual text corrections.
 */
export function useOCR() {
  const [status, setStatus] = useState('idle'); // idle | initializing | processing | success | empty | error
  const [progress, setProgress] = useState(0);
  const [statusMessage, setStatusMessage] = useState('');
  const [regions, setRegions] = useState([]);
  const [selectedRegionId, setSelectedRegionId] = useState(null);
  const [error, setError] = useState(null);
  const [language, setLanguage] = useState('eng');
  const [preprocessEnabled, setPreprocessEnabled] = useState(false);

  const jobCounterRef = useRef(0);
  const isProcessingRef = useRef(false);

  useEffect(() => {
    return () => {
      jobCounterRef.current += 1;
      isProcessingRef.current = false;
      terminateOcrWorker();
    };
  }, []);

  const resetOcr = useCallback(() => {
    jobCounterRef.current += 1;
    isProcessingRef.current = false;
    setStatus('idle');
    setProgress(0);
    setStatusMessage('');
    setRegions([]);
    setSelectedRegionId(null);
    setError(null);
  }, []);

  const detectText = useCallback(
    async (imageData) => {
      if (!imageData?.previewUrl || isProcessingRef.current) {
        return { success: false, regionCount: 0 };
      }

      const currentJobId = ++jobCounterRef.current;
      isProcessingRef.current = true;
      setStatus('initializing');
      setProgress(0);
      setStatusMessage('Initializing OCR...');
      setError(null);
      setSelectedRegionId(null);

      try {
        const pageData = await recognizeImageText({
          imageUrl: imageData.previewUrl,
          language,
          preprocess: preprocessEnabled,
          onProgress: (message) => {
            if (jobCounterRef.current !== currentJobId) return;

            const nextProgress =
              typeof message?.progress === 'number'
                ? Math.round(message.progress * 100)
                : null;

            if (message?.status === 'recognizing text') {
              setStatus('processing');
            }
            if (message?.status) {
              setStatusMessage(formatTesseractStatus(message.status));
            }
            if (nextProgress !== null) {
              setProgress(nextProgress);
            }
          },
        });

        // Ignore stale results if user changed or cleared image mid-job
        if (jobCounterRef.current !== currentJobId) {
          return { success: false, regionCount: 0 };
        }

        const extracted = extractOcrRegions(
          pageData,
          imageData.width,
          imageData.height
        );

        setRegions(extracted);
        setProgress(100);

        if (extracted.length === 0) {
          setStatus('empty');
          setStatusMessage('No readable text detected.');
          setSelectedRegionId(null);
        } else {
          setStatus('success');
          setStatusMessage(
            `Detected ${extracted.length} text ${
              extracted.length === 1 ? 'region' : 'regions'
            }.`
          );
          setSelectedRegionId(extracted[0].id);
        }
        return { success: true, regionCount: extracted.length };
      } catch (err) {
        if (jobCounterRef.current !== currentJobId) {
          return { success: false, regionCount: 0 };
        }
        setStatus('error');
        setProgress(0);
        setStatusMessage('OCR failed');
        setError(
          err?.message || 'Unable to process image text. Please try again.'
        );
        return { success: false, regionCount: 0 };
      } finally {
        if (jobCounterRef.current === currentJobId) {
          isProcessingRef.current = false;
        }
      }
    },
    [language, preprocessEnabled]
  );

  const selectRegion = useCallback((regionId) => {
    setSelectedRegionId(regionId);
  }, []);

  const updateRegionText = useCallback((regionId, newText) => {
    setRegions((prev) =>
      prev.map((region) => {
        if (region.id !== regionId) return region;
        return {
          ...region,
          correctedText: newText,
          isEdited: newText !== region.originalText,
        };
      })
    );
  }, []);

  const deleteRegion = useCallback((regionId) => {
    setRegions((prev) => {
      const next = prev.filter((region) => region.id !== regionId);
      setSelectedRegionId((currentSelected) => {
        if (currentSelected !== regionId) return currentSelected;
        return next.length > 0 ? next[0].id : null;
      });
      if (next.length === 0) {
        setStatus('empty');
        setStatusMessage('All detected regions removed.');
      }
      return next;
    });
  }, []);

  const hydrateRegions = useCallback((savedRegions = []) => {
    jobCounterRef.current += 1;
    isProcessingRef.current = false;
    const list = Array.isArray(savedRegions) ? savedRegions : [];
    setRegions(list);
    setError(null);
    setProgress(list.length > 0 ? 100 : 0);
    setStatus(list.length > 0 ? 'success' : 'idle');
    setStatusMessage(
      list.length > 0
        ? `Restored ${list.length} text ${list.length === 1 ? 'region' : 'regions'}.`
        : ''
    );
    setSelectedRegionId(list.length > 0 ? list[0].id : null);
  }, []);

  const selectedRegion =
    regions.find((region) => region.id === selectedRegionId) || null;

  return {
    status,
    progress,
    statusMessage,
    regions,
    selectedRegionId,
    selectedRegion,
    error,
    language,
    preprocessEnabled,
    isProcessing: status === 'initializing' || status === 'processing',
    detectText,
    selectRegion,
    updateRegionText,
    deleteRegion,
    resetOcr,
    hydrateRegions,
    setLanguage,
    setPreprocessEnabled,
  };
}
