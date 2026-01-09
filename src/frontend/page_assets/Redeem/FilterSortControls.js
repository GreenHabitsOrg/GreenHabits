import { View, Text, Pressable, Modal } from "react-native";
import { BlurView } from "expo-blur";
import { useState } from "react";

export default function FilterSortControls({
  selectedCategory,
  setSelectedCategory,
  categoryOptions = [],
  sortOrder,
  setSortOrder,
  loading = false,
}) {
  const [showCategories, setShowCategories] = useState(false);
  const [showSort, setShowSort] = useState(false);

  const currentLabel =
    categoryOptions?.find((o) => o.value === selectedCategory)?.label ??
    "All Categories";

  return (
    <View className="px-6 mb-4">
      {/* Top row buttons */}
      <View className="flex-row justify-between">
        {/* Filter button */}
        <Pressable
          onPress={() => !loading && setShowCategories(true)}
          className={`px-5 py-2 rounded-full ${loading ? "bg-darkgreen/50" : "bg-darkgreen"}`}>
          <Text className="text-white font-semibold">{currentLabel} ⌄</Text>
        </Pressable>

        {/* Sort button */}
        <Pressable
          onPress={() => setShowSort(true)}
          className="bg-darkgreen px-5 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">Sort ▼</Text>
        </Pressable>
      </View>

      {/* CATEGORY MODAL */}
      <Modal transparent visible={showCategories} animationType="fade">
        <Pressable
          className="absolute inset-0"
          onPress={() => setShowCategories(false)}
        >
          <BlurView intensity={50} tint="dark" style={{ flex: 1 }} />
        </Pressable>
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-bigbox border-2 border-darkgreen rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            {categoryOptions.length === 0 ? (
              <View className="px-5 py-4">
                <Text className="text-darkgreen font-semibold text-center">No categories</Text>
              </View>
            ) : (
              categoryOptions.map((cat) => (
                <Pressable
                  key={cat.value}
                  disabled={loading}
                  onPress={() => {
                    setSelectedCategory(cat.value);
                    setShowCategories(false);
                  }}
                  className={`px-5 py-4 border-b border-smallbox ${
                    selectedCategory === cat.value ? "bg-earth" : ""
                  }`}
                >
                  <Text className="text-darkgreen font-semibold text-center">
                    {(cat.label ?? "").toString().trim() || cat.value || "Unknown"}
                  </Text>
                </Pressable>
              ))
            )}
          </View>
        </View>
      </Modal>

      {/* SORT MODAL */}
      <Modal transparent visible={showSort} animationType="fade">
        <Pressable
          className="absolute inset-0"
          onPress={() => setShowSort(false)}
        >
          <BlurView intensity={50} tint="dark" style={{ flex: 1 }} />
        </Pressable>
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-bigbox border-2 border-darkgreen rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden">
            <Pressable
              onPress={() => {
                setSortOrder("desc");
                setShowSort(false);
              }}
              className={`px-5 py-4 border-b border-smallbox ${
                sortOrder === "desc" ? "bg-earth" : ""
              }`}
            >
              <Text className="text-darkgreen font-semibold text-center">
                Highest → Lowest
              </Text>
            </Pressable>

            <Pressable
              onPress={() => {
                setSortOrder("asc");
                setShowSort(false);
              }}
              className={`px-5 py-4 ${
                sortOrder === "asc" ? "bg-earth" : ""
              }`}
            >
              <Text className="text-darkgreen font-semibold text-center">
                Lowest → Highest
              </Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}
