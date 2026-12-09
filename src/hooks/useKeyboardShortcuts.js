import { useEffect, useRef } from 'react';

function isFormElementActive() {
  if (typeof document === 'undefined') return false;
  const activeEl = document.activeElement;
  if (!activeEl) return false;
  const tagName = activeEl.tagName ? activeEl.tagName.toLowerCase() : '';
  return (
    tagName === 'input' ||
    tagName === 'textarea' ||
    tagName === 'select' ||
    Boolean(activeEl.isContentEditable)
  );
}

/**
 * Registers global mediator keyboard shortcuts on `window` and cleans up on unmount:
 * - `/` -> onFocusSearch (ignored while typing in input, textarea, select, or contentEditable)
 * - `Alt + r` -> onResetFilters
 * - `Escape` -> onEscape
 *
 * @param {Object} handlers
 * @param {Function} [handlers.onFocusSearch]
 * @param {Function} [handlers.onResetFilters]
 * @param {Function} [handlers.onEscape]
 */
export function useKeyboardShortcuts({
  onFocusSearch,
  onResetFilters,
  onEscape,
} = {}) {
  const handlersRef = useRef({ onFocusSearch, onResetFilters, onEscape });
  handlersRef.current = { onFocusSearch, onResetFilters, onEscape };

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const handleKeyDown = (event) => {
      if (event.isComposing) return;

      const {
        onFocusSearch: focusSearch,
        onResetFilters: resetFilters,
        onEscape: escape,
      } = handlersRef.current;

      if (
        event.key === '/' &&
        !event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        !isFormElementActive()
      ) {
        if (typeof focusSearch === 'function') {
          event.preventDefault();
          focusSearch(event);
        }
        return;
      }

      if (
        event.altKey &&
        !event.ctrlKey &&
        !event.metaKey &&
        String(event.key).toLowerCase() === 'r'
      ) {
        if (typeof resetFilters === 'function') {
          event.preventDefault();
          resetFilters(event);
        }
        return;
      }

      if (event.key === 'Escape') {
        if (typeof escape === 'function') {
          escape(event);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);
}
