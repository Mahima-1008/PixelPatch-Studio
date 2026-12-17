import { useCallback, useEffect, useRef, useState } from 'react';
import { extractApiError, projectApi } from '../services/api.js';

const AUTOSAVE_DELAY_MS = 1500;

/**
 * Debounced autosave hook for an active MongoDB project.
 * Prevents duplicate project creation, skips stale responses, and only
 * reports 'saved' after the server confirms persistence.
 */
export function useProjectAutosave({
  projectId,
  projectName,
  ocrResults,
  editState,
  status,
  enabled = true,
}) {
  const [saveStatus, setSaveStatus] = useState('idle'); // idle | saving | saved | error
  const [saveError, setSaveError] = useState(null);
  const [lastSavedAt, setLastSavedAt] = useState(null);

  const timerRef = useRef(null);
  const latestPayloadRef = useRef(null);
  const saveSeqRef = useRef(0);
  const isMountedRef = useRef(true);
  const skipNextAutoRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  latestPayloadRef.current = {
    name: projectName,
    ocrResults,
    editState,
    status,
  };

  const persistNow = useCallback(
    async (overridePayload) => {
      if (!projectId) return null;
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }

      const seq = ++saveSeqRef.current;
      const payload = overridePayload || latestPayloadRef.current;

      setSaveStatus('saving');
      setSaveError(null);

      try {
        const updated = await projectApi.update(projectId, payload);
        if (!isMountedRef.current || seq !== saveSeqRef.current) {
          return updated;
        }
        setSaveStatus('saved');
        setLastSavedAt(updated?.updatedAt || new Date().toISOString());
        return updated;
      } catch (err) {
        if (!isMountedRef.current || seq !== saveSeqRef.current) {
          return null;
        }
        setSaveStatus('error');
        setSaveError(extractApiError(err, 'Failed to save project.'));
        return null;
      }
    },
    [projectId]
  );

  // Reset skip flag when switching projects so initial load doesn't trigger an immediate PUT
  useEffect(() => {
    skipNextAutoRef.current = true;
    setSaveStatus(projectId ? 'saved' : 'idle');
    setSaveError(null);
  }, [projectId]);

  // Debounced autosave on state changes
  useEffect(() => {
    if (!enabled || !projectId) return undefined;

    if (skipNextAutoRef.current) {
      skipNextAutoRef.current = false;
      return undefined;
    }

    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      persistNow();
    }, AUTOSAVE_DELAY_MS);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [enabled, projectId, projectName, ocrResults, editState, status, persistNow]);

  const markClean = useCallback(() => {
    skipNextAutoRef.current = true;
  }, []);

  return {
    saveStatus,
    saveError,
    lastSavedAt,
    saveNow: persistNow,
    markClean,
  };
}
