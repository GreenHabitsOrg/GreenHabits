import { db } from "../firebase_config/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";


async function GetRewards() {
  // Fetch all documents from the "rewards" collection and return them as an array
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