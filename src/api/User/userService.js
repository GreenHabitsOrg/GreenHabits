import { doc, getDoc, setDoc, updateDoc, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../../firebase_config/firebase';
import { updateProfile, updateEmail } from 'firebase/auth';

const DEFAULT_ROLE = 'user';

const DEFAULT_SOCIAL = {
  friendsCount: 0,
  followersCount: 0,
  followingCount: 0,
  isPublicProfile: true
};

const DEFAULT_SETTINGS = {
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
  shareDataForImpact: true,
  workplaceAnonymity: false
};

function normalizeRole(role) {
  if (role === 'business' || role === 'employee' || role === 'user') {
    return role;
  }
  return DEFAULT_ROLE;
}

export const userService = {
  // ═══════════════════════════════════════
  // 1. CREATE - Creare profil la signup
  // ═══════════════════════════════════════
  async createUserProfile(userId, userData) {
    try {
      const userRef = doc(db, 'users', userId);
      
      const newProfile = {
        uid: userId,
        email: userData.email || '',
        displayName: userData.displayName || '',
        photoURL: userData.photoURL || null,
        phoneNumber: null,
        bio: null,
        role: normalizeRole(userData.role),
        businessId: userData.businessId || null,
        timezone: null,
        
        stats: {
          totalPoints: 0,
          availablePoints: 0,
          level: 1,
          xp: 0,
          currentStreak: 0,
          longestStreak: 0,
          lastActivityDate: null,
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
        
        achievements: [],
        rewardsRedeemed: [],
        totalRewardsRedeemed: 0,
        totalPointsSpent: 0,
        
        settings: DEFAULT_SETTINGS,
        
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
        lastLoginAt: serverTimestamp(),
        isActive: true,
        isPremium: false,
        
        social: DEFAULT_SOCIAL
      };
      
      await setDoc(userRef, newProfile);
      return newProfile;
    } catch (error) {
      console.error('Error creating user profile:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 2. READ - Preia profil user
  // ═══════════════════════════════════════
  async getUserProfile(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (userSnap.exists()) {
        const data = userSnap.data();
        const normalizedSettings = {
          ...DEFAULT_SETTINGS,
          ...(data.settings || {}),
          notificationCategories: {
            ...DEFAULT_SETTINGS.notificationCategories,
            ...(data.settings?.notificationCategories || {})
          }
        };

        const normalizedProfile = {
          id: userSnap.id,
          ...data,
          role: normalizeRole(data.role),
          businessId: data.businessId ?? null,
          timezone: data.timezone ?? null,
          settings: {
            ...normalizedSettings
          },
          social: data.social || DEFAULT_SOCIAL
        };

        const migration = {};
        if (!data.role || data.role !== normalizedProfile.role) {
          migration.role = normalizedProfile.role;
        }
        if (!('businessId' in data)) {
          migration.businessId = normalizedProfile.businessId;
        }
        if (!('timezone' in data)) {
          migration.timezone = normalizedProfile.timezone;
        }
        const hasMissingSettingsFields = !data.settings || Object.keys(DEFAULT_SETTINGS).some(
          (key) => !(key in (data.settings || {}))
        );
        const hasMissingCategoryFields = !data.settings?.notificationCategories || Object.keys(
          DEFAULT_SETTINGS.notificationCategories
        ).some((key) => !(key in (data.settings?.notificationCategories || {})));

        if (hasMissingSettingsFields || hasMissingCategoryFields) {
          migration.settings = normalizedSettings;
        }
        if (!data.social) {
          migration.social = normalizedProfile.social;
        }

        if (Object.keys(migration).length > 0) {
          await updateDoc(userRef, {
            ...migration,
            updatedAt: serverTimestamp()
          });
        }

        return normalizedProfile;
      }
      return null;
    } catch (error) {
      console.error('Error getting user profile:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 3. UPDATE - Actualizează profil
  // ═══════════════════════════════════════
  async updateUserProfile(userId, updates) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Error updating user profile:', error);
      throw error;
    }
  },

  async updateUserSettings(userId, settings) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        settings,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Error updating user settings:', error);
      throw error;
    }
  },

  async updateUserTimezone(userId, timezone) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        timezone: timezone || null,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Error updating user timezone:', error);
      throw error;
    }
  },

  // Adaugă această funcție în userService
  async migrateUserToSocial(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);

      if (userSnap.exists()) {
        const userData = userSnap.data();

        // Dacă nu are social, adaugă-l
        if (!userData.social) {
          await updateDoc(userRef, {
            social: {
              friendsCount: 0,
              followersCount: 0,
              followingCount: 0,
              isPublicProfile: true
            }
          });
          console.log('User migrated to include social fields');
        }
      }
    } catch (error) {
      console.error('Error migrating user:', error);
    }
  },

  // ═══════════════════════════════════════
  // 4. STATS - Actualizează statistici după habit completion
  // ═══════════════════════════════════════
  async updateStatsAfterHabitCompletion(userId, habitData) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) throw new Error('User not found');
      
      const userData = userSnap.data();
      const stats = userData.stats || {};
      
      // Calculează impact pe categorii
      const impacts = {
        water: { carbonSaved: 0.5, waterSaved: 50, treesPlanted: 0.1 },
        energy: { carbonSaved: 1.0, waterSaved: 0, treesPlanted: 0.2 },
        waste: { carbonSaved: 0.3, plasticAvoided: 0.5, treesPlanted: 0.15 },
        transport: { carbonSaved: 2.0, waterSaved: 0, treesPlanted: 0.3 }
      };
      
      const impact = impacts[habitData.category] || {};
      const points = habitData.points || 10;
      
      // Actualizează category stats
      const categoryStats = stats.categoryStats || {};
      const currentCategory = categoryStats[habitData.category] || { completed: 0, points: 0 };
      categoryStats[habitData.category] = {
        completed: currentCategory.completed + 1,
        points: currentCategory.points + points
      };
      
      // Calculează streak
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastActivity = stats.lastActivityDate?.toDate();
      let newStreak = stats.currentStreak || 0;
      
      if (lastActivity) {
        lastActivity.setHours(0, 0, 0, 0);
        const daysDiff = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          newStreak += 1; // Continuă streak-ul
        } else if (daysDiff > 1) {
          newStreak = 1; // Reset streak
        }
        // daysDiff === 0 → același zi, nu modifica streak
      } else {
        newStreak = 1; // Primul habit
      }
      
      const updatedStats = {
        totalPoints: (stats.totalPoints || 0) + points,
        availablePoints: (stats.availablePoints || 0) + points,
        xp: (stats.xp || 0) + points,
        level: Math.floor(((stats.xp || 0) + points) / 100) + 1,
        currentStreak: newStreak,
        longestStreak: Math.max(stats.longestStreak || 0, newStreak),
        lastActivityDate: serverTimestamp(),
        completedHabits: (stats.completedHabits || 0) + 1,
        completedToday: (stats.completedToday || 0) + 1,
        treesPlanted: Math.round(((stats.treesPlanted || 0) + (impact.treesPlanted || 0)) * 10) / 10,
        carbonSaved: Math.round(((stats.carbonSaved || 0) + (impact.carbonSaved || 0)) * 100) / 100,
        waterSaved: Math.round((stats.waterSaved || 0) + (impact.waterSaved || 0)),
        plasticAvoided: Math.round(((stats.plasticAvoided || 0) + (impact.plasticAvoided || 0)) * 10) / 10,
        categoryStats
      };
      
      await updateDoc(userRef, {
        stats: updatedStats,
        updatedAt: serverTimestamp()
      });
      
      return updatedStats;
    } catch (error) {
      console.error('Error updating stats:', error);
      throw error;
    }
  },

 // ═══════════════════════════════════════
  // 5. REWARDS - Redeem reward (CORECTAT)
  // ═══════════════════════════════════════
  async redeemReward(userId, rewardData) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) throw new Error('User not found');
      
      const userData = userSnap.data();
      const availablePoints = userData.stats?.availablePoints || 0;
      
      if (availablePoints < rewardData.points) {
        throw new Error('Insufficient points');
      }
      
      const rewardEntry = {
        rewardId: rewardData.id,
        title: rewardData.title,
        pointsSpent: rewardData.points,
        // FIX: Folosim data din parametru sau data curentă a telefonului.
        // serverTimestamp() NU merge în interiorul unui array.
        redeemedAt: rewardData.date || new Date(), 
        status: 'pending'
      };
      
      const rewardsRedeemed = userData.rewardsRedeemed || [];
      rewardsRedeemed.push(rewardEntry);
      
      await updateDoc(userRef, {
        'stats.availablePoints': availablePoints - rewardData.points,
        totalPointsSpent: (userData.totalPointsSpent || 0) + rewardData.points,
        totalRewardsRedeemed: (userData.totalRewardsRedeemed || 0) + 1,
        rewardsRedeemed,
        updatedAt: serverTimestamp() // Aici e OK, nu e în array
      });
      
      return true;
    } catch (error) {
      console.error('Error redeeming reward:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 6. ACHIEVEMENTS - Adaugă achievement (CORECTAT)
  // ═══════════════════════════════════════
  async addAchievement(userId, achievementId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) throw new Error('User not found');
      
      const userData = userSnap.data();
      const achievements = userData.achievements || [];
      
      // Verifică dacă nu există deja
      if (achievements.find(a => a.id === achievementId)) {
        return false; // Deja deblocat
      }
      
      achievements.push({
        id: achievementId,
        // FIX: Același fix ca mai sus. Folosim new Date() în loc de serverTimestamp()
        unlockedAt: new Date(), 
        progress: 100,
        notified: false
      });
      
      await updateDoc(userRef, {
        achievements,
        updatedAt: serverTimestamp()
      });
      
      return true;
    } catch (error) {
      console.error('Error adding achievement:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 7. RESET - Reset daily stats (cron job)
  // ═══════════════════════════════════════
  async resetDailyStats(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        'stats.completedToday': 0,
        updatedAt: serverTimestamp()
      });
      return true;
    } catch (error) {
      console.error('Error resetting daily stats:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 8. UPDATE DISPLAY NAME - Sincronizare Firebase Auth + Firestore
  // ═══════════════════════════════════════
  async updateDisplayName(userId, newDisplayName) {
    try {
      const currentUser = auth.currentUser;
      
      if (!currentUser || currentUser.uid !== userId) {
        throw new Error('User not authenticated or UID mismatch');
      }

      // 1. Actualizează Firebase Auth
      await updateProfile(currentUser, {
        displayName: newDisplayName
      });

      // 2. Actualizează Firestore
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        displayName: newDisplayName,
        updatedAt: serverTimestamp()
      });

      console.log('[userService] DisplayName updated successfully:', newDisplayName);
      return true;
    } catch (error) {
      console.error('Error updating display name:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 9. UPDATE EMAIL - Sincronizare Firebase Auth + Firestore
  // ═══════════════════════════════════════
  async updateUserEmail(userId, newEmail) {
    try {
      const currentUser = auth.currentUser;
      
      if (!currentUser || currentUser.uid !== userId) {
        throw new Error('User not authenticated or UID mismatch');
      }

      // 1. Actualizează Firebase Auth
      await updateEmail(currentUser, newEmail);

      // 2. Actualizează Firestore
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        email: newEmail,
        updatedAt: serverTimestamp()
      });

      console.log('[userService] Email updated successfully:', newEmail);
      return true;
    } catch (error) {
      console.error('Error updating email:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 10. UPDATE PHOTO URL - Sincronizare Firebase Auth + Firestore
  // ═══════════════════════════════════════
  async updatePhotoURL(userId, newPhotoURL) {
    try {
      const currentUser = auth.currentUser;
      
      if (!currentUser || currentUser.uid !== userId) {
        throw new Error('User not authenticated or UID mismatch');
      }

      // 1. Actualizează Firebase Auth
      await updateProfile(currentUser, {
        photoURL: newPhotoURL
      });

      // 2. Actualizează Firestore
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        photoURL: newPhotoURL,
        updatedAt: serverTimestamp()
      });

      console.log('[userService] PhotoURL updated successfully');
      return true;
    } catch (error) {
      console.error('Error updating photo URL:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 11. UPDATE PROFILE INFO - Actualizare completă profil
  // ═══════════════════════════════════════
  async updateProfileInfo(userId, updates) {
    try {
      const currentUser = auth.currentUser;
      
      if (!currentUser || currentUser.uid !== userId) {
        throw new Error('User not authenticated or UID mismatch');
      }

      // 1. Actualizează Firebase Auth (doar displayName și photoURL)
      const authUpdates = {};
      if (updates.displayName !== undefined) {
        authUpdates.displayName = updates.displayName;
      }
      if (updates.photoURL !== undefined) {
        authUpdates.photoURL = updates.photoURL;
      }

      if (Object.keys(authUpdates).length > 0) {
        await updateProfile(currentUser, authUpdates);
      }

      // 2. Actualizează Email separat dacă este necesar
      if (updates.email && updates.email !== currentUser.email) {
        await updateEmail(currentUser, updates.email);
      }

      // 3. Actualizează Firestore cu toate modificările
      const userRef = doc(db, 'users', userId);
      await updateDoc(userRef, {
        ...updates,
        updatedAt: serverTimestamp()
      });

      console.log('[userService] Profile info updated successfully');
      return true;
    } catch (error) {
      console.error('Error updating profile info:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 12. UPDATE USER POINTS - Actualizare puncte după completarea task-ului
  // ═══════════════════════════════════════
  async updateUserPoints(userId, points, co2 = 0) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        throw new Error('User not found');
      }
      
      const userData = userSnap.data();
      const stats = userData.stats || {};
      
      // Actualizează punctele și CO2
      const newTotalPoints = (stats.totalPoints || 0) + points;
      const newAvailablePoints = (stats.availablePoints || 0) + points;
      const newXp = (stats.xp || 0) + points;
      const newLevel = Math.floor(newXp / 100) + 1;
      const newCompletedHabits = (stats.completedHabits || 0) + 1;
      const newCarbonSaved = Math.round(((stats.carbonSaved || 0) + co2) * 100) / 100;
      
      // Actualizează streak
      const today = new Date();
      today.setHours(0, 0, 0, 0);
      const lastActivity = stats.lastActivityDate?.toDate ? stats.lastActivityDate.toDate() : null;
      let newStreak = stats.currentStreak || 0;
      
      if (lastActivity) {
        lastActivity.setHours(0, 0, 0, 0);
        const daysDiff = Math.floor((today - lastActivity) / (1000 * 60 * 60 * 24));
        
        if (daysDiff === 1) {
          newStreak += 1; // Continuă streak-ul
        } else if (daysDiff > 1) {
          newStreak = 1; // Reset streak
        }
        // daysDiff === 0 → aceeași zi, nu modifica streak
      } else {
        newStreak = 1; // Primul task
      }
      
      await updateDoc(userRef, {
        'stats.totalPoints': newTotalPoints,
        'stats.availablePoints': newAvailablePoints,
        'stats.xp': newXp,
        'stats.level': newLevel,
        'stats.completedHabits': newCompletedHabits,
        'stats.carbonSaved': newCarbonSaved,
        'stats.currentStreak': newStreak,
        'stats.longestStreak': Math.max(stats.longestStreak || 0, newStreak),
        'stats.lastActivityDate': serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      
      console.log('[userService] User points and CO2 updated:', {points, co2, newTotalPoints, newCarbonSaved});
      return true;
    } catch (error) {
      console.error('Error updating user points:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 13. GET USER POINTS - Preia punctele disponibile ale user-ului
  // ═══════════════════════════════════════
  async getUserPoints(userId) {
    try {
      const userRef = doc(db, 'users', userId);
      const userSnap = await getDoc(userRef);
      
      if (!userSnap.exists()) {
        return 0;
      }
      
      const userData = userSnap.data();
      return userData.stats?.availablePoints || 0;
    } catch (error) {
      console.error('Error getting user points:', error);
      return 0;
    }
  }
};


