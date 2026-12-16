import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '../../firebaseConfig';
import { ACCOUNTS_ENABLED } from './accounts';

type AuthState = {
  user: User | null;
  initializing: boolean;
  /** Läser om användaren, t.ex. efter att namnet har uppdaterats. */
  refreshUser: () => Promise<void>;
};

const AuthContext = createContext<AuthState>({
  user: null,
  initializing: true,
  refreshUser: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [initializing, setInitializing] = useState(ACCOUNTS_ENABLED);

  useEffect(() => {
    // Utan konton (ACCOUNTS_ENABLED = false) lyssnar appen inte på Firebase: användaren är alltid gäst.
    if (!ACCOUNTS_ENABLED) return;
    const unsubscribe = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setInitializing(false);
    });
    return unsubscribe;
  }, []);

  const refreshUser = useCallback(async () => {
    if (!ACCOUNTS_ENABLED) return;
    const current = auth.currentUser;
    if (!current) return;
    await current.reload();
    // Ny objektreferens så att komponenter som läser namnet ritas om.
    setUser(Object.assign(Object.create(Object.getPrototypeOf(current)), current));
  }, []);

  return (
    <AuthContext.Provider value={{ user, initializing, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
