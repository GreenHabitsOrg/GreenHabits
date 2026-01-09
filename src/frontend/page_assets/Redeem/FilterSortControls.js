import { View, Text, Pressable, Dimensions, ScrollView } from "react-native";
import { useState } from "react";

const { height, width } = Dimensions.get('window');

export default function FilterSortControls({
  selectedCategory,
  setSelectedCategory,
  categoryOptions = [],
  sortOrder,
  setSortOrder,
  sortFavorites,
  setSortFavorites,
  loading = false,
}) {
  const [showCategories, setShowCategories] = useState(false);
  const [showSort, setShowSort] = useState(false);

  // Label-ul curent pentru buton
  const currentLabel =
    categoryOptions?.find((o) => o.value === selectedCategory)?.label ?? "All";

  // Funcție ajutătoare pentru a închide tot
  const closeAll = () => {
    setShowCategories(false);
    setShowSort(false);
  };

  return (
    // Z-Index mare pentru ca dropdown-urile să plutească peste restul listei
    <View className="px-6 mb-4 z-50 relative">
      
      {/* --- BACKDROP INVIZIBIL (Click Outside) --- */}
      {/* Apare doar dacă unul dintre meniuri este deschis. 
          Prinde click-urile din afara butoanelor pentru a închide meniurile. */}
      {(showSort || showCategories) && (
        <Pressable
          style={{
            position: 'absolute',
            top: -1000, 
            left: -1000,
            right: -1000,
            bottom: -1000,
            backgroundColor: 'transparent', 
            zIndex: 0, // Stratul cel mai de jos
          }}
          onPress={closeAll}
        />
      )}

      {/* --- RÂNDUL CU BUTOANE --- */}
      <View className="flex-row items-center justify-between gap-2 z-10">
        
        {/* 1. Category Button (TOGGLE) */}
        <Pressable
          onPress={() => {
             if(!loading) {
                 setShowCategories((prev) => !prev); // Toggle
                 setShowSort(false); // Închidem sort dacă e deschis
             }
          }}
          className={`flex-1 px-3 py-2 rounded-full items-center justify-center border border-darkgreen ${
            // Dacă e deschis meniul SAU se încarcă, schimbăm stilul
            showCategories || loading ? "bg-white" : "bg-darkgreen"
          }`}
        >
          <Text 
            className={`font-semibold text-xs ${showCategories ? "text-darkgreen" : "text-white"}`} 
            numberOfLines={1}
          >
            {currentLabel} {showCategories ? "▴" : "▾"}
          </Text>
        </Pressable>

        {/* 2. Sort Button (TOGGLE) */}
        <Pressable
          onPress={() => {
             setShowSort((prev) => !prev); // Toggle
             setShowCategories(false); // Închidem categoriile dacă sunt deschise
          }} 
          className={`px-4 py-2 rounded-full items-center justify-center border border-darkgreen ${
             showSort ? "bg-white" : "bg-darkgreen"
          }`}
        >
          <Text className={`font-semibold text-xs ${showSort ? "text-darkgreen" : "text-white"}`}>
            Sort {showSort ? "▴" : "▾"}
          </Text>
        </Pressable>

        {/* 3. Favorites Button */}
        <Pressable
          onPress={() => {
              setSortFavorites((f) => !f);
              closeAll(); // Închidem meniurile dacă apăsăm pe Favs
          }}
          className={`px-4 py-2 rounded-full border border-darkgreen items-center justify-center ${
            sortFavorites ? "bg-white" : "bg-darkgreen"
          }`}
        >
          <Text
            className={`font-semibold text-xs ${
              sortFavorites ? "text-darkgreen" : "text-white"
            }`}
          >
            {sortFavorites ? "★ Favs" : "☆ Favs"}
          </Text>
        </Pressable>
      </View>

      {/* --- CATEGORY DROPDOWN (Stânga) --- */}
      {showCategories && (
        <View 
            className="absolute left-6 top-12 w-64 bg-bigbox border border-darkgreen rounded-xl shadow-xl overflow-hidden z-20"
            style={{ maxHeight: 250 }} // Limităm înălțimea ca să nu fie prea lung
        >
            <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                {categoryOptions.length === 0 ? (
                    <View className="px-5 py-4">
                        <Text className="text-darkgreen font-semibold text-center">
                        No categories found
                        </Text>
                    </View>
                ) : (
                    categoryOptions.map((cat) => (
                        <Pressable
                        key={cat.value}
                        onPress={() => {
                            setSelectedCategory(cat.value);
                            setShowCategories(false);
                        }}
                        className={`px-5 py-3 border-b border-smallbox ${
                            selectedCategory === cat.value ? "bg-earth" : ""
                        }`}
                        >
                        <Text className={`font-semibold ${selectedCategory === cat.value ? "text-white" : "text-darkgreen"}`}>
                            {(cat.label ?? "").toString().trim() || cat.value || "Unknown"}
                        </Text>
                        </Pressable>
                    ))
                )}
            </ScrollView>
        </View>
      )}

      {/* --- SORT DROPDOWN (Dreapta) --- */}
      {showSort && (
        <View 
            className="absolute right-6 top-12 w-48 bg-bigbox border border-darkgreen rounded-xl shadow-xl overflow-hidden z-20"
        >
             {/* Opțiune: High to Low */}
            <Pressable
              onPress={() => {
                setSortOrder("desc");
                setShowSort(false);
              }}
              className={`px-4 py-3 border-b border-smallbox ${
                sortOrder === "desc" ? "bg-earth" : ""
              }`}
            >
              <Text className={`font-semibold text-center ${sortOrder === "desc" ? "text-white" : "text-darkgreen"}`}>
                Highest → Lowest
              </Text>
            </Pressable>

            {/* Opțiune: Low to High */}
            <Pressable
              onPress={() => {
                setSortOrder("asc");
                setShowSort(false);
              }}
              className={`px-4 py-3 ${
                sortOrder === "asc" ? "bg-earth" : ""
              }`}
            >
              <Text className={`font-semibold text-center ${sortOrder === "asc" ? "text-white" : "text-darkgreen"}`}>
                Lowest → Highest
              </Text>
            </Pressable>
        </View>
      )}

    </View>
  );
}