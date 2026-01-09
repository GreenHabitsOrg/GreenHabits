import React, { useMemo, useState, useEffect } from "react";
import { View, Text, Pressable, ActivityIndicator } from "react-native";
import { Animated } from 'react-native';
import NavBar from '../page_assets/Common/NavBar';
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getRewardsFromFirestore,
  getCategoryLabelsFromFirestore,
} from "../page_assets/Redeem/RewardsData";
import RewardCard from "../page_assets/Redeem/RedeemCard";
import PopupRedeem from "../page_assets/Redeem/PopupRedeem";
import DetailsModal from "../page_assets/Redeem/DetailsModal";
import FilterSortControls from "../page_assets/Redeem/FilterSortControls";
import { useRedeemState } from "../page_assets/Redeem/Hooks";

export default function Redeem() {
  const scrollY = new Animated.Value(0);
  const {
    selectedCategory,
    setSelectedCategory,
    sortOrder,
    setSortOrder,
    showPopup,
    redeemedReward,
    userPoints,
    showDetails,
    setShowDetails,
    favorites,
    sortFavorites,
    setSortFavorites,
    giftMode,
    claimReward,
    closePopup,
    toggleFav,
    loading: loadingPoints,
  } = useRedeemState();

  const [rewards, setRewards] = useState([]);
  const [categoryLabels, setCategoryLabels] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch rewards and categories from Firestore on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [fetchedRewards, fetchedCategories] = await Promise.all([
        getRewardsFromFirestore(),
        getCategoryLabelsFromFirestore(),
      ]);
      setRewards(fetchedRewards);
      setCategoryLabels(fetchedCategories);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Which category values are actually used by fetched rewards (normalized)
  const categoriesUsed = React.useMemo(
    () =>
      new Set(
        rewards
          .map((r) => (r?.category ?? "").toString().trim())
          .filter(Boolean)
      ),
    [rewards]
  );

  // Build category options dynamically from fetched data (display the Firestore `label` exactly as stored)
  const normalize = (s = "") => s.toString().trim().replace(/[^a-z0-9]/gi, "").toLowerCase();

const categoryOptions = useMemo(() => {
  const labelMap = Object.fromEntries(
    Object.entries(categoryLabels).map(([k, label]) => [normalize(k), label])
  );

  const entries = Array.from(categoriesUsed)
    .map((v) => {
      const key = normalize(v);
      const label = labelMap[key] ?? labelMap[v] ?? v; // folosește label din Firestore dacă există
      return { value: v, label };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

  return [{ value: "all", label: "All Categories" }, ...entries];
}, [categoryLabels, categoriesUsed]);

  // Debug: log category options in dev
  React.useEffect(() => {
    if (typeof __DEV__ !== "undefined" && __DEV__) {
      console.log("categoryOptions:", categoryOptions);
      console.log("categoriesUsed:", Array.from(categoriesUsed));
    }
  }, [categoryOptions, categoriesUsed]);

  // Filter + sort rewards (normalize category comparison)
  const filteredRewards = useMemo(() => {
    const sel = (selectedCategory ?? "all").toString().trim();

    let list =
      sel === "all"
        ? rewards
        : rewards.filter(
            (r) => (r?.category ?? "").toString().trim() === sel
          );

    if (sortFavorites) {
      list = list.filter((r) => favorites.includes(r.name));
    }

    return [...list].sort((a, b) =>
      sortOrder === "asc" ? a.points - b.points : b.points - a.points
    );
  }, [selectedCategory, sortFavorites, favorites, sortOrder, rewards]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-fundal" edges={['top', 'bottom']}>
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color="#2D5016" />
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-fundal" edges={['top', 'bottom']}>
      {/* Modals */}
      <PopupRedeem
        showPopup={showPopup}
        closePopup={closePopup}
        redeemedReward={redeemedReward}
        giftMode={giftMode}
      />
      <DetailsModal
        showDetails={showDetails}
        setShowDetails={setShowDetails}
      />

      {/* Header with points prominently displayed on the side */}
      <View className="px-6 pt-6 pb-4">
        <View className="flex-row items-center justify-between mb-2">
          <Text className="text-2xl font-extrabold text-darkgreen flex-1">
            Redeem your prize!
          </Text>
          <View className="bg-darkgreen px-4 py-2 rounded-full">
            <Text className="text-white font-bold text-lg">{userPoints}</Text>
            <Text className="text-white text-xs">Points</Text>
          </View>
        </View>
        <Text className="text-darkgreen">
          Choose your reward from the options below
        </Text>
      </View>

      {/* Quick link to Profile */}
      <View className="px-6 mb-3 items-center">
        <Pressable
          onPress={() => navigation.navigate("Profile")}
          className="bg-darkgreen px-4 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">Go to Profile</Text>
        </Pressable>
      </View>

      {/* Filter & Sort Controls (WITH DYNAMIC CATEGORIES) */}
      <FilterSortControls
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categoryOptions={categoryOptions}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        loading={loading}
      />

      {/* Favorites toggle */}
      <View className="px-6 mb-3">
        <Pressable
          onPress={() => setSortFavorites((f) => !f)}
          className="bg-darkgreen px-4 py-2 rounded-full self-start"
        >
          <Text className="text-white font-semibold">
            {sortFavorites ? "Show All" : "Favorites"}
          </Text>
        </Pressable>
      </View>

      {/* Rewards list */}
      {sortFavorites && filteredRewards.length === 0 ? (
        <View className="flex-1 items-center justify-center px-6">
          <Text className="text-darkgreen text-lg text-center font-semibold">
            No favorites yet!
          </Text>
          <Text className="text-darkgreen text-center mt-2">
            Tap the star icon on any reward to add it to your favorites!
          </Text>
        </View>
      ) : (
        <Animated.FlatList
          data={filteredRewards}
          keyExtractor={(item, index) => item.id ?? item.name ?? String(index)}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 90 }}
          renderItem={({ item }) => (
            <RewardCard
              reward={item}
              userPoints={userPoints}
              favorites={favorites}
              toggleFav={toggleFav}
              claimReward={claimReward}
              setShowDetails={setShowDetails}
            />
          )}
          onScroll={Animated.event(
            [{ nativeEvent: { contentOffset: { y: scrollY } } }],
            { useNativeDriver: true }
          )}
          scrollEventThrottle={16}
        />
      )}
      <NavBar scrollY={scrollY} />
    </SafeAreaView>
  );
}
