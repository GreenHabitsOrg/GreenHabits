import { View, Text, Pressable, FlatList, Modal, TextInput } from "react-native";
import { BlurView } from "expo-blur";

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
    <View className="bg-bigbox border border-smallbox rounded-2xl p-5 mb-4">
      <Text className="font-extrabold text-darkgreen mb-3">
        My Redeemed Rewards
      </Text>

      <FlatList
        data={claims}
        keyExtractor={(_, idx) => idx.toString()}
        ItemSeparatorComponent={() => (
          <View className="h-px bg-smallbox my-2" />
        )}
        renderItem={({ item, index }) => (
          <View className="py-2">
            {/* Reward row */}
            <View className="flex-row items-center gap-3 mb-1">
              <Text className="text-xl">{item.icon}</Text>
              <Text className="font-semibold text-darkgreen flex-1">
                {item.name}
              </Text>
            </View>

            {/* Status */}
            <Text className="text-xs italic text-darkgreen/70 mb-1">
              {item.status}
            </Text>

            {/* Actions */}
            <View className="flex-row items-center flex-wrap gap-2">
              {item.gifted && (
                <View className="px-2 py-0.5 rounded-full bg-emerald-100">
                  <Text className="text-emerald-700 text-xs font-bold">
                    Gifted
                  </Text>
                </View>
              )}

              {item.feedback === "left" ? (
                <Text className="text-sm text-emerald-900">
                  Thank you for your {item.reviewRating}★ review!
                </Text>
              ) : (
                <Pressable
                  onPress={() => openReview(index)}
                  className="px-3 py-1 rounded border border-smallbox bg-beige"
                >
                  <Text className="text-darkgreen text-xs font-semibold">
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
          className="absolute inset-0"
        >
          <BlurView intensity={30} tint="light" className="absolute inset-0" />
          <View className="absolute inset-0 bg-white/20" />
        </Pressable>

        {/* Modal content */}
        <View className="flex-1 items-center justify-center px-5">
          <View className="bg-bigbox border border-smallbox rounded-2xl p-6 w-full max-w-sm items-center">
            <Text className="font-bold text-lg text-darkgreen mb-2">
              Leave a Review
            </Text>

            {/* Stars */}
            <View className="flex-row gap-1 mb-3">
              {[1, 2, 3, 4, 5].map((s) => (
                <Pressable key={s} onPress={() => setNewRating(s)}>
                  <Text
                    className={`text-3xl ${
                      s <= newRating ? "text-yellow-400" : "text-gray-300"
                    }`}
                  >
                    ★
                  </Text>
                </Pressable>
              ))}
            </View>

            {/* Comment */}
            <TextInput
              className="w-full rounded border border-smallbox p-3 mb-3 text-darkgreen"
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
              className={`px-5 py-2 rounded-lg ${
                newRating === 0 ? "bg-darkgreen/50" : "bg-darkgreen"
              }`}
            >
              <Text className="text-fundal font-bold">
                Submit Review
              </Text>
            </Pressable>

            {/* Cancel */}
            <Pressable onPress={() => setActiveReview(null)} className="mt-3">
              <Text className="text-xs text-darkgreen underline">
                Cancel
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
