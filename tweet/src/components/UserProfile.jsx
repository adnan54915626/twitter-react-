import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { db, auth, followUser, unfollowUser } from "../firebase";
import {
  doc,
  getDoc,
  collection,
  getDocs,
  query,
  orderBy,
  onSnapshot,
} from "firebase/firestore";
import Sidebar from "../components/Sidebar";
import RightPanel from "../components/RightPanel";
import { formatDistanceToNow } from "date-fns";
import "../styles/UserProfile.css";

const UserProfile = ({ isMe = false }) => {
  const { userId: paramUserId } = useParams();
  const [userData, setUserData] = useState(null);
  const [userTweets, setUserTweets] = useState([]);
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);
  const currentUser = auth.currentUser;
  const userId = isMe ? currentUser?.uid : paramUserId;

  useEffect(() => {
    if (!userId) return;

    const userRef = doc(db, "users", userId);
    const unsubscribe = onSnapshot(userRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserData(data);
        setFollowersCount(data.followerCount || 0);
        setFollowingCount(data.followingCount || 0);
        if (!isMe) {
          setIsFollowing(data.followers?.includes(currentUser?.uid) || false);
        }
      }
    });

    return () => unsubscribe();
  }, [userId, currentUser, isMe]);

  useEffect(() => {
    if (!userId) return;

    const fetchTweets = async () => {
      const tweetsQuery = query(
        collection(db, "tweets"),
        orderBy("createdAt", "desc")
      );
      const tweetsSnap = await getDocs(tweetsQuery);
      const filteredTweets = tweetsSnap.docs
        .map((doc) => ({ id: doc.id, ...doc.data() }))
        .filter((tweet) => tweet.userId === userId);
      setUserTweets(filteredTweets);
    };

    fetchTweets();
  }, [userId]);

  const handleFollowToggle = async () => {
    if (!currentUser) return;

    try {
      if (isFollowing) {
        await unfollowUser(currentUser.uid, userId);
      } else {
        await followUser(currentUser.uid, userId);
      }
    } catch (error) {
      console.error("❌ Error updating follow status:", error);
    }
  };

  return (
    <div className="user-profile-layout">
      {/* Sidebar */}
      <aside className="sidebar-fixed">
        <Sidebar />
      </aside>

      {/* Profile Content */}
      <main className="profile-main-content">
        <div className="profile-wrapper">
          <div className="profile-container">
            {userData ? (
              <>
                <div className="profile-header">
                  <img
                    src={userData.photoURL || "https://via.placeholder.com/100"}
                    alt="User"
                    className="profile-photo"
                  />
                  <h2>{userData.name}</h2>
                  <p>@{userData.email}</p>
                  <p>
                    <strong>{followersCount}</strong> Followers ·{" "}
                    <strong>{followingCount}</strong> Following
                  </p>

                  {!isMe && currentUser?.uid !== userId && (
                    <button
                      onClick={handleFollowToggle}
                      className={isFollowing ? "unfollow-btn" : "follow-btn"}
                    >
                      {isFollowing ? "Unfollow" : "Follow"}
                    </button>
                  )}
                </div>

                <div className="user-tweets">
                  <h3>Posts</h3>
                  {userTweets.length > 0 ? (
                    userTweets.map((tweet) => (
                      <div key={tweet.id} className="tweet-card">
                        <div className="tweet-header">
                          <img
                            src={userData.photoURL || "https://via.placeholder.com/40"}
                            alt="User"
                            className="tweet-user-photo"
                          />
                          <div>
                            <p className="tweet-username">{userData.name}</p>
                            <p className="tweet-time">
                              {tweet.createdAt?.seconds
                                ? formatDistanceToNow(
                                    new Date(tweet.createdAt.seconds * 1000),
                                    { addSuffix: true }
                                  )
                                : "Just now"}
                            </p>
                          </div>
                        </div>
                        <p className="tweet-text">{tweet.text}</p>
                        {tweet.imageUrls && tweet.imageUrls.length > 0 && (
                          <div className="tweet-images">
                            {tweet.imageUrls.map((url, idx) => (
                              <img
                                key={idx}
                                src={url}
                                alt="Tweet"
                                className="tweet-image"
                              />
                            ))}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p>No tweets yet.</p>
                  )}
                </div>
              </>
            ) : (
              <p>Loading user profile...</p>
            )}
          </div>
        </div>
      </main>

      {/* Right Panel */}
      <aside className="right-panel">
        <div className="right-scroll">
          <RightPanel />
        </div>
      </aside>
    </div>
  );
};

export default UserProfile;
