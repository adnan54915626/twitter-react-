import { initializeApp } from "firebase/app";
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import {
  getFirestore,
  doc,
  setDoc,
  getDoc,
  updateDoc,
  deleteDoc,
  arrayUnion,
  arrayRemove,
  collection,
  addDoc,
  serverTimestamp,
  increment,
} from "firebase/firestore";
import {
  getStorage,
  ref,
  uploadBytesResumable,
  getDownloadURL,
  deleteObject,
} from "firebase/storage";

// ✅ Firebase Configuration
const firebaseConfig = {
  apiKey: "AIzaSyARbgnTbxdwt31hIH1rHp6Z2wFLeoekCL4",
  authDomain: "tweet-de674.firebaseapp.com",
  projectId: "tweet-de674",
  storageBucket: "tweet-de674.appspot.com",
  messagingSenderId: "961097130892",
  appId: "1:961097130892:web:6047926cbe9ee2bd6c2ca9",
  measurementId: "G-DLRQ6BDCGY",
};

// ✅ Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const storage = getStorage(app);
const provider = new GoogleAuthProvider();

/**
 * ✅ Upload Image to Firebase Storage and Return URL
 */
const uploadImage = async (file, folder = "uploads") => {
  return new Promise((resolve, reject) => {
    console.log("📤 Uploading image...");

    const storageRef = ref(storage, `${folder}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      "state_changed",
      (snapshot) => {
        const progress =
          (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
        console.log(`Upload Progress: ${progress}%`);
      },
      (error) => {
        console.error("❌ Image Upload Error:", error);
        reject(error);
      },
      async () => {
        const downloadURL = await getDownloadURL(uploadTask.snapshot.ref);
        console.log("✅ Image uploaded successfully:", downloadURL);
        resolve(downloadURL);
      }
    );
  });
};

/**
 * ✅ Sign in with Google and store/update user details in Firestore.
 */
const signInWithGoogle = async () => {
  try {
    const result = await signInWithPopup(auth, provider);
    const user = result.user;

    const userRef = doc(db, "users", user.uid);
    const userSnap = await getDoc(userRef);

    if (!userSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        name: user.displayName,
        email: user.email,
        photoURL: user.photoURL || "https://via.placeholder.com/100",
        followers: [],
        following: [],
        followerCount: 0,
        followingCount: 0,
        createdAt: new Date(),
      });
    } else {
      if (!userSnap.data().photoURL) {
        await updateDoc(userRef, { photoURL: user.photoURL });
      }
    }

    console.log("✅ User signed in with Google:", user);
  } catch (error) {
    console.error("❌ Google Sign-In Error:", error.message);
  }
};

/**
 * ✅ Register user with Email & Password and store details in Firestore.
 */
const registerWithEmail = async (email, password, name, profileImage) => {
  try {
    const userCredential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );
    const user = userCredential.user;

    let photoURL = "";
    if (profileImage) {
      photoURL = await uploadImage(profileImage, "profile_pictures");
      await updateProfile(user, { photoURL });
    }

    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      name: name,
      email: user.email,
      photoURL: photoURL || "https://via.placeholder.com/100",
      followers: [],
      following: [],
      followerCount: 0,
      followingCount: 0,
      createdAt: new Date(),
    });

    console.log("✅ User registered with email:", user);
  } catch (error) {
    console.error("❌ Registration Error:", error.message);
  }
};

/**
 * ✅ Follow a user and persist follower count
 */
const followUser = async (currentUserId, targetUserId) => {
  try {
    const targetUserRef = doc(db, "users", targetUserId);
    const currentUserRef = doc(db, "users", currentUserId);

    await updateDoc(targetUserRef, {
      followers: arrayUnion(currentUserId),
      followerCount: increment(1), // ✅ Ensure Firestore increments count persistently
    });

    await updateDoc(currentUserRef, {
      following: arrayUnion(targetUserId),
      followingCount: increment(1),
    });

    console.log(`✅ ${currentUserId} followed ${targetUserId}`);
  } catch (error) {
    console.error("❌ Error following user:", error);
  }
};

/**
 * ✅ Unfollow a user and persist follower count
 */
const unfollowUser = async (currentUserId, targetUserId) => {
  try {
    const targetUserRef = doc(db, "users", targetUserId);
    const currentUserRef = doc(db, "users", currentUserId);

    await updateDoc(targetUserRef, {
      followers: arrayRemove(currentUserId),
      followerCount: increment(-1),
    });

    await updateDoc(currentUserRef, {
      following: arrayRemove(targetUserId),
      followingCount: increment(-1),
    });

    console.log(`✅ ${currentUserId} unfollowed ${targetUserId}`);
  } catch (error) {
    console.error("❌ Error unfollowing user:", error);
  }
};
/**
 * ✅ Add a comment to a tweet
 */
export const addComment = async (tweetId, userId, userName, commentText) => {
  try {
    const commentsRef = collection(db, `tweets/${tweetId}/comments`);
    await addDoc(commentsRef, {
      userId,
      userName,
      text: commentText,
      createdAt: serverTimestamp(),
    });

    console.log("✅ Comment added successfully!");
  } catch (error) {
    console.error("❌ Error adding comment:", error);
  }
};

/**
 * ✅ Logout User
 */
const logout = async () => {
  try {
    await signOut(auth);
    console.log("✅ User signed out successfully");
  } catch (error) {
    console.error("❌ Sign Out Error:", error.message);
  }
};

// * ✅ Log in user with Email & Password.
//  */
const loginWithEmail = async (email, password) => {
  try {
    const userCredential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );
    console.log("✅ User logged in successfully:", userCredential.user);
    return userCredential.user;
  } catch (error) {
    console.error("❌ Login Error:", error.message);
    throw error;
  }
};

/**
 * ✅ Retweet a tweet
 */
const retweet = async (tweetId, userId, userName) => {
  try {
    const tweetRef = doc(db, "tweets", tweetId);
    const tweetSnap = await getDoc(tweetRef);

    if (tweetSnap.exists()) {
      const tweetData = tweetSnap.data();

      await addDoc(collection(db, "tweets"), {
        text: tweetData.text,
        imageUrls: tweetData.imageUrls || [],
        userId,
        userName,
        retweetedFrom: tweetData.userName,
        createdAt: serverTimestamp(),
      });

      console.log(`✅ Tweet retweeted successfully by ${userName}`);
    }
  } catch (error) {
    console.error("❌ Error retweeting tweet:", error);
  }
};

/**
 * ✅ Delete a tweet along with its images
 */
const deleteTweet = async (tweetId, imageUrls = []) => {
  try {
    await deleteDoc(doc(db, "tweets", tweetId));

    if (imageUrls.length > 0) {
      imageUrls.forEach(async (url) => {
        const storageRef = ref(storage, url);
        try {
          await deleteObject(storageRef);
          console.log(`✅ Image deleted: ${url}`);
        } catch (error) {
          console.error(`❌ Error deleting image: ${url}`, error);
        }
      });
    }

    console.log(`✅ Tweet deleted successfully: ${tweetId}`);
  } catch (error) {
    console.error("❌ Error deleting tweet:", error);
  }
};

export {
  auth,
  db,
  storage,
  provider,
  uploadImage,
  signInWithGoogle,
  registerWithEmail,
  loginWithEmail,
  followUser,
  unfollowUser,
  retweet,
  deleteTweet,
  logout,
};
