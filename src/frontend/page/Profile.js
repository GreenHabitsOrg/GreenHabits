import { View, ActivityIndicator, ScrollView, Text, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProfileHeader from "../page_assets/Profile/ProfileHeader";
import PointsBanner from "../page_assets/Profile/PointsBanner";
import ProfileStats from "../page_assets/Profile/ProfileStats";
import ProfileSettings from "../page_assets/Profile/ProfileSettings";
import { useProfile } from "../page_assets/Profile/Hooks";
import styles from "../page_assets/Profile/ProfileStyles";

const Profile = () => {
	const { profile, loading, error, refreshProfile } = useProfile();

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

	if (!profile) {
		console.warn("[Profile] No profile data!");
		return (
			<View style={styles.loadingContainer}>
				<ActivityIndicator size="large" color="#1f5c3b" />
			</View>
		);
	}

	console.log("[Profile] Rendering with profile:", {
		displayName: profile.displayName,
		email: profile.email,
		statsLevel: profile.stats?.level,
		statsPoints: profile.stats?.totalPoints
	});

	return (
		<View style={styles.container}>
			<StatusBar barStyle="dark-content" backgroundColor="#F5EFE6" />
			
			{/* Decorative Blobs */}
			<View style={styles.backgroundBlobTop} />
			<View style={styles.backgroundBlobBottom} />
			
			<SafeAreaView style={{ flex: 1 }} edges={["top", "bottom"]}>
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
							<Text style={styles.pointsValue}>{profile.stats?.availablePoints || 0}</Text>
							<Text style={styles.pointsLabel}>PTS</Text>
						</View>
					</View>
					
					<Text style={styles.subHeader}>
						Manage your account and view your progress
					</Text>

					{/* User Info & Points Combined */}
					<View style={styles.transparentCard}>
						<ProfileHeader profile={profile} />
						<PointsBanner profile={profile} />
					</View>
					
					{/* Stats Section */}
					<View style={styles.transparentCard}>
						<ProfileStats profile={profile} />
					</View>
					
					{/* Settings Section */}
					<View style={styles.transparentCard}>
						<ProfileSettings profile={profile} onProfileUpdated={refreshProfile} />
					</View>
				</ScrollView>
			</SafeAreaView>
		</View>
	);
};

export default Profile;

