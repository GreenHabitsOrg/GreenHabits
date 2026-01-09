import React, { useMemo, useState, useEffect } from "react";
import { 
  View, 
  Text, 
  ActivityIndicator, 
  Animated, 
  StyleSheet, 
  StatusBar, 
  Dimensions 
} from "react-native";
import NavBar from "../page_assets/Common/NavBar";
import { SafeAreaView } from "react-native-safe-area-context";

import {
  getRewardsFromFirestore,
  getCategoryLabelsFromFirestore,
} from "../page_assets/Redeem/RewardsData";
import RewardCard from "../page_assets/Redeem/RedeemCard";
import PopupRedeem from "../page_assets/Redeem/PopupRedeem";
import DetailsModal from "../page_assets/Redeem/DetailsModal";
import FilterSortControls from "../page_assets/Redeem/FilterSortControls";

// ✅ IMPORT CORECT (Fără acolade, pentru că este export default)
import useRedeemState from "../page_assets/Redeem/Hooks"; 

const { width } = Dimensions.get('window');

export default function Redeem({ navigation }) {
  const scrollY = new Animated.Value(0);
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
    loading: loadingPoints,
  } = useRedeemState();

  const [rewards, setRewards] = useState([]);
  const [categoryLabels, setCategoryLabels] = useState({});
  const [loading, setLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      const [fetchedRewards, fetchedCategories] = await Promise.all([
        getRewardsFromFirestore(),
        getCategoryLabelsFromFirestore(),
      ]);
      setRewards(fetchedRewards);
      setCategoryLabels(fetchedCategories);
      setLoading(false);
    };
    fetchData();
  }, []);

  // Normalizare categorii
  const categoriesUsed = React.useMemo(
    () =>
      new Set(
        rewards
          .map((r) => (r?.category ?? "").toString().trim())
          .filter(Boolean)
      ),
    [rewards]
  );

  const normalize = (s = "") =>
    s.toString().trim().replace(/[^a-z0-9]/gi, "").toLowerCase();

  const categoryOptions = useMemo(() => {
    const labelMap = Object.fromEntries(
      Object.entries(categoryLabels).map(([k, label]) => [normalize(k), label])
    );

    const entries = Array.from(categoriesUsed)
      .map((v) => {
        const key = normalize(v);
        const label = labelMap[key] ?? labelMap[v] ?? v;
        return { value: v, label };
      })
      .sort((a, b) => a.label.localeCompare(b.label));

    return [{ value: "all", label: "All Categories" }, ...entries];
  }, [categoryLabels, categoriesUsed]);

  // ══════════════════════════════════════════════════════
  // ⭐ LOGICĂ FILTRARE + SORTARE INTELIGENTĂ (Affordable First)
  // ══════════════════════════════════════════════════════
  const filteredRewards = useMemo(() => {
    const sel = (selectedCategory ?? "all").toString().trim();

    // 1. Filtrare după Categorie
    let list =
      sel === "all"
        ? rewards
        : rewards.filter(
            (r) => (r?.category ?? "").toString().trim() === sel
          );

    // 2. Filtrare după Favorite
    if (sortFavorites) {
      list = list.filter((r) => favorites.includes(r.name));
    }

    // 3. Sortare: Permise primele, apoi după puncte
    return [...list].sort((a, b) => {
      // Extragem punctele (fallback la 0)
      const pointsA = Number(a.points) || 0;
      const pointsB = Number(b.points) || 0;

      // Verificăm dacă userul își permite recompensa
      const canAffordA = userPoints >= pointsA;
      const canAffordB = userPoints >= pointsB;

      // PRIORITATE 1: Cele pe care ți le permiți apar PRIMELE
      if (canAffordA && !canAffordB) return -1; // A urcă
      if (!canAffordA && canAffordB) return 1;  // B urcă

      // PRIORITATE 2: Dacă statusul e la fel, sortăm după preț (asc/desc)
      if (sortOrder === "asc") {
        return pointsA - pointsB;
      } else {
        return pointsB - pointsA;
      }
    });
  }, [selectedCategory, sortFavorites, favorites, sortOrder, rewards, userPoints]);

  // --- LOADING SCREEN ---
  if (loading) {
    return (
      <View style={styles.container}>
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#255938" />
        </View>
      </View>
    );
  }

  // --- MAIN RENDER ---
  return (
    <View style={styles.container}>
      {/* StatusBar Dark pentru fundal deschis */}
      <StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />

      {/* 1. FUNDAL MODERN (Blobs) */}
      <View style={styles.backgroundBlobTop} />
      <View style={styles.backgroundBlobBottom} />
      
      <SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
        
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

        {/* 2. HEADER */}
        <View style={styles.headerContainer}>
          <View>
             <Text style={styles.headerTitle}>Redeem your</Text>
             <Text style={styles.headerTitleAccent}>Prize</Text>
          </View>
          
          {/* Badge Puncte */}
          <View style={styles.pointsBadge}>
            <Text style={styles.pointsValue}>{userPoints}</Text>
            <Text style={styles.pointsLabel}>PTS</Text>
          </View>
        </View>

        <Text style={styles.subHeader}>
            Choose your reward from the options below
        </Text>

        {/* 3. CONTROALE FILTRARE */}
        <View style={{ zIndex: 10, paddingHorizontal: 20, marginBottom: 10 }}>
            <FilterSortControls
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            categoryOptions={categoryOptions}
            sortOrder={sortOrder}
            setSortOrder={setSortOrder}
            loading={loading}
            sortFavorites={sortFavorites}
            setSortFavorites={setSortFavorites}
            />
        </View>

        {/* 4. LISTA RECOMPENSE */}
        {sortFavorites && filteredRewards.length === 0 ? (
          <View style={styles.emptyStateContainer}>
            <Text style={styles.emptyStateText}>No favorites yet! ⭐</Text>
            <Text style={styles.emptyStateSubText}>
              Tap the star icon on any reward to add it here.
            </Text>
          </View>
        ) : (
          <Animated.FlatList
            data={filteredRewards}
            keyExtractor={(item, index) => item.id ?? item.name ?? String(index)}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, paddingTop: 10 }}
            renderItem={({ item }) => (
                <View style={{ marginBottom: 16 }}>
                    <RewardCard
                        reward={item}
                        userPoints={userPoints}
                        favorites={favorites}
                        toggleFav={toggleFav}
                        claimReward={claimReward}
                        setShowDetails={setShowDetails}
                    />
                </View>
            )}
            onScroll={Animated.event(
              [{ nativeEvent: { contentOffset: { y: scrollY } } }],
              { useNativeDriver: true }
            )}
            scrollEventThrottle={16}
          />
        )}
        
        <NavBar scrollY={scrollY} />
      </SafeAreaView>
    </View>
  );
}

// --- STILURI ---
const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5EFE6', // Fundal
    position: 'relative',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  /* Fundal Decorativ */
  backgroundBlobTop: {
    position: 'absolute',
    top: -80,
    left: -80,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: '#C5D9D0', // SmallBox
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },
  backgroundBlobBottom: {
    position: 'absolute',
    bottom: -100,
    right: -50,
    width: 350,
    height: 350,
    borderRadius: 175,
    backgroundColor: '#E9DCC3', // Beige
    opacity: 0.6,
    transform: [{ scale: 1.2 }],
  },

  /* Header Styles */
  headerContainer: {
    paddingHorizontal: 24,
    paddingTop: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '300',
    color: '#255938', // DarkGreen
  },
  headerTitleAccent: {
    fontSize: 40,
    fontWeight: '800',
    color: '#255938', // DarkGreen
    marginTop: -5,
    textShadowColor: 'rgba(37, 89, 56, 0.1)',
    textShadowOffset: { width: 0, height: 4 },
    textShadowRadius: 10,
  },
  subHeader: {
      color: '#B39283',
      paddingHorizontal: 24,
      marginBottom: 20,
      marginTop: 5,
      fontSize: 14,
      fontWeight: '600',
  },

  /* Points Badge */
  pointsBadge: {
    backgroundColor: '#255938',
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: "#255938",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 5,
    elevation: 5,
  },
  pointsValue: {
      color: '#F5EFE6',
      fontWeight: 'bold',
      fontSize: 20,
  },
  pointsLabel: {
      color: '#C5D9D0',
      fontSize: 10,
      fontWeight: '600',
      textTransform: 'uppercase',
  },

  /* Empty State */
  emptyStateContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 30,
  },
  emptyStateText: {
    color: '#255938',
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  emptyStateSubText: {
    color: '#B39283',
    textAlign: 'center',
    lineHeight: 22,
  },
});