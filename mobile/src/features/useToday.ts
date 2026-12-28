import { useEffect, useState } from 'react';
import { AppState } from 'react-native';

import { toDay } from '../domain/dates';

/** Today. It changes when the app is opened again after midnight. */
export function useToday() {
  const [today, setToday] = useState(() => toDay(new Date()));
  useEffect(() => {
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') setToday(toDay(new Date()));
    });
    return () => listener.remove();
  }, []);
  return today;
}
