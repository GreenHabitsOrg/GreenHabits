import { db } from "../../firebase_config/firebase";
import { collection, getDocs } from "firebase/firestore";

export async function CategoryLabelsRewards() {
    try {
        const snapshot = await getDocs(collection(db, "categoryLabelsRewards"));
        const categoryLabelsRewards = [];

        snapshot.forEach((doc) => {
            const data = doc.data() || {};
            const value = (data.value ?? doc.id ?? "").toString().trim();
            const label = (data.label ?? data.name ?? value ?? "").toString().trim();
            categoryLabelsRewards.push({ id: doc.id, ...data, value, label });
        });

        return categoryLabelsRewards;
    } catch (error) {
        console.error("Error fetching category labels rewards: ", error);
        return [];
    }
}