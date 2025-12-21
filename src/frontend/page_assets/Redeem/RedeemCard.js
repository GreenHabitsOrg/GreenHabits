import { View, Text, Pressable } from "react-native";

export default function RewardCard({
  reward,
  userPoints,
  favorites,
  toggleFav,
  claimReward,
  setGiftMode,
  setShowDetails,
}) {
  const canRedeem = userPoints >= reward.points;
  const isFav = favorites.includes(reward.name);

  return (
    <View
      className={`bg-bigbox border border-smallbox rounded-xl p-4 mb-4 ${
        !canRedeem ? "opacity-60" : ""
      }`}
    >
      {/* Favorite button */}
      <Pressable
        onPress={() => toggleFav(reward.name)}
        className="absolute right-3 top-3 z-10"
        hitSlop={10}
      >
        <Text className="text-2xl text-darkgreen">
          {isFav ? "★" : "☆"}
        </Text>
      </Pressable>

      {/* Title row */}
      <View className="flex-row items-center gap-3 pr-6 mb-2">
        <Text className="text-2xl">{reward.icon}</Text>
        <Text className="text-base font-semibold text-darkgreen flex-shrink">
          {reward.name}
        </Text>
      </View>

      {/* Description */}
      <Pressable onPress={() => setShowDetails(reward)}>
        <Text className="text-sm text-darkgreen/80 mb-3">
          {reward.description}
        </Text>
      </Pressable>

      {/* Progress bar */}
      <View className="h-2 bg-smallbox rounded-full overflow-hidden mb-3">
        <View
          className="h-full bg-darkgreen"
          style={{
            width: `${Math.min(
              100,
              Math.round((userPoints / reward.points) * 100)
            )}%`,
          }}
        />
      </View>

      {/* Footer */}
      <View className="flex-row items-center justify-between mt-1">
        <Text className="font-bold text-darkgreen">
          {reward.points} points
        </Text>

        <View className="flex-row gap-2">
          {/* Redeem */}
          <Pressable
            disabled={!canRedeem}
            onPress={() => claimReward(reward, false)}
            className={`px-4 py-2 rounded-lg ${
              canRedeem ? "bg-darkgreen" : "bg-darkgreen/50"
            }`}
          >
            <Text className="text-fundal font-semibold text-sm">
              Redeem
            </Text>
          </Pressable>

          {/* Gift */}
          <Pressable
            disabled={!canRedeem || reward.isDigital}
            onPress={() => {
              setGiftMode(true);
              claimReward(reward, true);
            }}
            className={`px-4 py-2 rounded-lg ${
              !canRedeem || reward.isDigital
                ? "bg-darkgreen/50"
                : "bg-darkgreen"
            }`}
          >
            <Text className="text-fundal font-semibold text-sm">
              Gift
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
