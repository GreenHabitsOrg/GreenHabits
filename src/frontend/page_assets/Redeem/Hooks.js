import { useState, useEffect } from "react";
import { auth } from "../../../firebase_config/firebase";
import { userService } from "../../../api/User/userService";

// State & logic for Redeem page (React Native–safe)
export function useRedeemState() {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showPopup, setShowPopup] = useState(false);
  const [redeemedReward, setRedeemedReward] = useState(null);
  const [userPoints, setUserPoints] = useState(0);
  const [claims, setClaims] = useState([]);
  const [showDetails, setShowDetails] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [sortFavorites, setSortFavorites] = useState(false);
  const [giftMode, setGiftMode] = useState(false);
  const [activeReview, setActiveReview] = useState(null);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");
  const [loading, setLoading] = useState(true);

  // Încarcă punctele user-ului din Firestore
  useEffect(() => {
    const loadUserPoints = async () => {
      const user = auth.currentUser;
      if (!user) {
        setLoading(false);
        return;
      }

      try {
        const profile = await userService.getUserProfile(user.uid);
        if (profile) {
          setUserPoints(profile.stats?.availablePoints || 0);
          setClaims(profile.rewardsRedeemed || []);
        }
      } catch (error) {
        console.error("Error loading user points:", error);
      } finally {
        setLoading(false);
      }
    };

    loadUserPoints();
  }, []);

  // Claim or gift a reward
  const claimReward = async (reward, isGifted = false) => {
    const user = auth.currentUser;
    if (!user) {
      console.error("User not authenticated");
      return;
    }

    try {
      // Actualizează în Firestore
      await userService.redeemReward(user.uid, {
        id: reward.id || reward.name,
        title: reward.name,
        points: reward.points
      });

      // Actualizează local
      setUserPoints((p) => p - reward.points);

      const newClaim = {
        ...reward,
        date: new Date(),
        status: reward.isDigital
          ? "claimed (digital)"
          : isGifted
          ? "gifted"
          : "pending",
        gifted: isGifted,
        feedback: null,
        reviewRating: 0,
        review: "",
      };

      setClaims((prev) => [newClaim, ...prev]);
      setRedeemedReward(reward);
      setGiftMode(isGifted);
      setShowPopup(true);
    } catch (error) {
      console.error("Error claiming reward:", error);
      alert(error.message || "Failed to claim reward");
    }
  };

  const closePopup = () => {
    setShowPopup(false);
    setRedeemedReward(null);
    setGiftMode(false);
  };

  // Review handling
  const openReview = (idx) => {
    setActiveReview(idx);
    setNewRating(0);
    setNewComment("");
  };

  const submitReview = (idx) => {
    setClaims((prev) =>
      prev.map((claim, k) =>
        k === idx
          ? {
              ...claim,
              reviewRating: newRating,
              review: newComment,
              feedback: "left",
            }
          : claim
      )
    );

    setActiveReview(null);
    setNewRating(0);
    setNewComment("");
  };

  // Favorites
  const toggleFav = (name) => {
    setFavorites((prev) =>
      prev.includes(name)
        ? prev.filter((n) => n !== name)
        : [...prev, name]
    );
  };

  return {
    selectedCategory,
    setSelectedCategory,
    sortOrder,
    setSortOrder,
    showPopup,
    setShowPopup,
    redeemedReward,
    setRedeemedReward,
    userPoints,
    setUserPoints,
    claims,
    setClaims,
    showDetails,
    setShowDetails,
    favorites,
    setFavorites,
    sortFavorites,
    setSortFavorites,
    giftMode,
    setGiftMode,
    activeReview,
    setActiveReview,
    newRating,
    setNewRating,
    newComment,
    setNewComment,
    loading,

    claimReward,
    closePopup,
    openReview,
    submitReview,
    toggleFav,
  };
}
