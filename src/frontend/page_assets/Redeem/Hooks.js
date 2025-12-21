import { useState } from "react";

// State & logic for Redeem page (React Native–safe)
export function useRedeemState(initialPoints) {
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [sortOrder, setSortOrder] = useState("desc");
  const [showPopup, setShowPopup] = useState(false);
  const [redeemedReward, setRedeemedReward] = useState(null);
  const [userPoints, setUserPoints] = useState(initialPoints);
  const [claims, setClaims] = useState([]);
  const [showDetails, setShowDetails] = useState(null);
  const [favorites, setFavorites] = useState([]);
  const [sortFavorites, setSortFavorites] = useState(false);
  const [giftMode, setGiftMode] = useState(false);
  const [activeReview, setActiveReview] = useState(null);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState("");

  // Claim or gift a reward
  const claimReward = (reward, isGifted = false) => {
    setUserPoints((p) => p - reward.points);

    setClaims((prev) => [
      {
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
      },
      ...prev,
    ]);

    setRedeemedReward(reward);
    setGiftMode(isGifted);
    setShowPopup(true);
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

    claimReward,
    closePopup,
    openReview,
    submitReview,
    toggleFav,
  };
}
