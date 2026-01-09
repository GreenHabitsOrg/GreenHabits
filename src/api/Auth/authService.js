import {auth,db} from "../../firebase_config/firebase";
import { createUserWithEmailAndPassword,
         signInWithEmailAndPassword,
         GoogleAuthProvider,
         signInWithPopup,
         signOut
} from "firebase/auth";
import {doc,setDoc,getDoc,serverTimestamp} from "firebase/firestore";

export async function registerUserWithEmail(email, password, additionalData) {
    try {
        const object = await createUserWithEmailAndPassword(auth, email, password);
        const user = object.user;
        await setDoc(doc(db, "users", user.uid), {
            uid: user.uid,
            email: user.email,
            displayName: "",
            joinedAt: serverTimestamp(),
            points: 0,
            completedHabits: [],
            streaks: 0
        });
        return user;
    } catch (error) {
        console.error("Error registering user: ", error);
        throw new Error(error.message || "Registration failed");
    }
}

export async function loginUserWithEmail(email, password) {
    try {
        const result = await signInWithEmailAndPassword(auth, email, password);
        return result;
    } catch (error) {
        console.error("Error logging in user: ", error);
        throw new Error(error.message || "Login failed");
    }
}

const provider = new GoogleAuthProvider();

export async function loginUserWithGoogle() {
    try {
        const object = await signInWithPopup(auth, provider);
        const user = object.user;

        const userSnapShot = await getDoc(doc(db, "users", user.uid));
        if (!userSnapShot.exists()) {
            await setDoc(doc(db, "users", user.uid), {
                uid: user.uid,
                email: user.email,
                displayName: user.displayName,
                joinedAt: serverTimestamp(),
                points: 0,
                completedHabits: [],
                streaks: 0
            });
        }
        return user;
    } catch (error) {
        console.error("Error logging in with Google: ", error);
        throw new Error(error.message || "Google login failed");
    }
}