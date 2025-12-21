// src/frontend/page_assets/redeem/RewardsData.js
// Rewards list & category labels (React Native safe)
import { GetRewards } from "../../../api/Redeem/GetRewards";
import { CategoryLabelsRewards } from "../../../api/Redeem/CategoryLabelsRewards";

// Fetch all rewards from Firestore
export async function getRewardsFromFirestore() {
  try {
    const rewards = await GetRewards();
    return rewards || [];
  } catch (error) {
    console.error("Error fetching rewards: ", error);
    return [];
  }
}

// Fetch category labels from Firestore
export async function getCategoryLabelsFromFirestore() {
  try {
    const categoryArray = (await CategoryLabelsRewards()) || [];
    const categoryLabels = {};

    categoryArray.forEach((doc) => {
      const key = (doc.value ?? doc.id ?? "").toString().trim();
      const label = (
        doc.label ?? doc.name ?? key ?? "Unknown"
      ).toString().trim();
      if (key) {
        categoryLabels[key] = label || key || "Unknown";
      }
    });

    // debug: remove or guard behind __DEV__ if needed
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.log("fetched category labels:", categoryLabels);
    }

    return categoryLabels;
  } catch (error) {
    console.error("Error fetching category labels: ", error);
    return {};
  }
}
