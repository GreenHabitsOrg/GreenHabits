import { View, Text, Pressable, Modal } from "react-native";
import { useState } from "react";

export default function FilterSortControls({
  selectedCategory,
  setSelectedCategory,
  categoryOptions,
  sortOrder,
  setSortOrder,
}) {
  const [showCategories, setShowCategories] = useState(false);
  const [showSort, setShowSort] = useState(false);

  return (
    <View className="px-6 mb-4">
      {/* Top row buttons */}
      <View className="flex-row justify-between">
        {/* Filter button */}
        <Pressable
          onPress={() => setShowCategories(true)}
          className="bg-darkgreen px-5 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">
            Filter ▼
          </Text>
        </Pressable>

        {/* Sort button */}
        <Pressable
          onPress={() => setShowSort(true)}
          className="bg-darkgreen px-5 py-2 rounded-full"
        >
          <Text className="text-white font-semibold">
            Sort ▼
          </Text>
        </Pressable>
      </View>

      {/* CATEGORY MODAL */}
      <Modal transparent visible={showCategories} animationType="fade">
        <Pressable
          className="absolute inset-0 bg-black/40"
          onPress={() => setShowCategories(false)}
        />
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-bigbox border border-smallbox rounded-2xl w-full max-w-sm">
            {categoryOptions.map((cat) => (
              <Pressable
                key={cat.value}
                onPress={() => {
                  setSelectedCategory(cat.value);
                  setShowCategories(false);
                }}
                className={`px-5 py-4 border-b border-smallbox ${
                  selectedCategory === cat.value ? "bg-earth" : ""
                }`}
              >
                <Text className="text-darkgreen font-semibold text-center">
                  {cat.label}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      {/* SORT MODAL */}
      <Modal transparent visible={showSort} animationType="fade">
        <Pressable
          className="absolute inset-0 bg-black/40"
          onPress={() => setShowSort(false)}
        />
        <View className="flex-1 justify-center items-center px-6">
          <View className="bg-bigbox border border-smallbox rounded-2xl w-full max-w-sm">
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
