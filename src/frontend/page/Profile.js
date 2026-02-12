import { View, StyleSheet, ActivityIndicator, ScrollView, Text, StatusBar } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import ProfileHeader from "../page_assets/Profile/ProfileHeader";
import PointsBanner from "../page_assets/Profile/PointsBanner";
import ProfileStats from "../page_assets/Profile/ProfileStats";
import ProfileSettings from "../page_assets/Profile/ProfileSettings";
import { useProfile } from "../page_assets/Profile/Hooks";
import NavBar from "../page_assets/Common/NavBar";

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
				<NavBar />
			</SafeAreaView>
		</View>
	);
};

export default Profile;

const styles = StyleSheet.create({
	container: {
		flex: 1,
		backgroundColor: "#F5EFE6",
		position: "relative",
	},
	backgroundBlobTop: {
		position: "absolute",
		top: -80,
		left: -80,
		width: 350,
		height: 350,
		borderRadius: 175,
		backgroundColor: "#C5D9D0",
		opacity: 0.6,
		transform: [{ scale: 1.2 }],
	},
	backgroundBlobBottom: {
		position: "absolute",
		bottom: -100,
		right: -50,
		width: 350,
		height: 350,
		borderRadius: 175,
		backgroundColor: "#E9DCC3",
		opacity: 0.6,
		transform: [{ scale: 1.2 }],
	},
	headerContainer: {
		paddingHorizontal: 24,
		paddingTop: 10,
		flexDirection: "row",
		justifyContent: "space-between",
		alignItems: "flex-start",
	},
	headerTitle: {
		fontSize: 32,
		fontWeight: "300",
		color: "#255938",
	},
	headerTitleAccent: {
		fontSize: 40,
		fontWeight: "800",
		color: "#255938",
		marginTop: -5,
		textShadowColor: "rgba(37, 89, 56, 0.1)",
		textShadowOffset: { width: 0, height: 4 },
		textShadowRadius: 10,
	},
	subHeader: {
		color: "#B39283",
		paddingHorizontal: 24,
		marginBottom: 20,
		marginTop: 5,
		fontSize: 14,
		fontWeight: "600",
	},
	pointsBadge: {
		backgroundColor: "#255938",
		paddingVertical: 10,
		paddingHorizontal: 16,
		borderRadius: 20,
		alignItems: "center",
		justifyContent: "center",
		shadowColor: "#255938",
		shadowOffset: { width: 0, height: 4 },
		shadowOpacity: 0.3,
		shadowRadius: 5,
		elevation: 5,
	},
	pointsValue: {
		color: "#F5EFE6",
		fontWeight: "bold",
		fontSize: 20,
	},
	pointsLabel: {
		color: "#C5D9D0",
		fontSize: 10,
		fontWeight: "600",
		textTransform: "uppercase",
	},
	scrollContent: {
		paddingHorizontal: 20,
		paddingTop: 20,
		paddingBottom: 100,
	},
	card: {
		backgroundColor: "#f0e6d8",
		borderRadius: 20,
		padding: 20,
		marginBottom: 20,
		shadowColor: "#000",
		shadowOffset: { width: 0, height: 2 },
		shadowOpacity: 0.08,
		shadowRadius: 8,
		elevation: 3,
	},
	transparentCard: {
		backgroundColor: "transparent",
		paddingBottom: 24,
		paddingHorizontal: 20,
	},
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#F5EFE6",
 	},
});

