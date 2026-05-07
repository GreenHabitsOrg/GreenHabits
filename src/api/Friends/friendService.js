import {
  doc,
  getDoc,
  getDocs,
  deleteDoc,
  updateDoc,
  collection,
  query,
  where,
  runTransaction,
  serverTimestamp,
  onSnapshot
} from 'firebase/firestore';
import { db, auth } from '../../firebase_config/firebase';

function isB2CProfile(userData) {
  const role = userData?.role || 'user';
  return role === 'user';
}

async function _enrichFriendDocs(docs) {
  const promises = docs.map(async (friendDoc) => {
    const friendData = friendDoc.data();
    const friendId = friendData.friendId;

    const friendUserRef = doc(db, 'users', friendId);
    const friendUserSnap = await getDoc(friendUserRef);

    if (!friendUserSnap.exists()) return null;

    const friendUserData = friendUserSnap.data();
    if (!isB2CProfile(friendUserData)) return null;

    return {
      id: friendId,
      username: friendUserData.displayName,
      photoURL: friendUserData.photoURL || null,
      addedAt: friendData.addedAt,
      stats: {
        totalPoints: friendUserData.stats?.totalPoints || 0,
        completedHabits: friendUserData.stats?.completedHabits || 0,
        currentStreak: friendUserData.stats?.currentStreak || 0,
        carbonSaved: friendUserData.stats?.carbonSaved || 0,
        treesPlanted: friendUserData.stats?.treesPlanted || 0,
      }
    };
  });

  const friends = await Promise.all(promises);
  return friends.filter(f => f !== null);
}

export const friendsService = {

  // ═══════════════════════════════════════════════════════════
  // 1. GET FRIENDS LIST (EU - Funcție complexă cu multiple queries)
  // ═══════════════════════════════════════════════════════════
  async getFriendsList() {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      const friendsRef = collection(db, 'users', currentUser.uid, 'friends');
      const friendsSnapshot = await getDocs(friendsRef);

      if (friendsSnapshot.empty) {
        return [];
      }

      return await _enrichFriendDocs(friendsSnapshot.docs);

    } catch (error) {
      console.error('Error getting friends list:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════════════════════════
  // 1b. SUBSCRIBE TO FRIENDS LIST (real-time listener)
  // ═══════════════════════════════════════════════════════════
  subscribeToFriendsList(uid, onUpdate, onError) {
    const friendsRef = collection(db, 'users', uid, 'friends');
    return onSnapshot(
      friendsRef,
      (snapshot) => {
        _enrichFriendDocs(snapshot.docs).then(onUpdate).catch(onError);
      },
      onError
    );
  },

  // ═══════════════════════════════════════════════════════════
  // 2. SEARCH USER BY USERNAME
  // ═══════════════════════════════════════════════════════════
  async searchUserByUsername(username) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      // Caută în collection 'users' după displayName
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('displayName', '==', username));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        return null; // User nu există
      }

      // Presupunem că displayName e unic
      const userDoc = querySnapshot.docs[0];
      const userData = userDoc.data();

      if (!isB2CProfile(userData)) {
        return null;
      }

      return {
        id: userDoc.id,
        displayName: userData.displayName,
        photoURL: userData.photoURL || null,
        stats: {
          totalPoints: userData.stats?.totalPoints || 0,
          currentStreak: userData.stats?.currentStreak || 0
        }
      };

    } catch (error) {
      console.error('Error searching user:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════════════════════════
  // 3. REMOVE FRIEND
  // ═══════════════════════════════════════════════════════════
  async removeFriend(friendId) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      // Preia datele ambilor useri pentru a actualiza friendsCount
      const [currentUserDoc, friendUserDoc] = await Promise.all([
        getDoc(doc(db, 'users', currentUser.uid)),
        getDoc(doc(db, 'users', friendId))
      ]);

      if (!friendUserDoc.exists()) {
        throw new Error('Friend user not found');
      }

      const currentUserData = currentUserDoc.data();
      const friendUserData = friendUserDoc.data();

      // Folosim runTransaction pentru operații atomice
      await runTransaction(db, async (transaction) => {
        // Șterge prieten din lista ta
        const myFriendRef = doc(db, 'users', currentUser.uid, 'friends', friendId);
        transaction.delete(myFriendRef);

        // Șterge-te din lista lui de prieteni
        const theirFriendRef = doc(db, 'users', friendId, 'friends', currentUser.uid);
        transaction.delete(theirFriendRef);

        // Actualizează friendsCount pentru tine
        const currentUserRef = doc(db, 'users', currentUser.uid);
        transaction.update(currentUserRef, {
          'social.friendsCount': Math.max(0, (currentUserData.social?.friendsCount || 0) - 1)
        });

        // Actualizează friendsCount pentru prieten
        const friendUserRef = doc(db, 'users', friendId);
        transaction.update(friendUserRef, {
          'social.friendsCount': Math.max(0, (friendUserData.social?.friendsCount || 0) - 1)
        });
      });

      return { success: true, message: 'Friend removed successfully' };
    } catch (error) {
      console.error('Error removing friend:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════════════════════════
  // 4. GET FRIEND DETAILS (BONUS - Pentru profil de prieten)
  // ═══════════════════════════════════════════════════════════
  async getFriendDetails(friendId) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      // Verifică dacă sunt prieteni
      const friendRef = doc(db, 'users', currentUser.uid, 'friends', friendId);
      const friendSnap = await getDoc(friendRef);

      if (!friendSnap.exists()) {
        throw new Error('This user is not your friend');
      }

      // Preia datele complete
      const userRef = doc(db, 'users', friendId);
      const userSnap = await getDoc(userRef);

      if (!userSnap.exists()) {
        throw new Error('User not found');
      }

      const userData = userSnap.data();

      if (!isB2CProfile(userData)) {
        throw new Error('This profile is not available in mobile social features');
      }

      return {
        id: friendId,
        displayName: userData.displayName,
        photoURL: userData.photoURL || null,
        bio: userData.bio || null,
        stats: userData.stats,
        achievements: userData.achievements || [],
        addedAt: friendSnap.data().addedAt
      };

    } catch (error) {
      console.error('Error getting friend details:', error);
      throw error;
    }
  }
};