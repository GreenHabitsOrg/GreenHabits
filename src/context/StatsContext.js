import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase_config/firebase';
import { useAuthContext } from './AuthContext';

const StatsContext = createContext({ stats: null, loading: true, error: null });

export const useStatsContext = () => useContext(StatsContext);

export const StatsProvider = ({ children }) => {
  const { user } = useAuthContext();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let isMounted = true;
    let unsubscribe;

    const reset = () => {
      if (!isMounted) return;
      setStats(null);
      setLoading(false);
      setError(null);
    };

    if (!user?.uid) {
      reset();
      return () => {
        isMounted = false;
        if (typeof unsubscribe === 'function') {
          unsubscribe();
        }
      };
    }

    setLoading(true);
    setError(null);

    const userRef = doc(db, 'users', user.uid);

    const applySnapshot = (snapshot) => {
      if (!isMounted) return;
      if (!snapshot.exists()) {
        setStats(null);
        setLoading(false);
        return;
      }

      const data = snapshot.data();
      setStats(data?.stats || null);
      setLoading(false);
    };

    const handleError = async (err) => {
      if (!isMounted) return;
      setError(err);
      setLoading(false);

      try {
        const fallback = await getDoc(userRef);
        if (!isMounted) return;
        setStats(fallback.exists() ? fallback.data()?.stats || null : null);
      } catch (fallbackError) {
        if (!isMounted) return;
        setError(fallbackError);
      }
    };

    unsubscribe = onSnapshot(userRef, applySnapshot, handleError);

    return () => {
      isMounted = false;
      if (typeof unsubscribe === 'function') {
        unsubscribe();
      }
    };
  }, [user?.uid]);

  const value = useMemo(() => ({ stats, loading, error }), [stats, loading, error]);

  return <StatsContext.Provider value={value}>{children}</StatsContext.Provider>;
};
