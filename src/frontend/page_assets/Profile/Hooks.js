import { useEffect, useState } from "react";
import { auth, db } from "../../../firebase_config/firebase";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export const useProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("[useProfile] mounted");
    let isMounted = true;

    const handleUser = async (user) => {
      console.log("[useProfile] onAuthStateChanged ->", user);
      if (!user) {
        if (!isMounted) return;
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      setError(null);

      try {
        console.log("[useProfile] loading profile for uid:", user.uid);
        const ref = doc(db, "users", user.uid);
        const snap = await getDoc(ref);
        console.log("[useProfile] got snapshot:", snap.exists());

        if (!isMounted) return;

        if (snap.exists()) {
          const data = snap.data();

          setProfile({
            uid: user.uid,
            email: user.email,
            photoURL: user.photoURL || null,
            displayName: data.displayName || "",
            points: data.points || 0,
            completedHabits: data.completedHabits || [],
            streaks: data.streaks || 0,
            habitsCompleted: data.completedHabits?.length || 0,
          });
        } else {
          console.log("[useProfile] no user doc, creating empty profile");
          setProfile({
            uid: user.uid,
            email: user.email,
            photoURL: user.photoURL || null,
            displayName: "",
            points: 0,
            completedHabits: [],
            streaks: 0,
            habitsCompleted: 0,
          });
        }
      } catch (err) {
        console.error("[useProfile] Error loading profile:", err);
        setError(err);
      } finally {
        if (isMounted) setLoading(false);
        console.log("[useProfile] finished load (loading=false)");
      }
    };

    const unsubscribe = onAuthStateChanged(auth, handleUser, (err) => {
      console.error("[useProfile] onAuthStateChanged error:", err);
      setError(err);
      setLoading(false);
    });

    // safety timeout in case onAuthStateChanged never fires
    const t = setTimeout(() => {
      console.warn("[useProfile] timeout reached, forcing loading=false");
      if (isMounted) setLoading(false);
    }, 10000);

    return () => {
      console.log("[useProfile] unmount");
      isMounted = false;
      clearTimeout(t);
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, []);

  return { profile, loading, error };
};