import { useState, useEffect } from "react";
import { auth } from "../../../firebase_config/firebase";
import { userService } from "../../../api/User/userService";
import { useStatsContext } from "../../../context/StatsContext";


export default function useRedeemState() {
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
  const [claimsLoading, setClaimsLoading] = useState(true);
  const { stats, loading: statsLoading } = useStatsContext();

  useEffect(() => {
    if (stats) {
      setUserPoints(stats.availablePoints || 0);
      return;
    }

    if (!statsLoading) {
      setUserPoints(0);
    }
  }, [stats, statsLoading]);

  // Încarcă doar claims-urile user-ului din Firestore
  useEffect(() => {
    const loadClaims = async () => {
      const user = auth.currentUser;
      if (!user) {
        setClaimsLoading(false);
        return;
      }

      try {
        const profile = await userService.getUserProfile(user.uid);
        if (profile) {
          setClaims(profile.rewardsRedeemed || []);
        }
      } catch (error) {
        console.error("Error loading user claims:", error);
      } finally {
        setClaimsLoading(false);
      }
    };

    loadClaims();
  }, []);

  // --- FUNCȚIA FIXATĂ PENTRU ERORI FIREBASE ---
  const claimReward = async (reward, isGifted = false) => {
    const user = auth.currentUser;
    if (!user) return;

    // 1. SANITIZARE (Rezolvă eroarea "undefined"):
    const safeName = reward.name || reward.title || "Unknown Reward";
    const safeId = reward.id || reward.key || safeName; 
    
    // Verificăm toate variantele posibile pentru puncte
    const safePoints = Number(reward.points) || Number(reward.cost) || Number(reward.value) || 0;
    
    const safeDescription = reward.description || "";
    const isDigital = !!reward.isDigital;

    // Verificăm dacă userul are destule puncte
    if (userPoints < safePoints) {
        alert("Not enough points!");
        return;
    }

    try {
      // 2. Trimitem date curate către userService
      // Notă: Trimitem "date" ca string ISO sau Date object. 
      // userService-ul tău (dacă l-ai modificat cum am vorbit) va ști să îl pună în array fără serverTimestamp.
      await userService.redeemReward(user.uid, {
        id: safeId,
        title: safeName,
        points: safePoints,
        description: safeDescription,
        isGift: isGifted,
        date: new Date() // Folosim data telefonului
      });

      // Actualizare Locală
      setUserPoints((p) => p - safePoints);

      const newClaim = {
        ...reward,
        id: safeId,
        name: safeName,
        points: safePoints,
        date: new Date(),
        status: isDigital ? "claimed (digital)" : (isGifted ? "gifted" : "pending"),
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
    loading: claimsLoading || statsLoading,

    claimReward,
    closePopup,
    openReview,
    submitReview,
    toggleFav,
  };
}