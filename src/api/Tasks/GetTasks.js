import { db } from "../../firebase_config/firebase"
import { collection, getDocs } from "firebase/firestore";   
import AsyncStorage from '@react-native-async-storage/async-storage';

function groupTasksByCategory(tasks) {

    const grouped = {};

    tasks.forEach((tasks) => {
        const category = tasks.category;

        if (!grouped[category]) {
            grouped[category] = [];
        }   

        grouped[category].push(tasks);
    });

    return grouped;
}   

function getRandomTask(grouped){

  const randomIndex= Math.floor(Math.random() * grouped.length);
  return grouped[randomIndex];
}

function selectOneFromEachCategory(grouped){
  const selectedTasks = [];

  const categories = Object.keys(grouped);

  categories.forEach((category) => {
    const tasksInCategory = grouped[category];
    const randomTasks = getRandomTask(tasksInCategory);

    selectedTasks.push(randomTasks);

  });

  return selectedTasks;

}

function checkTotalPoints(selectedTasks, maxpoints=300) {
  const finalTasks = [];
  let ct=0;
  let totalpoints=0;

  const sortedTasks = [...selectedTasks].sort((a, b) => a.points - b.points);

  sortedTasks.forEach((task) => {
    if(totalpoints+task.points<= maxpoints && ct<5) {
      finalTasks.push(task); 
      ct++; 
      totalpoints += task.points;
    }
  })  
  return finalTasks;
}

function getTodayDateString() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

export async function GetDailyTasks(maxPoints = 300) {
    try {
        const todayDate = getTodayDateString(); // Ex: "2026-02-12"
        const storageKey = `dailyTasks_${todayDate}`;
        
        // PASUL 1: Verificăm dacă avem deja taskuri salvate pentru azi
        const cachedTasks = await AsyncStorage.getItem(storageKey);
        
        if (cachedTasks) {
            console.log("📦 Loading tasks from cache for:", todayDate);
            return JSON.parse(cachedTasks);
        }
        
        // PASUL 2: Dacă nu avem în cache, generăm taskuri noi
        console.log("🔄 Generating new daily tasks for:", todayDate);
        
        // 2a. Luăm TOATE taskurile din Firestore
        const snapshot = await getDocs(collection(db, "tasks"));
        const allTasks = [];
        
        snapshot.forEach((doc) => {
            allTasks.push({ id: doc.id, ...doc.data() });
        });
        
        if (allTasks.length === 0) {
            return [];
        }

        // 2b. Le grupăm pe categorii
        const groupedTasks = groupTasksByCategory(allTasks);
        
        // 2c. Selectăm câte unul random din fiecare categorie
        const selectedTasks = selectOneFromEachCategory(groupedTasks);
        
        // 2d. Filtrăm pentru a nu depăși maxPoints
        const finalTasks = checkTotalPoints(selectedTasks, maxPoints);
        
        // PASUL 3: Salvăm în cache pentru restul zilei
        await AsyncStorage.setItem(storageKey, JSON.stringify(finalTasks));
        
        // PASUL 4: Ștergem cache-ul vechi (taskuri de ieri, alaltăieri, etc.)
        await cleanOldCache(todayDate);
        
        return finalTasks;
        
    } catch (error) {

        console.error("❌ Error fetching daily tasks:", error);
        return [];
    }
}

async function cleanOldCache(currentDate) {
    try {
        const allKeys = await AsyncStorage.getAllKeys();
        const taskKeys = allKeys.filter(key => key.startsWith('dailyTasks_'));
        
        // Ștergem toate cheile care NU sunt pentru data curentă
        const keysToDelete = taskKeys.filter(key => key !== `dailyTasks_${currentDate}`);
        
        if (keysToDelete.length > 0) {
            await AsyncStorage.multiRemove(keysToDelete);
            console.log("🧹 Cleaned old cache:", keysToDelete.length, "entries");
        }
    } catch (error) {
        console.error("⚠️ Error cleaning old cache:", error);
    }
}

export async function GetTasks() {
    try{
        const snapshot = await getDocs(collection(db, "tasks"));
        const tasks = [];

        snapshot.forEach((doc)=>{
            tasks.push({ id: doc.id, ...doc.data() });
        });
        return tasks;
    }catch(error){
        console.error("Error fetching tasks: ", error);
        return [];
    }
}
