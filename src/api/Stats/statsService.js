import { collection, addDoc, query, where, orderBy, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../../firebase_config/firebase';

const parseNumber = (value) => {
  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'string') {
    const parsed = Number.parseFloat(value.replace(/,/g, '.'));
    return Number.isFinite(parsed) ? parsed : null;
  }

  return null;
};

const getCo2Value = (completion, taskData) => {
  const completionCo2 = parseNumber(
    completion?.co2SavedKg ?? completion?.co2_saved ?? completion?.co2Saved ?? completion?.co2
  );
  if (completionCo2 !== null) {
    return completionCo2;
  }

  const taskCo2 = parseNumber(
    taskData?.co2 ?? taskData?.co2SavedKg ?? taskData?.co2_saved ?? taskData?.co2Saved
  );
  return taskCo2 !== null ? taskCo2 : 0;
};

const formatDateKey = (date) => {
  if (!(date instanceof Date) || Number.isNaN(date.getTime())) {
    return null;
  }

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

/**
 * Stats Service - API pentru gestionarea statisticilor
 * 
 * Acest serviciu se ocupă DOAR de:
 * 1. Salvarea completărilor de task-uri (task completions)
 * 2. Preluarea datelor de completări din Firestore
 * 3. Îmbinarea cu datele task-urilor pentru CO2 și points
 */
export const statsService = {
  
  // ═══════════════════════════════════════
  // 1. LOG TASK COMPLETION - Salvează completarea unui task
  // ═══════════════════════════════════════
  /**
   * Salvează că un user a completat un task
   * Nu salvăm CO2/points aici - le vom prelua din task când afișăm
   * 
   * @param {string} userId - ID-ul utilizatorului
   * @param {string} taskId - ID-ul task-ului din collection "tasks"
   * @returns {Promise<boolean>}
   */
  async logTaskCompletion(userId, taskId) {
    try {
      const completionsRef = collection(db, 'users', userId, 'taskCompletions');
      
      const now = new Date();
      const dateString = now.toISOString().split('T')[0]; // YYYY-MM-DD
      
      const completionEntry = {
        taskId: taskId,                    // Referință la task-ul din collection "tasks"
        completedAt: now,                  // Timestamp complet
        date: dateString                   // Data pentru query-uri rapide
      };
      
      // Salvează în sub-collection
      await addDoc(completionsRef, completionEntry);
      
      console.log('[statsService] Task completion logged:', taskId, dateString);
      return true;
    } catch (error) {
      console.error('Error logging task completion:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 2. GET COMPLETIONS WITH TASK DATA - Preia completări + date task
  // ═══════════════════════════════════════
  /**
   * Preia completările dintr-o perioadă și le îmbină cu datele task-urilor
   * 
   * @param {string} userId - ID-ul utilizatorului
   * @param {string} startDate - Data start (YYYY-MM-DD)
   * @param {string} endDate - Data end (YYYY-MM-DD)
   * @returns {Promise<Array>} Array de completări cu date task îmbinate
   */
  async getStatsForPeriod(userId, startDate, endDate) {
    try {
      // 1. Preia completările din perioadă
      const completionsRef = collection(db, 'users', userId, 'taskCompletions');
      const q = query(
        completionsRef,
        where('date', '>=', startDate),
        where('date', '<=', endDate),
        orderBy('date', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return [];
      }
      
      // 2. Extrage toate taskId-urile unice
      const taskIds = [...new Set(snapshot.docs.map(doc => doc.data().taskId))];
      
      // 3. Preia datele task-urilor din collection "tasks"
      const tasksData = await this._fetchTasksData(taskIds);
      
      // 4. Îmbină completările cu datele task-urilor
      const completionsWithTaskData = [];
      
      snapshot.forEach((doc) => {
        const completion = doc.data();
        const taskData = tasksData[completion.taskId];
        
        if (taskData) {
          const co2Value = getCo2Value(completion, taskData);
          completionsWithTaskData.push({
            id: doc.id,
            taskId: completion.taskId,
            date: completion.date,
            completedAt: completion.completedAt?.toDate ? completion.completedAt.toDate() : completion.completedAt,
            // Date din task
            title: taskData.title,
            category: taskData.category,
            points: taskData.points || 0,
            co2: co2Value,
            emoji: taskData.emoji,
            description: taskData.description
          });
        }
      });
      
      return completionsWithTaskData;
    } catch (error) {
      console.error('Error fetching stats for period:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 3. GET STATS FOR DATE - Pentru o zi specifică
  // ═══════════════════════════════════════
  /**
   * Preia statisticile pentru o zi specifică
   * 
   * @param {string} userId - ID-ul utilizatorului
   * @param {string} date - Data (YYYY-MM-DD)
   * @returns {Promise<Array>}
   */
  async getStatsForDate(userId, date) {
    try {
      return await this.getStatsForPeriod(userId, date, date);
    } catch (error) {
      console.error('Error fetching daily stats:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 3.5. GET ALL STATS - Preia toate completările unui user
  // ═══════════════════════════════════════
  /**
   * Preia toate completările unui utilizator (pentru statistici all-time)
   * 
   * @param {string} userId - ID-ul utilizatorului
   * @returns {Promise<Array>} Array de completări cu date task îmbinate
   */
  async getAllStatsForUser(userId) {
    try {
      // Preia toate completările (fără limitare de date)
      const completionsRef = collection(db, 'users', userId, 'taskCompletions');
      const q = query(
        completionsRef,
        orderBy('completedAt', 'desc')
      );
      
      const snapshot = await getDocs(q);
      
      if (snapshot.empty) {
        return [];
      }
      
      // Extrage toate taskId-urile unice
      const taskIds = [...new Set(snapshot.docs.map(doc => doc.data().taskId))];
      
      // Preia datele task-urilor din collection "tasks"
      const tasksData = await this._fetchTasksData(taskIds);
      
      // Îmbină completările cu datele task-urilor
      const completionsWithTaskData = [];
      
      snapshot.forEach((doc) => {
        const completion = doc.data();
        const taskData = tasksData[completion.taskId];
        
        if (taskData) {
          const co2Value = getCo2Value(completion, taskData);
          completionsWithTaskData.push({
            id: doc.id,
            taskId: completion.taskId,
            date: completion.date,
            completedAt: completion.completedAt?.toDate ? completion.completedAt.toDate() : completion.completedAt,
            // Date din task
            title: taskData.title,
            category: taskData.category,
            points: taskData.points || 0,
            co2: co2Value
          });
        }
      });
      
      return completionsWithTaskData;
    } catch (error) {
      console.error('Error fetching all stats:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════
  // 4. GET MARKED DATES - Zilele cu activități
  // ═══════════════════════════════════════
  /**
   * Preia zilele cu activități pentru a marca în calendar
   * 
   * @param {string} userId - ID-ul utilizatorului
   * @param {number} year - Anul
   * @param {number} month - Luna (0-indexed: 0 = ianuarie)
   * @returns {Promise<Object>} Obiect cu zile marcate { "2026-02-12": true, ... }
   */
  async getMarkedDatesForMonth(userId, year, month) {
    try {
      // Calculează start/end date pentru lună
      const startDate = `${year}-${String(month + 1).padStart(2, '0')}-01`;
      const lastDay = new Date(year, month + 1, 0).getDate();
      const endDate = `${year}-${String(month + 1).padStart(2, '0')}-${lastDay}`;
      const startDateTime = new Date(year, month, 1, 0, 0, 0, 0);
      const endDateTime = new Date(year, month, lastDay, 23, 59, 59, 999);
      
      // Preia doar completările (fără să facem fetch la task data)
      const completionsRef = collection(db, 'users', userId, 'taskCompletions');
      const dateQuery = query(
        completionsRef,
        where('date', '>=', startDate),
        where('date', '<=', endDate)
      );
      const completedAtQuery = query(
        completionsRef,
        where('completedAt', '>=', startDateTime),
        where('completedAt', '<=', endDateTime),
        orderBy('completedAt', 'asc')
      );
      
      const [dateSnapshot, completedAtSnapshot] = await Promise.all([
        getDocs(dateQuery),
        getDocs(completedAtQuery)
      ]);
      
      // Creează obiect cu zilele unice
      const marked = {};

      dateSnapshot.forEach((doc) => {
        const date = doc.data().date;
        if (typeof date === 'string' && date.trim()) {
          marked[date] = true;
        }
      });

      completedAtSnapshot.forEach((doc) => {
        const data = doc.data();
        const completedAt = data?.completedAt?.toDate ? data.completedAt.toDate() : data?.completedAt;
        const dateKey = formatDateKey(completedAt instanceof Date ? completedAt : null);
        if (dateKey) {
          marked[dateKey] = true;
        }
      });
      
      return marked;
    } catch (error) {
      console.error('Error fetching marked dates:', error);
      return {};
    }
  },

  // ═══════════════════════════════════════
  // HELPER - Preia datele task-urilor din collection "tasks"
  // ═══════════════════════════════════════
  /**
   * @private
   * Preia datele pentru mai multe task-uri dintr-o singură operație
   */
  async _fetchTasksData(taskIds) {
    try {
      const tasksData = {};
      
      // Fetch fiecare task
      const fetchPromises = taskIds.map(async (taskId) => {
        try {
          const taskRef = doc(db, 'tasks', taskId);
          const taskSnap = await getDoc(taskRef);
          
          if (taskSnap.exists()) {
            tasksData[taskId] = taskSnap.data();
          } else {
            console.warn(`Task not found: ${taskId}`);
            // Task nu există, returnăm date default
            tasksData[taskId] = {
              title: 'Unknown Task',
              category: 'general',
              points: 0,
              co2: 0,
              emoji: '❓'
            };
          }
        } catch (error) {
          console.error(`Error fetching task ${taskId}:`, error);
          tasksData[taskId] = {
            title: 'Error Loading Task',
            category: 'general',
            points: 0,
            co2: 0,
            emoji: '⚠️'
          };
        }
      });
      
      await Promise.all(fetchPromises);
      
      return tasksData;
    } catch (error) {
      console.error('Error fetching tasks data:', error);
      throw error;
    }
  }
};
