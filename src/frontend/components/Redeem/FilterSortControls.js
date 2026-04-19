import { View, Text, Pressable, ScrollView } from "react-native";
import { useState } from "react";
import styles from "./Styles/FilterSortControlsStyles";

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
    <View style={styles.container}>
      
      {/* --- BACKDROP INVIZIBIL (Click Outside) --- */}
      {/* Apare doar dacă unul dintre meniuri este deschis. 
          Prinde click-urile din afara butoanelor pentru a închide meniurile. */}
      {(showSort || showCategories) && (
        <Pressable
          style={styles.backdropPressable}
          onPress={closeAll}
        />
      )}

      {/* --- RÂNDUL CU BUTOANE --- */}
      <View style={styles.controlsRow}>
        
        {/* 1. Category Button (TOGGLE) */}
        <Pressable
          onPress={() => {
             if(!loading) {
                 setShowCategories((prev) => !prev); // Toggle
                 setShowSort(false); // Închidem sort dacă e deschis
             }
          }}
          style={[
            styles.controlButtonBase,
            styles.categoryButton,
            showCategories || loading ? styles.controlButtonLight : styles.controlButtonDark,
          ]}
        >
          <Text 
            style={[
              styles.controlButtonText,
              showCategories ? styles.controlButtonTextDark : styles.controlButtonTextLight,
            ]}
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
          style={[
            styles.controlButtonBase,
            styles.smallControlButton,
            showSort ? styles.controlButtonLight : styles.controlButtonDark,
          ]}
        >
          <Text
            style={[
              styles.controlButtonText,
              showSort ? styles.controlButtonTextDark : styles.controlButtonTextLight,
            ]}
          >
            Sort {showSort ? "▴" : "▾"}
          </Text>
        </Pressable>

        {/* 3. Favorites Button */}
        <Pressable
          onPress={() => {
              setSortFavorites((f) => !f);
              closeAll(); // Închidem meniurile dacă apăsăm pe Favs
          }}
          style={[
            styles.controlButtonBase,
            styles.smallControlButton,
            sortFavorites ? styles.controlButtonLight : styles.controlButtonDark,
          ]}
        >
          <Text
            style={[
              styles.controlButtonText,
              sortFavorites ? styles.controlButtonTextDark : styles.controlButtonTextLight,
            ]}
          >
            {sortFavorites ? "★ Favs" : "☆ Favs"}
          </Text>
        </Pressable>
      </View>

      {/* --- CATEGORY DROPDOWN (Stânga) --- */}
      {showCategories && (
        <View
          style={[styles.categoriesDropdown, styles.categoriesDropdownMaxHeight]}
        >
            <ScrollView nestedScrollEnabled showsVerticalScrollIndicator={true}>
                {categoryOptions.length === 0 ? (
                    <View style={styles.emptyStateContainer}>
                        <Text style={styles.emptyStateText}>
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
                        style={[
                          styles.categoryOption,
                          selectedCategory === cat.value && styles.optionSelected,
                        ]}
                        >
                        <Text
                          style={[
                            styles.optionText,
                            selectedCategory === cat.value && styles.optionTextSelected,
                          ]}
                        >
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
        <View style={styles.sortDropdown}>
             {/* Opțiune: High to Low */}
            <Pressable
              onPress={() => {
                setSortOrder("desc");
                setShowSort(false);
              }}
              style={[
                styles.sortOption,
                styles.sortOptionTop,
                sortOrder === "desc" && styles.optionSelected,
              ]}
            >
              <Text style={[styles.sortOptionText, sortOrder === "desc" && styles.optionTextSelected]}>
                Highest → Lowest
              </Text>
            </Pressable>

            {/* Opțiune: Low to High */}
            <Pressable
              onPress={() => {
                setSortOrder("asc");
                setShowSort(false);
              }}
              style={[
                styles.sortOption,
                sortOrder === "asc" && styles.optionSelected,
              ]}
            >
              <Text style={[styles.sortOptionText, sortOrder === "asc" && styles.optionTextSelected]}>
                Lowest → Highest
              </Text>
            </Pressable>
        </View>
      )}

    </View>
  );
}
