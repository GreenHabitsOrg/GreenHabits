import {
  doc,
  getDoc,
  setDoc,
  deleteDoc,
  collection,
  getDocs,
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

export const friendRequestService = {
  
  // ═══════════════════════════════════════════════════════════
  // 1. SEND FRIEND REQUEST (EU - Funcție complexă cu tranzacție)
  // ═══════════════════════════════════════════════════════════
  async sendFriendRequest(recipientUsername) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      // 1. Caută utilizatorul după username (trebuie să existe în users collection)
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('displayName', '==', recipientUsername));
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        throw new Error('User not found');
        }

      const recipientDoc = querySnapshot.docs[0];
      const recipientId = recipientDoc.id;
      const recipientData = recipientDoc.data();

      if (!isB2CProfile(recipientData)) {
        throw new Error('Only B2C users can receive friend requests');
      }

      // Nu poți trimite request la tine însuți
      if (recipientId === currentUser.uid) {
        throw new Error('Cannot send friend request to yourself');
      }

      // 2. Verifică dacă sunt deja prieteni
      const friendDocRef = doc(db, 'users', currentUser.uid, 'friends', recipientId);
      const friendDocSnap = await getDoc(friendDocRef);
      if (friendDocSnap.exists()) {
        throw new Error('You are already friends with this user');
      }

      // 3. Verifică dacă există deja un request pending
      const sentRequestRef = doc(db, 'users', currentUser.uid, 'friendRequestsSent', recipientId);
      const sentRequestSnap = await getDoc(sentRequestRef);
      if (sentRequestSnap.exists()) {
        throw new Error('Friend request already sent');
      }

      // 4. Preia datele curente ale userului
      const currentUserDoc = await getDoc(doc(db, 'users', currentUser.uid));
      const currentUserData = currentUserDoc.data();

      if (!isB2CProfile(currentUserData)) {
        throw new Error('This account cannot use mobile social features');
      }

      // 5. Creează request în ambele locuri (ATOMIC cu runTransaction)
      await runTransaction(db, async (transaction) => {
        // Request trimis de mine
        const sentRef = doc(db, 'users', currentUser.uid, 'friendRequestsSent', recipientId);
        transaction.set(sentRef, {
            recipientId: recipientId,
          recipientUsername: recipientData.displayName,
          recipientPhotoURL: recipientData.photoURL || null,
          sentAt: serverTimestamp(),
          status: 'pending'
        });

        // Request primit de el
        const receivedRef = doc(db, 'users', recipientId, 'friendRequestsReceived', currentUser.uid);
        transaction.set(receivedRef, {
          senderId: currentUser.uid,
          senderUsername: currentUserData.displayName,
          senderPhotoURL: currentUserData.photoURL || null,
          sentAt: serverTimestamp(),
          status: 'pending'
                  });
      });

      return { success: true, message: 'Friend request sent successfully' };
    } catch (error) {
      console.error('Error sending friend request:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════════════════════════
  // 2. ACCEPT FRIEND REQUEST (EU - Funcție complexă cu tranzacție)
  // ═══════════════════════════════════════════════════════════
  async acceptFriendRequest(senderId) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      // 1. Preia datele din request
      const receivedRequestRef = doc(db, 'users', currentUser.uid, 'friendRequestsReceived', senderId);
      const receivedRequestSnap = await getDoc(receivedRequestRef);

      if (!receivedRequestSnap.exists()) {
        throw new Error('Friend request not found');
      }

      const requestData = receivedRequestSnap.data();

      // 2. Preia datele complete ale ambilor useri
      const [currentUserDoc, senderDoc] = await Promise.all([
        getDoc(doc(db, 'users', currentUser.uid)),
        getDoc(doc(db, 'users', senderId))
      ]);

      if (!senderDoc.exists()) {
        throw new Error('Sender user not found');
      }

      const currentUserData = currentUserDoc.data();
      const senderData = senderDoc.data();

      if (!isB2CProfile(currentUserData) || !isB2CProfile(senderData)) {
        throw new Error('Only B2C users can connect as friends');
      }

      // 3. Execută tranzacție atomică
      await runTransaction(db, async (transaction) => {
        // Adaugă senderId în friends la currentUser
        const myFriendRef = doc(db, 'users', currentUser.uid, 'friends', senderId);
        transaction.set(myFriendRef, {
          friendId: senderId,
          username: senderData.displayName,
          photoURL: senderData.photoURL || null,
          addedAt: serverTimestamp()
        });

        // Adaugă currentUserId în friends la sender
        const theirFriendRef = doc(db, 'users', senderId, 'friends', currentUser.uid);
        transaction.set(theirFriendRef, {
          friendId: currentUser.uid,
          username: currentUserData.displayName,
          photoURL: currentUserData.photoURL || null,
          addedAt: serverTimestamp()
        });

        // Șterge request-ul primit
        const receivedRef = doc(db, 'users', currentUser.uid, 'friendRequestsReceived', senderId);
        transaction.delete(receivedRef);

        // Șterge request-ul trimis de sender
        const sentRef = doc(db, 'users', senderId, 'friendRequestsSent', currentUser.uid);
        transaction.delete(sentRef);

         // Actualizează friendsCount pentru ambii
        const currentUserRef = doc(db, 'users', currentUser.uid);
        transaction.update(currentUserRef, {
          'social.friendsCount': (currentUserData.social?.friendsCount || 0) + 1
        });

        const senderRef = doc(db, 'users', senderId);
        transaction.update(senderRef, {
          'social.friendsCount': (senderData.social?.friendsCount || 0) + 1
        });
      });

      return { success: true, message: 'Friend request accepted' };
    } catch (error) {
      console.error('Error accepting friend request:', error);
      throw error;
    }
    },

  // ═══════════════════════════════════════════════════════════
  // 2b. SUBSCRIBE TO RECEIVED REQUESTS (real-time listener)
  // ═══════════════════════════════════════════════════════════
  subscribeToReceivedRequests(uid, onUpdate, onError) {
    const ref = collection(db, 'users', uid, 'friendRequestsReceived');
    return onSnapshot(
      ref,
      (snapshot) => onUpdate(snapshot.docs.map(d => ({ id: d.id, ...d.data() }))),
      onError
    );
  },

  // ═══════════════════════════════════════════════════════════
  // 3. GET SENT REQUESTS (TU - Funcție simplă de citire)
  // ═══════════════════════════════════════════════════════════
  async getSentRequests() {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      const snapshot = await getDocs(collection(db, 'users', currentUser.uid, 'friendRequestsSent'));
      const lista = snapshot.docs.map(doc =>({id:doc.id,...doc.data()}));

      console.log(lista);
      // TODO: Preia toate documentele din subcollection 'friendRequests/sent'
      // Hint: Folosește collection() și getDocs()
      // Path: 'users/{currentUser.uid}/friendRequests/sent'
      
      // TODO: Mapează documentele pentru a extrage datele
      // Returnează un array cu: recipientId, recipientUsername, recipientPhotoURL, sentAt

      // ȘABLONUL TĂU AICI:
      // const sentRequestsRef = collection(db, 'users', currentUser.uid, 'friendRequests', 'sent');
      // const snapshot = await getDocs(sentRequestsRef);
      // ... procesează și returnează datele

      return lista; // Înlocuiește cu codul tău
    } catch (error) {
      console.error('Error getting sent friend requests:', error);
      throw error;
    }
},

   // ═══════════════════════════════════════════════════════════
  // 4. GET RECEIVED REQUESTS (TU - Funcție simplă de citire)
  // ═══════════════════════════════════════════════════════════
  async getReceivedRequests() {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

     const snapshot = await getDocs(collection(db, 'users', currentUser.uid, 'friendRequestsReceived'));
     const lista = snapshot.docs.map(doc =>({id:doc.id,...doc.data()}));

      // TODO: Preia toate documentele din subcollection 'friendRequests/received'
      // Path: 'users/{currentUser.uid}/friendRequests/received'
      
      // TODO: Mapează documentele
      // Returnează un array cu: senderId, senderUsername, senderPhotoURL, sentAt

      // ȘABLONUL TĂU AICI:

      return lista; // Înlocuiește cu codul tău
    } catch (error) {
      console.error('Error getting received requests:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════════════════════════
  // 5. CANCEL SENT REQUEST (TU - Funcție simplă de ștergere)
  // ═══════════════════════════════════════════════════════════
  async cancelSentRequest(recipientId) {
    try { 
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      const sentRef = doc(db,'users',currentUser.uid,'friendRequestsSent',recipientId);
      await deleteDoc(sentRef);  

      const receivedRef = doc(db,'users',recipientId,'friendRequestsReceived',currentUser.uid);
      await deleteDoc(receivedRef);

      // TODO: Șterge documentul din 'friendRequests/sent/{recipientId}'
      // Hint: Folosește deleteDoc() și doc()
      
      // TODO: Șterge și documentul corespunzător din 'friendRequests/received' al recipientului
      // Path pentru recipient: 'users/{recipientId}/friendRequests/received/{currentUser.uid}'

      // ȘABLONUL TĂU AICI:
      // const sentRef = doc(db, 'users', currentUser.uid, 'friendRequests', 'sent', recipientId);
      // await deleteDoc(sentRef);
      // ... șterge și din received al recipientului

      return { success: true, message: 'Friend request cancelled' };
    } catch (error) {
      console.error('Error cancelling sent request:', error);
      throw error;
    }
  },

  // ═══════════════════════════════════════════════════════════
  // 6. DECLINE FRIEND REQUEST (TU - Funcție simplă de ștergere)
  // ═══════════════════════════════════════════════════════════
  async declineFriendRequest(senderId) {
    try {
      const currentUser = auth.currentUser;
      if (!currentUser) throw new Error('User not authenticated');

      const receivedRef = doc(db,'users',currentUser.uid,'friendRequestsReceived',senderId);
      await deleteDoc(receivedRef);

      const sentRef = doc(db,'users',senderId,'friendRequestsSent',currentUser.uid);
      await deleteDoc(sentRef);
 
      // TODO: Șterge request-ul primit din 'friendRequests/received/{senderId}'
      // TODO: Șterge și request-ul trimis de sender din 'friendRequests/sent'
      // Path pentru sender: 'users/{senderId}/friendRequests/sent/{currentUser.uid}'

      // ȘABLONUL TĂU AICI:

      return { success: true, message: 'Friend request declined' };
    } catch (error) {
      console.error('Error declining friend request:', error);
      throw error;
    }
  }
};

