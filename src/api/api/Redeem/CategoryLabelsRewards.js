import { db } from "../../../firebase_config/firebase";
import { collection, getDocs, query, orderBy } from "firebase/firestore";

export async function CategoryLabelsRewards(category) {

    try {
        const snapshot= await getDocs(collection(db, "categorylabel"));
        const categoryLabelsRewards = [];

        snapshot.forEach((doc) => {
            categoryLabelsRewards.push({ id: doc.id, ...doc.data()  });
        });

        return categoryLabelsRewards;
    }catch(error){
        console.error("Error fetching category labels rewards: ", error);
    }
}