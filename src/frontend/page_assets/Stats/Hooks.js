import { useState, useEffect } from 'react';
import { auth } from '../../../firebase_config/firebase';
import { statsService } from '../../../api/Stats/statsService';

/**
 * Hook pentru gestionarea statisticilor din pagina Stats
 * DOAR state management și formatare pentru UI
 * Logica de business este în statsService
 * 
 * @param {Date|null} selectedDate - Data selectată în calendar (null = vizualizare lunară)
 * @returns {Object} { loading, actions, total, markedDates, refreshStats, error }
 */
export const useStats = (selectedDate = null) => {
  const [loading, setLoading] = useState(true);
  const [actions, setActions] = useState([]);
  const [total, setTotal] = useState('0.00');
  const [markedDates, setMarkedDates] = useState({});
  const [error, setError] = useState(null);

  useEffect(() => {
    loadStats();
  }, [selectedDate]);

  const loadStats = async () => {
    const user = auth.currentUser;
    
    console.log('[useStats] Loading stats for user:', user?.uid);
    console.log('[useStats] Selected date:', selectedDate);
    
    if (!user) {
      console.log('[useStats] No authenticated user');
      setLoading(false);
      setError('User not authenticated');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (selectedDate) {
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
    
    // Calculează total CO2 din datele reale ale task-urilor
    const totalCO2 = completions.reduce((sum, completion) => sum + (completion.co2 || 0), 0);
    setTotal(totalCO2.toFixed(2));
    
    // Pentru vizualizarea zilnică, nu e nevoie de markedDates
    setMarkedDates({});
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
    
    // Calculează total CO2 din datele reale ale task-urilor
    const totalCO2 = completions.reduce((sum, completion) => sum + (completion.co2 || 0), 0);
    setTotal(totalCO2.toFixed(2));
    
    // Preia zilele marcate din statsService
    const marked = await statsService.getMarkedDatesForMonth(userId, year, month);
    console.log('[useStats] Marked dates:', marked);
    setMarkedDates(marked);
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
      
      grouped[title].times += 1;
      grouped[title].co2 += completion.co2 || 0; // CO2 vine din task
    });
    
    // Convertește în array și formatează CO2
    return Object.values(grouped).map(item => ({
      ...item,
      co2: `${item.co2.toFixed(2)} kg CO₂`
    }));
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
    refreshStats: loadStats
  };
};
