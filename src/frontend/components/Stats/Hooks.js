import { useState, useEffect } from 'react';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';

const normalizeNumber = (value, fallback = null) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(/,/g, '.'));
    return Number.isFinite(parsed) ? parsed : fallback;
  }

  return fallback;
};

const formatTotalValue = (value) => {
  const safeValue = normalizeNumber(value, 0);
  return safeValue.toFixed(2);
};

const buildMarkedDatesFromCompletions = (completions) => {
  const marked = {};

  completions.forEach((completion) => {
    if (typeof completion?.date === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(completion.date)) {
      marked[completion.date] = true;
      return;
    }

    const completedAt = completion?.completedAt?.toDate
      ? completion.completedAt.toDate()
      : completion?.completedAt instanceof Date
        ? completion.completedAt
        : completion?.completedAt
          ? new Date(completion.completedAt)
          : null;

    if (completedAt && !Number.isNaN(completedAt.getTime())) {
      const dateKey = formatDate(completedAt);
      marked[dateKey] = true;
    }
  });

  return marked;
};

/**
 * Hook pentru gestionarea statisticilor din pagina Stats
 * DOAR state management și formatare pentru UI
 * Logica de business este în statsService
 * 
 * @param {Date|null} selectedDate - Data selectată în calendar (null = vizualizare lunară)
 * @param {string} viewMode - 'daily', 'monthly', or 'total'
 * @returns {Object} { loading, actions, total, markedDates, refreshStats, error, totalTasks, currentStreak, longestStreak }
 */
export const useStats = (selectedDate = null, viewMode = 'monthly') => {
  const [loading, setLoading] = useState(true);
  const [actions, setActions] = useState([]);
  const [total, setTotal] = useState('0.00');
  const [markedDates, setMarkedDates] = useState({});
  const [error, setError] = useState(null);
  const [totalTasks, setTotalTasks] = useState(0);
  const [currentStreak, setCurrentStreak] = useState(0);
  const [longestStreak, setLongestStreak] = useState(0);

  useEffect(() => {
    loadStats();
  }, [selectedDate, viewMode]);

  const loadStats = async () => {
    const user = auth.currentUser;
    
    console.log('[useStats] Loading stats for user:', user?.uid);
    console.log('[useStats] Selected date:', selectedDate);
    console.log('[useStats] View mode:', viewMode);
    
    if (!user) {
      console.log('[useStats] No authenticated user');
      setLoading(false);
      setError('User not authenticated');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (viewMode === 'total') {
        // Statistici pentru toate timpurile
        await loadTotalStats(user.uid);
      } else if (selectedDate) {
        // Statistici pentru o zi specifică
        await loadDailyStats(user.uid, selectedDate);
      } else {
        // Statistici pentru luna curentă
        await loadMonthlyStats(user.uid);
      }
    } catch (error) {
      console.error('Error loading stats:', error);
      setError('Failed to load statistics');
      setActions([]);
      setTotal('0.00');
      setTotalTasks(0);
      setCurrentStreak(0);
      setLongestStreak(0);
    } finally {
      setLoading(false);
    }
  };

  /**
   * Încarcă statisticile pentru o zi specifică
   */
  const loadDailyStats = async (userId, date) => {
    const dateString = formatDate(date);
    console.log('[useStats] Loading daily stats for:', dateString);
    
    // Preia completările cu date task din statsService
    const completions = await statsService.getStatsForDate(userId, dateString);
    console.log('[useStats] Daily completions:', completions);
    
    const grouped = groupActionsByTitle(completions);
    setActions(grouped);
    
    // Calculate CO2 saved only for this specific day
    const dailyCO2 = completions.reduce((sum, c) => sum + normalizeNumber(c.co2, 0), 0);
    setTotal(formatTotalValue(dailyCO2));
    
    // Pentru vizualizarea zilnică, nu e nevoie de markedDates
    const allCompletions = await statsService.getAllStatsForUser(userId);
    setTotalTasks(allCompletions.length);
    const { current, longest } = calculateStreaks(allCompletions);
    setCurrentStreak(current);
    setLongestStreak(longest);
    setMarkedDates(buildMarkedDatesFromCompletions(allCompletions));
  };

  /**
   * Încarcă statisticile pentru luna curentă
   */
  const loadMonthlyStats = async (userId) => {
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth(); // 0-indexed
    
    const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
    const lastDay = new Date(year, month + 1, 0).getDate();
    const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${lastDay}`;
    
    console.log('[useStats] Loading monthly stats:', startDate, 'to', endDate);
    
    // Preia completările cu date task din statsService
    const completions = await statsService.getStatsForPeriod(userId, startDate, endDate);
    console.log('[useStats] Monthly completions:', completions);
    
    const grouped = groupActionsByTitle(completions);
    setActions(grouped);
    
    // Get total CO2 from user profile
    const { userService } = await import('../../../api/User/userService');
    const userProfile = await userService.getUserProfile(userId);
    const profileCo2 = normalizeNumber(userProfile?.stats?.carbonSaved, null);
    const fallbackCo2 = completions.reduce((sum, c) => sum + normalizeNumber(c.co2, 0), 0);
    const totalCO2 = profileCo2 === null ? fallbackCo2 : profileCo2;
    setTotal(formatTotalValue(totalCO2));
    
    // Get all completions for streak/task counting
    const allCompletions = await statsService.getAllStatsForUser(userId);
    setTotalTasks(allCompletions.length);
    const { current, longest } = calculateStreaks(allCompletions);
    setCurrentStreak(current);
    setLongestStreak(longest);
    setMarkedDates(buildMarkedDatesFromCompletions(allCompletions));
  };

  /**
   * Încarcă statisticile pentru toate timpurile
   */
  const loadTotalStats = async (userId) => {
    console.log('[useStats] Loading total stats');
    
    // Preia toate completările
    const completions = await statsService.getAllStatsForUser(userId);
    console.log('[useStats] Total completions:', completions);
    
    const grouped = groupActionsByTitle(completions);
    setActions(grouped);
    
    // Get total CO2 from user profile
    const { userService } = await import('../../../api/User/userService');
    const userProfile = await userService.getUserProfile(userId);
    const profileCo2 = normalizeNumber(userProfile?.stats?.carbonSaved, null);
    const fallbackCo2 = completions.reduce((sum, c) => sum + normalizeNumber(c.co2, 0), 0);
    const totalCO2 = profileCo2 === null ? fallbackCo2 : profileCo2;
    setTotal(formatTotalValue(totalCO2));
    
    // Calculează numărul total de task-uri
    const completedHabits = normalizeNumber(userProfile?.stats?.completedHabits, null);
    const totalTasksValue = completedHabits === null
      ? completions.length
      : Math.max(0, Math.round(completedHabits));
    setTotalTasks(totalTasksValue);
    
    // Calculează streak-uri
    const { current, longest } = calculateStreaks(completions);
    setCurrentStreak(current);
    setLongestStreak(longest);
    
    // Nu sunt necesare markedDates pentru vizualizarea totală
    setMarkedDates({});
  };

  /**
   * Calculează current streak și longest streak
   */
  const calculateStreaks = (completions) => {
    if (completions.length === 0) {
      return { current: 0, longest: 0 };
    }

    // Grupează completările pe zile
    const dateSet = new Set();
    completions.forEach(completion => {
      if (completion.completedAt) {
        const date = new Date(completion.completedAt);
        const dateKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
        dateSet.add(dateKey);
      }
    });

    const sortedDates = Array.from(dateSet).sort();
    
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Verifică dacă există completare astăzi sau ieri pentru current streak
    const todayStr = formatDate(today);
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    const yesterdayStr = formatDate(yesterday);
    
    if (sortedDates.includes(todayStr) || sortedDates.includes(yesterdayStr)) {
      // Calculează current streak de la ultima zi completă
      let checkDate = new Date(today);
      if (!sortedDates.includes(todayStr)) {
        checkDate = yesterday;
      }
      
      while (sortedDates.includes(formatDate(checkDate))) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }
    
    // Calculează longest streak
    for (let i = 0; i < sortedDates.length; i++) {
      if (i === 0) {
        tempStreak = 1;
      } else {
        const prevDate = new Date(sortedDates[i - 1]);
        const currDate = new Date(sortedDates[i]);
        const diffDays = Math.floor((currDate - prevDate) / (1000 * 60 * 60 * 24));
        
        if (diffDays === 1) {
          tempStreak++;
        } else {
          longestStreak = Math.max(longestStreak, tempStreak);
          tempStreak = 1;
        }
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak);
    
    return { current: currentStreak, longest: longestStreak };
  };

  /**
   * Grupează acțiunile după titlu și calculează totalurile
   * CO2 vine din task, nu e calculat hardcoded
   */
  const groupActionsByTitle = (completions) => {
    const grouped = {};
    
    completions.forEach(completion => {
      const title = completion.title || 'Unknown Task';
      
      if (!grouped[title]) {
        grouped[title] = {
          label: title,
          times: 0,
          co2: 0
        };
      }
      
      const co2Value = normalizeNumber(completion.co2, 0);
      grouped[title].times += 1;
      grouped[title].co2 += co2Value; // CO2 vine din task
    });
    
    // Convertește în array și formatează CO2
    return Object.values(grouped).map(item => {
      const safeCo2 = normalizeNumber(item.co2, 0);
      return {
        ...item,
        co2: `${safeCo2.toFixed(2)} kg CO₂`
      };
    });
  };

  /**
   * Formatează o dată în format YYYY-MM-DD
   */
  const formatDate = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };

  return {
    loading,
    actions,
    total,
    markedDates,
    error,
    totalTasks,
    currentStreak,
    longestStreak,
    refreshStats: loadStats
  };
};
