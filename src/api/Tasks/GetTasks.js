import { db } from "../../firebase_config/firebase"
import { collection, getDocs } from "firebase/firestore";   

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