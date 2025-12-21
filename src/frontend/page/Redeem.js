import React, { useMemo } from "react";
import { View, Text, Pressable, FlatList } from "react-native";

import { origRewards, categoryLabels } from "../page_assets/Redeem/RewardsData";
import RewardCard from "../page_assets/Redeem/RedeemCard";
import PopupRedeem from "../page_assets/Redeem/PopupRedeem";
import DetailsModal from "../page_assets/Redeem/DetailsModal";
import FilterSortControls from "../page_assets/Redeem/FilterSortControls";
import { useRedeemState } from "../page_assets/Redeem/Hooks";

export default function Redeem() {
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
  } = useRedeemState(1500);

  // Build category options for dropdown
  const categoryOptions = useMemo(
    () => [
      { value: "all", label: "All Categories" },
      ...Object.entries(categoryLabels).map(([value, label]) => ({
        value,
        label,
      })),
    ],
    []
  );

  // Filter + sort rewards
  const rewards = useMemo(() => {
    let list =
      selectedCategory === "all"
        ? origRewards
        : origRewards.filter((r) => r.category === selectedCategory);

    if (sortFavorites) {
      list = list.filter((r) => favorites.includes(r.name));
    }

    return [...list].sort((a, b) =>
      sortOrder === "asc" ? a.points - b.points : b.points - a.points
    );
  }, [selectedCategory, sortFavorites, favorites, sortOrder]);

  return (
    <View className="flex-1 bg-fundal">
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

      {/* Header */}
      <View className="px-6 pt-6 pb-4">
        <Text className="text-2xl font-extrabold text-center text-darkgreen">
          Redeem your prize!
        </Text>
        <Text className="text-center text-darkgreen mt-1">
          You have <Text className="font-bold">{userPoints}</Text> Eco Points!
        </Text>
      </View>

      {/* Filter & Sort Controls (WITH CATEGORY DROPDOWN) */}
      <FilterSortControls
        selectedCategory={selectedCategory}
        setSelectedCategory={setSelectedCategory}
        categoryOptions={categoryOptions}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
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
      <FlatList
        data={rewards}
        keyExtractor={(item) => item.name}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerClassName="px-4 pb-6"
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
      />
    </View>
  );
}
