import {auth,db} from "../../firebase_config/firebase";
import { Platform } from "react-native";
import { createUserWithEmailAndPassword,
         signInWithEmailAndPassword,
         signOut,
         updateProfile,
         GoogleAuthProvider,
         signInWithCredential
} from "firebase/auth";
import {doc,setDoc,getDoc,serverTimestamp} from "firebase/firestore";
import { userService } from "../User/userService";
import { GOOGLE_WEB_CLIENT_ID } from "@env";

let googleSigninConfigured = false;

function assertB2CAccess(profile) {
    const role = profile?.role || 'user';
    if (role === 'business' || role === 'employee') {
        throw new Error("This account is managed for business use. Please use the web dashboard.");
    }
}

export async function registerUserWithEmail(email, password, displayName) {
    try {
        console.log("[authService] Registering user:", email, "with name:", displayName);
        
        // 1. Creează user în Firebase Auth
        const object = await createUserWithEmailAndPassword(auth, email, password);
        const user = object.user;
        
        console.log("[authService] User created with UID:", user.uid);
        
        // 2. Actualizează displayName în Firebase Auth
        const userName = displayName || email.split('@')[0];
        await updateProfile(user, {
            displayName: userName
        });
        
        console.log("[authService] DisplayName set to:", userName);
        
        // 3. Creează profil COMPLET în Firestore
        await userService.createUserProfile(user.uid, {
            email: user.email,
            displayName: userName,
            photoURL: null,
            role: 'user',
            businessId: null
        });
        
        console.log("[authService] Profile created successfully in Firestore");
        
        return user;
    } catch (error) {
        console.error("Error registering user: ", error);
        throw new Error(error.message || "Registration failed");
    }
}

export async function loginUserWithEmail(email, password) {
    try {
        console.log("[authService] Logging in:", email);
        const result = await signInWithEmailAndPassword(auth, email, password);
        
        // Verifică dacă există profil în Firestore
        const user = result.user;
        const profile = await userService.getUserProfile(user.uid);
        
        // Dacă nu există profil (user vechi), creează unul
        if (!profile) {
            console.log("[authService] No profile found, creating one");
            await userService.createUserProfile(user.uid, {
                email: user.email,
                displayName: user.displayName || email.split('@')[0],
                photoURL: user.photoURL,
                role: 'user',
                businessId: null
            });
        } else {
            assertB2CAccess(profile);
            // Sincronizează datele din Firebase Auth cu Firestore
            console.log("[authService] Syncing Auth data with Firestore");
            const needsUpdate = 
                profile.email !== user.email || 
                profile.displayName !== user.displayName || 
                profile.photoURL !== user.photoURL;
            
            if (needsUpdate) {
                await userService.updateUserProfile(user.uid, {
                    email: user.email,
                    displayName: user.displayName || profile.displayName,
                    photoURL: user.photoURL || profile.photoURL
                });
                console.log("[authService] Profile synced with Auth data");
            }
        }
        
        return result;
    } catch (error) {
        console.error("Error logging in user: ", error);
        throw new Error(error.message || "Login failed");
    }
}

export async function loginUserWithGoogle() {
    try {
        console.log("[authService] Google login");

        let user;

        if (Platform.OS === "web") {
            const { signInWithPopup } = await import("firebase/auth");
            const provider = new GoogleAuthProvider();
            const object = await signInWithPopup(auth, provider);
            user = object.user;
        } else {
            // Native (Android / iOS): use Google Sign-In SDK to get an ID token,
            // then exchange it for a Firebase credential via signInWithCredential.
            const {
                GoogleSignin,
                isSuccessResponse,
                isErrorWithCode,
                statusCodes,
            } = await import("@react-native-google-signin/google-signin");

            if (!googleSigninConfigured) {
                if (!GOOGLE_WEB_CLIENT_ID) {
                    throw new Error("Missing GOOGLE_WEB_CLIENT_ID in .env");
                }
                GoogleSignin.configure({ webClientId: GOOGLE_WEB_CLIENT_ID });
                googleSigninConfigured = true;
            }

            try {
                await GoogleSignin.hasPlayServices({ showPlayServicesUpdateDialog: true });
                const response = await GoogleSignin.signIn();

                if (!isSuccessResponse(response)) {
                    throw new Error("Google sign-in was cancelled");
                }

                const { idToken } = response.data;
                if (!idToken) {
                    throw new Error("Google sign-in did not return an ID token");
                }

                const credential = GoogleAuthProvider.credential(idToken);
                const object = await signInWithCredential(auth, credential);
                user = object.user;
            } catch (nativeError) {
                if (isErrorWithCode(nativeError)) {
                    if (nativeError.code === statusCodes.SIGN_IN_CANCELLED) {
                        throw new Error("Google sign-in was cancelled");
                    }
                    if (nativeError.code === statusCodes.PLAY_SERVICES_NOT_AVAILABLE) {
                        throw new Error("Google Play Services is not available on this device");
                    }
                }
                throw nativeError;
            }
        }

        // Verifică dacă există profil
        const profile = await userService.getUserProfile(user.uid);
        
        if (!profile) {
            console.log("[authService] Creating profile for Google user");
            await userService.createUserProfile(user.uid, {
                email: user.email,
                displayName: user.displayName || user.email.split('@')[0],
                photoURL: user.photoURL,
                role: 'user',
                businessId: null
            });
        } else {
            assertB2CAccess(profile);
            // Sincronizează datele din Google cu Firestore
            console.log("[authService] Syncing Google data with Firestore");
            const needsUpdate = 
                profile.email !== user.email || 
                profile.displayName !== user.displayName || 
                profile.photoURL !== user.photoURL;
            
            if (needsUpdate) {
                await userService.updateUserProfile(user.uid, {
                    email: user.email,
                    displayName: user.displayName || profile.displayName,
                    photoURL: user.photoURL || profile.photoURL
                });
                console.log("[authService] Profile synced with Google data");
            }
        }
        
        return user;
    } catch (error) {
        console.error("Error logging in with Google: ", error);
        throw new Error(error.message || "Google login failed");
    }
}