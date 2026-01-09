import { View, Text, Pressable } from "react-native";

export default function RewardCard({
  reward,
  userPoints = 0,
  favorites = [],
  toggleFav,
  claimReward,
  setGiftMode,
  setShowDetails,
}) {
  // --- SAFETY CHECK ---
  if (!reward) return null; 

  const points = reward.points || 0;
  const name = reward.name || "Unknown Reward";
  const icon = reward.icon || "🎁";
  const description = reward.description || "";
  const isDigital = reward.isDigital || false;

  const canRedeem = userPoints >= points;
  const isFav = favorites.includes(name);
  
  const progressPercent = points > 0 
    ? Math.min(100, Math.round((userPoints / points) * 100))
    : 100;

  return (
    <View
      className="rounded-2xl border mb-5 p-5 overflow-hidden"
      style={{
        // Folosim BigBox (#DDE6DE) cu transparență pentru efect modern
        backgroundColor: 'rgba(221, 230, 222, 0.65)', 
        borderColor: '#ffffff', // Border alb pentru clean look
        borderWidth: 1.5,
        opacity: !canRedeem ? 0.7 : 1, 
      }}
    >
      
      {/* Favorite button */}
      <Pressable
        onPress={() => toggleFav && toggleFav(name)}
        className="absolute right-4 top-4 z-10 p-1"
        hitSlop={15}
      >
        <Text style={{ fontSize: 24, color: isFav ? '#B39283' : 'rgba(37, 89, 56, 0.2)' }}>
           {/* Earth pentru stea activă */}
          {isFav ? "★" : "☆"}
        </Text>
      </Pressable>

      {/* Title row */}
      <View className="flex-row items-center gap-4 pr-8 mb-3">
        <View className="w-12 h-12 rounded-xl bg-white/40 items-center justify-center">
            <Text className="text-2xl">{icon}</Text>
        </View>
        
        <Text className="text-lg font-bold flex-shrink" style={{ color: '#255938' }}>
           {/* DarkGreen */}
          {name}
        </Text>
      </View>

      {/* Description */}
      <Pressable onPress={() => setShowDetails && setShowDetails(reward)}>
        <Text className="text-sm mb-4 leading-5" style={{ color: '#5c7a65' }}>
           {/* O nuanță derivată din DarkGreen, puțin mai deschisă */}
          {description}
        </Text>
      </Pressable>

      {/* Progress bar */}
      <View className="h-2 w-full bg-white rounded-full overflow-hidden mb-4">
        <View
          className="h-full rounded-full"
          style={{
            width: `${progressPercent}%`,
            // DarkGreen dacă ai puncte, Earth dacă nu
            backgroundColor: canRedeem ? '#255938' : '#B39283', 
            opacity: 0.9
          }}
        />
      </View>

      {/* Footer */}
      <View className="flex-row items-center justify-between mt-1">
        
        <View>
            <Text className="text-xs font-semibold uppercase" style={{ color: '#B39283' }}>Cost</Text>
            <Text className="font-bold text-lg" style={{ color: '#255938' }}>
            {points} <Text className="text-sm font-normal" style={{ color: '#5c7a65' }}>pts</Text>
            </Text>
        </View>

        <View className="flex-row gap-3">
          {/* Redeem */}
          <Pressable
            disabled={!canRedeem}
            onPress={() => claimReward && claimReward(reward, false)}
            className="px-5 py-2.5 rounded-xl flex-row items-center justify-center"
            style={{
                backgroundColor: canRedeem ? '#255938' : '#C5D9D0', // DarkGreen sau SmallBox
                shadowColor: '#255938',
                shadowOpacity: canRedeem ? 0.3 : 0,
                shadowRadius: 6,
                elevation: canRedeem ? 4 : 0
            }}
          >
            <Text className="font-bold text-sm" style={{ color: canRedeem ? '#F5EFE6' : '#255938' }}>
              Redeem
            </Text>
          </Pressable>

          {/* Gift */}
          {!isDigital && (
             <Pressable
                disabled={!canRedeem}
                onPress={() => {
                  if (setGiftMode) setGiftMode(true);
                  if (claimReward) claimReward(reward, true);
                }}
                className="px-4 py-2.5 rounded-xl border"
                style={{
                    borderColor: canRedeem ? '#B39283' : '#C5D9D0', // Earth border
                    backgroundColor: 'transparent'
                }}
             >
               <Text className="font-bold text-sm" style={{ color: canRedeem ? '#B39283' : '#9ca3af' }}>
                 Gift
               </Text>
             </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}