// import { useEffect, useState } from "react";
// import { db, auth, followUser, unfollowUser } from "../firebase";
// import { doc, getDoc } from "firebase/firestore";
// import "../styles/UserHoverBox.css";

// const UserHoverBox = ({ userId, onClose }) => {
//   const [userData, setUserData] = useState(null);
//   const [isFollowing, setIsFollowing] = useState(false);
//   const currentUser = auth.currentUser;

//   useEffect(() => {
//     if (!userId) return;

//     const fetchUserData = async () => {
//       const userRef = doc(db, "users", userId);
//       const userSnap = await getDoc(userRef);

//       if (userSnap.exists()) {
//         setUserData(userSnap.data());
//         setIsFollowing(userSnap.data().followers?.includes(currentUser?.uid));
//       }
//     };

//     fetchUserData();
//   }, [userId, currentUser]);

//   const handleFollowToggle = async () => {
//     if (!currentUser || !userData) return;

//     if (isFollowing) {
//       await unfollowUser(currentUser.uid, userId);
//     } else {
//       await followUser(currentUser.uid, userId);
//     }

//     setIsFollowing(!isFollowing);
//     setUserData((prev) => ({
//       ...prev,
//       followers: isFollowing ? prev.followers - 1 : prev.followers + 1,
//     }));
//   };

//   if (!userData) return null;

//   return (
//     <div className="hover-box">
//       <div className="hover-box-header">
//         <img src={userData.photoURL || "https://via.placeholder.com/50"} alt="User" className="hover-user-photo" />
//         <div>
//           <h4>{userData.name}</h4>
//           <p>@{userData.email}</p>
//         </div>
//       </div>
//       <p>
//         <strong>{userData.followers?.length || 0}</strong> Followers · <strong>{userData.following?.length || 0}</strong> Following
//       </p>
//       {currentUser?.uid !== userId && (
//         <button onClick={handleFollowToggle} className={isFollowing ? "unfollow-btn" : "follow-btn"}>
//           {isFollowing ? "Unfollow" : "Follow"}
//         </button>
//       )}
//       <button className="close-btn" onClick={onClose}>✖</button>
//     </div>
//   );
// };

// export default UserHoverBox;
