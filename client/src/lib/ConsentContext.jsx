import { createContext, useContext } from 'react';

export const ConsentContext = createContext({
  consent: null,
  openPreferences: () => {},
});

export function useConsent() {
  return useContext(ConsentContext);
}
