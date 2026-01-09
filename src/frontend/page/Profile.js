import React from "react";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import ProfileHeader from "../page_assets/Profile/ProfileHeader";
import PointsBanner from "../page_assets/Profile/PointsBanner";
import ProfileStats from "../page_assets/Profile/ProfileStats";
import ProfileSettings from "../page_assets/Profile/ProfileSettings";
import { useProfile } from "../page_assets/Profile/Hooks";
import NavBar from "../page_assets/Common/NavBar";

const Profile = () => {
	const { profile, loading } = useProfile();

	if (loading || !profile) {
		return (
			<View style={styles.loadingContainer}>
				<ActivityIndicator size="large" color="#1f5c3b" />
			</View>
		);
	}

	return (
		<View style={styles.container}>
			<ProfileHeader profile={profile} />
			<PointsBanner profile={profile} />
			<ProfileStats profile={profile} />
			<ProfileSettings />
			<NavBar />
		</View>
	);
};

export default Profile;

const styles = StyleSheet.create({
	container: {
		flex: 1,
		padding: 20,
		paddingBottom: 100,
		backgroundColor: "#f3ede4",
	},
	loadingContainer: {
		flex: 1,
		justifyContent: "center",
		alignItems: "center",
		backgroundColor: "#f3ede4",
	},
});

