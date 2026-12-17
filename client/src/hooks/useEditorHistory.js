import { useCallback, useState } from 'react';

const MAX_HISTORY_STEPS = 50;

const INITIAL_EDITOR_STATE = {
  regionEdits: {},
  cleanupStrokes: [],
};

/**
 * Lightweight structured undo/redo history for text edits, typography,
 * positioning, background cleanup settings, and manual brush strokes.
 */
export function useEditorHistory() {
  const [history, setHistory] = useState({
    past: [],
    present: INITIAL_EDITOR_STATE,
    future: [],
  });

  const commit = useCallback((updater) => {
    setHistory((prev) => {
      const nextPresent =
        typeof updater === 'function' ? updater(prev.present) : updater;
      if (nextPresent === prev.present) return prev;

      const nextPast = [...prev.past, prev.present].slice(-MAX_HISTORY_STEPS);
      return {
        past: nextPast,
        present: nextPresent,
        future: [],
      };
    });
  }, []);

  const undo = useCallback(() => {
    setHistory((prev) => {
      if (prev.past.length === 0) return prev;
      const previous = prev.past[prev.past.length - 1];
      const nextPast = prev.past.slice(0, -1);
      return {
        past: nextPast,
        present: previous,
        future: [prev.present, ...prev.future].slice(0, MAX_HISTORY_STEPS),
      };
    });
  }, []);

  const redo = useCallback(() => {
    setHistory((prev) => {
      if (prev.future.length === 0) return prev;
      const next = prev.future[0];
      const nextFuture = prev.future.slice(1);
      return {
        past: [...prev.past, prev.present].slice(-MAX_HISTORY_STEPS),
        present: next,
        future: nextFuture,
      };
    });
  }, []);

  const resetHistory = useCallback(() => {
    setHistory({
      past: [],
      present: INITIAL_EDITOR_STATE,
      future: [],
    });
  }, []);

  const hydrateState = useCallback((savedEditState) => {
    setHistory({
      past: [],
      present: {
        regionEdits: savedEditState?.regionEdits || {},
        cleanupStrokes: Array.isArray(savedEditState?.cleanupStrokes)
          ? savedEditState.cleanupStrokes
          : [],
      },
      future: [],
    });
  }, []);

  return {
    present: history.present,
    canUndo: history.past.length > 0,
    canRedo: history.future.length > 0,
    commit,
    undo,
    redo,
    resetHistory,
    hydrateState,
  };
}
