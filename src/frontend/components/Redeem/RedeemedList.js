import { View, Text, Pressable, FlatList, Modal, TextInput } from "react-native";
import { BlurView } from "expo-blur";
import styles from "./Styles/RedeemedListStyles";

export default function RedeemedList({
  claims,
  openReview,
  activeReview,
  setActiveReview,
  newRating,
  setNewRating,
  newComment,
  setNewComment,
  submitReview,
}) {
  return (
    <View style={styles.container}>
      <Text style={styles.heading}>
        My Redeemed Rewards
      </Text>

      <FlatList
        data={claims}
        keyExtractor={(_, idx) => idx.toString()}
        ItemSeparatorComponent={() => (
          <View style={styles.separator} />
        )}
        renderItem={({ item, index }) => (
          <View style={styles.itemContainer}>
            {/* Reward row */}
            <View style={styles.rewardRow}>
              <Text style={styles.rewardIcon}>{item.icon}</Text>
              <Text style={styles.rewardName}>
                {item.name}
              </Text>
            </View>

            {/* Status */}
            <Text style={styles.statusText}>
              {item.status}
            </Text>

            {/* Actions */}
            <View style={styles.actionsRow}>
              {item.gifted && (
                <View style={styles.giftedBadge}>
                  <Text style={styles.giftedBadgeText}>
                    Gifted
                  </Text>
                </View>
              )}

              {item.feedback === "left" ? (
                <Text style={styles.reviewThanksText}>
                  Thank you for your {item.reviewRating}★ review!
                </Text>
              ) : (
                <Pressable
                  onPress={() => openReview(index)}
                  style={styles.leaveReviewButton}
                >
                  <Text style={styles.leaveReviewButtonText}>
                    Leave Review
                  </Text>
                </Pressable>
              )}
            </View>
          </View>
        )}
      />

      {/* Review modal */}
      <Modal
        visible={activeReview !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setActiveReview(null)}
      >
        {/* Background blur */}
        <Pressable
          onPress={() => setActiveReview(null)}
          style={styles.modalBackdropPressable}
        >
          <BlurView intensity={30} tint="light" style={styles.absoluteFill} />
          <View style={styles.modalOverlay} />
        </Pressable>

        {/* Modal content */}
        <View style={styles.modalCenterContainer}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>
              Leave a Review
            </Text>

            {/* Stars */}
            <View style={styles.starsRow}>
              {[1, 2, 3, 4, 5].map((s) => (
                <Pressable key={s} onPress={() => setNewRating(s)}>
                  <Text style={s <= newRating ? styles.starActive : styles.starInactive}>
                    ★
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Comment */}
            <TextInput
              style={styles.commentInput}
              placeholder="Share your thoughts..."
              placeholderTextColor="#9CA3AF"
              value={newComment}
              onChangeText={setNewComment}
              multiline
              numberOfLines={3}
            />

            {/* Submit */}
            <Pressable
              disabled={newRating === 0}
              onPress={() => submitReview(activeReview)}
              style={[styles.submitButton, newRating === 0 ? styles.submitButtonDisabled : styles.submitButtonEnabled]}
            >
              <Text style={styles.submitButtonText}>
                Submit Review
              </Text>
            </Pressable>

            {/* Cancel */}
            <Pressable onPress={() => setActiveReview(null)} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
