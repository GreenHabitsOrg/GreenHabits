import { View, Text, Pressable } from "react-native";
import styles from "./Styles/RedeemCardStyles";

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
  const progressFillStyle = getProgressFillStyle(progressPercent, canRedeem);

  return (
    <View
      style={[styles.cardContainer, styles.card, !canRedeem && styles.cardDisabled]}
    >
      
      {/* Favorite button */}
      <Pressable
        onPress={() => toggleFav && toggleFav(name)}
        style={styles.favoriteButton}
        hitSlop={15}
      >
        <Text style={[styles.favoriteIcon, isFav ? styles.favoriteIconActive : styles.favoriteIconInactive]}>
           {/* Earth pentru stea activă */}
          {isFav ? "★" : "☆"}
        </Text>
      </Pressable>

      {/* Title row */}
      <View style={styles.titleRow}>
        <View style={styles.iconContainer}>
            <Text style={styles.iconText}>{icon}</Text>
        </View>
        
        <Text style={styles.rewardName}>
           {/* DarkGreen */}
          {name}
        </Text>
      </View>

      {/* Description */}
      <Pressable onPress={() => setShowDetails && setShowDetails(reward)}>
        <Text style={styles.description}>
           {/* O nuanță derivată din DarkGreen, puțin mai deschisă */}
          {description}
        </Text>
      </Pressable>

      {/* Progress bar */}
      <View style={styles.progressTrack}>
        <View style={progressFillStyle} />
      </View>

      {/* Footer */}
      <View style={styles.footerRow}>
        
        <View>
          <Text style={styles.costLabel}>Cost</Text>
          <Text style={styles.costValue}>
          {points} <Text style={styles.costUnit}>pts</Text>
            </Text>
        </View>

        <View style={styles.buttonsRow}>
          {/* Redeem */}
          <Pressable
            disabled={!canRedeem}
            onPress={() => claimReward && claimReward(reward, false)}
            style={[
              styles.redeemButton,
              canRedeem ? styles.redeemButtonEnabled : styles.redeemButtonDisabled,
            ]}
          >
            <Text style={[styles.buttonTextBase, canRedeem ? styles.redeemButtonTextEnabled : styles.redeemButtonTextDisabled]}>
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
                style={[
                  styles.giftButton,
                  canRedeem ? styles.giftButtonEnabled : styles.giftButtonDisabled,
                ]}
             >
               <Text style={[styles.buttonTextBase, canRedeem ? styles.giftButtonTextEnabled : styles.giftButtonTextDisabled]}>
                 Gift
               </Text>
             </Pressable>
          )}
        </View>
      </View>
    </View>
  );
}

function getProgressFillStyle(progressPercent, canRedeem) {
  return [
    styles.progressFillBase,
    canRedeem ? styles.progressFillRedeemable : styles.progressFillLocked,
    styles.progressFillOpacity,
    { width: `${progressPercent}%` },
  ];
}
