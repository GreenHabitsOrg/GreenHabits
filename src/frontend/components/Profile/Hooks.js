import { useEffect, useRef, useState } from "react";
import { auth } from "../../../firebase_config/firebase";
import { onAuthStateChanged } from "firebase/auth";
import { userService } from "../../../api/User/userService";

export const useProfile = () => {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [refreshTrigger, setRefreshTrigger] = useState(0);
  const hasLoadedOnce = useRef(false);

  const refreshProfile = () => {
    console.log("[useProfile] Manual refresh triggered");
    setRefreshTrigger(prev => prev + 1);
  };

  useEffect(() => {
    console.log("[useProfile] mounted");
    let isMounted = true;

    const handleUser = async (user) => {
      console.log("[useProfile] onAuthStateChanged ->", user?.email);
      if (!user) {
        if (!isMounted) return;
        setProfile(null);
        setLoading(false);
        hasLoadedOnce.current = true;
        return;
      }

      if (!hasLoadedOnce.current) {
        setLoading(true);
      }
      setError(null);

      try {
        console.log("[useProfile] loading profile for uid:", user.uid);
        
        // Încearcă să preia profilul din Firestore
        let userData = await userService.getUserProfile(user.uid);
        
        // Dacă nu există profil, creează unul nou
        if (!userData) {
          console.log("[useProfile] no user doc, creating profile");
          await userService.createUserProfile(user.uid, {
            email: user.email,
            displayName: user.displayName || user.email?.split('@')[0] || 'User',
            photoURL: user.photoURL
          });
          userData = await userService.getUserProfile(user.uid);
        }

        if (!isMounted) return;

        // Setează profilul cu structura completă
        setProfile({
          uid: user.uid,
          email: user.email,
          photoURL: user.photoURL || userData.photoURL || null,
          displayName: userData.displayName || user.displayName || 'User',
          bio: userData.bio || null,
          
          // Stats complete
          stats: userData.stats || {
            totalPoints: 0,
            availablePoints: 0,
            level: 1,
            xp: 0,
            currentStreak: 0,
            longestStreak: 0,
            completedHabits: 0,
            completedToday: 0,
            totalHabitsCreated: 0,
            treesPlanted: 0,
            carbonSaved: 0,
            waterSaved: 0,
            plasticAvoided: 0,
            categoryStats: {
              water: { completed: 0, points: 0 },
              energy: { completed: 0, points: 0 },
              waste: { completed: 0, points: 0 },
              transport: { completed: 0, points: 0 }
            }
          },
          
          achievements: userData.achievements || [],
          rewardsRedeemed: userData.rewardsRedeemed || [],
          totalRewardsRedeemed: userData.totalRewardsRedeemed || 0,
          totalPointsSpent: userData.totalPointsSpent || 0,
          
          settings: userData.settings || {
            notificationsEnabled: true,
            notificationCategories: {
              social: true,
              tasks: true,
              summary: true
            },
            dailyReminder: true,
            reminderTime: '09:00',
            darkMode: false,
            language: 'en',
            shareDataForImpact: true
          },
          timezone: userData.timezone || null,
          
          createdAt: userData.createdAt,
          updatedAt: userData.updatedAt,
          lastLoginAt: userData.lastLoginAt,
          isActive: userData.isActive !== undefined ? userData.isActive : true,
          isPremium: userData.isPremium || false,
          
          social: userData.social || {
            friendsCount: 0,
            followersCount: 0,
            followingCount: 0,
            isPublicProfile: true
          }
        });

        console.log("[useProfile] profile loaded successfully");
      } catch (err) {
        console.error("[useProfile] Error loading profile:", err);
        setError(err);
      } finally {
        if (isMounted) {
            if (!hasLoadedOnce.current) {
              setLoading(false);
              hasLoadedOnce.current = true;
              console.log("[useProfile] finished load (loading=false)");
            }
        }
      }
    };

    const unsubscribe = onAuthStateChanged(auth, handleUser, (err) => {
      console.error("[useProfile] onAuthStateChanged error:", err);
      setError(err);
      setLoading(false);
        hasLoadedOnce.current = true;
    });

    // safety timeout in case onAuthStateChanged never fires
    const t = setTimeout(() => {
      console.warn("[useProfile] timeout reached, forcing loading=false");
        if (isMounted) {
          setLoading(false);
          hasLoadedOnce.current = true;
        }
    }, 10000);

    return () => {
      console.log("[useProfile] unmount");
      isMounted = false;
      clearTimeout(t);
      if (typeof unsubscribe === "function") unsubscribe();
    };
  }, [refreshTrigger]);

  return { profile, loading, error, refreshProfile };
};