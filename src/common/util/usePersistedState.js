import { useEffect, useRef, useState } from 'react';

export const savePersistedState = (key, value) => {
  window.localStorage.setItem(key, JSON.stringify(value));
};

export default (key, defaultValue) => {
  const defaultRef = useRef(defaultValue);

  const [value, setValue] = useState(() => {
    const stickyValue = window.localStorage.getItem(key);
    if (!stickyValue) return defaultRef.current;
    try {
      return JSON.parse(stickyValue);
    } catch {
      return defaultRef.current;
    }
  });

  useEffect(() => {
    if (value !== defaultRef.current) {
      savePersistedState(key, value);
    } else {
      window.localStorage.removeItem(key);
    }
  }, [key, value]);

  return [value, setValue];
};
