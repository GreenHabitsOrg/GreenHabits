import { db } from "../../../firebase_config/firebase.js";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

export async function GetRewards() {
  try{
  const snapshot = await getDocs(collection(db, "rewards"));
  const rewards = [];

    snapshot.forEach((doc) => {
      rewards.push({ id: doc.id, ...doc.data() });
    });
    return rewards;
    }catch(error){
        console.error("Error fetching rewards: ", error);
    }


  return rewards;
}