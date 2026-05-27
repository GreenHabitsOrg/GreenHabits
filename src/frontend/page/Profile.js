import { View, ActivityIndicator, ScrollView, Text, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProfileHeader from "../components/Profile/ProfileHeader";
import PointsBanner from "../components/Profile/PointsBanner";
import ProfileStats from "../components/Profile/ProfileStats";
import ProfileSettings from "../components/Profile/ProfileSettings";
import { useProfile } from "../components/Profile/Hooks";
import { useStatsContext } from "../../context/StatsContext";
import styles from "../components/Profile/Styles/ProfilePageStyles";

const Profile = () => {
	const { profile, loading, error, refreshProfile } = useProfile();
	const { stats: liveStats } = useStatsContext();
	const profileWithLiveStats = profile
		? { ...profile, stats: liveStats || profile.stats }
		: profile;

	console.log("[Profile] State:", { hasProfile: !!profile, loading, hasError: !!error });

	if (loading) {
		console.log("[Profile] Still loading...");
		return (
			<View style={styles.loadingContainer}>
				<ActivityIndicator size="large" color="#1f5c3b" />
			</View>
		);
	}

	if (error) {
		console.error("[Profile] Error:", error);
	}

	if (!profileWithLiveStats) {
		console.warn("[Profile] No profile data!");
		return (
			<View style={styles.loadingContainer}>
				<ActivityIndicator size="large" color="#1f5c3b" />
			</View>
		);
	}

	console.log("[Profile] Rendering with profile:", {
		displayName: profileWithLiveStats.displayName,
		email: profileWithLiveStats.email,
		statsLevel: profileWithLiveStats.stats?.level,
		statsPoints: profileWithLiveStats.stats?.totalPoints
	});

	return (
		<View style={styles.container}>
			<StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />
			
			{/* Decorative Blobs */}
			<View style={styles.backgroundBlobTop} />
			<View style={styles.backgroundBlobBottom} />
			
			<SafeAreaView style={styles.safeArea} edges={["top", "bottom"]}>
				<ScrollView 
					showsVerticalScrollIndicator={false}
					contentContainerStyle={styles.scrollContent}
				>
					{/* Header Section */}
					<View style={styles.headerContainer}>
						<View>
							<Text style={styles.headerTitle}>Your</Text>
							<Text style={styles.headerTitleAccent}>Profile</Text>
						</View>
						
						{/* Points Badge */}
						<View style={styles.pointsBadge}>
							<Text style={styles.pointsValue}>{profileWithLiveStats.stats?.availablePoints || 0}</Text>
							<Text style={styles.pointsLabel}>PTS</Text>
						</View>
					</View>
					
					<Text style={styles.subHeader}>
						Manage your account and view your progress
					</Text>

					{/* User Info & Points Combined */}
					<View style={styles.transparentCard}>
						<ProfileHeader profile={profileWithLiveStats} />
						<PointsBanner profile={profileWithLiveStats} />
					</View>
					
					{/* Stats Section */}
					<View style={styles.transparentCard}>
						<ProfileStats profile={profileWithLiveStats} />
					</View>
					
					{/* Settings Section */}
					<View style={styles.transparentCard}>
						<ProfileSettings profile={profileWithLiveStats} onProfileUpdated={refreshProfile} />
					</View>
				</ScrollView>
			</SafeAreaView>
		</View>
	);
};

export default Profile;

