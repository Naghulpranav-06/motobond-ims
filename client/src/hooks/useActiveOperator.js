import { useCallback, useState } from 'react';

export function useActiveOperator(storageKey, defaultName) {
  const [operatorName, setOperatorNameState] = useState(() => {
    try {
      const saved = window.sessionStorage.getItem(storageKey);
      return saved && saved.trim() ? saved.trim().slice(0, 60) : defaultName;
    } catch {
      return defaultName;
    }
  });

  const setOperatorName = useCallback(
    (nextName) => {
      const cleaned = String(nextName ?? '').trim().slice(0, 60) || defaultName;
      setOperatorNameState(cleaned);
      try {
        window.sessionStorage.setItem(storageKey, cleaned);
      } catch {
        // Ignore sessionStorage restrictions
      }
      return cleaned;
    },
    [storageKey, defaultName]
  );

  return [operatorName, setOperatorName];
}
