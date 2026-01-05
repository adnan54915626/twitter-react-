import { useState } from "react";
import { db, auth } from "../firebase";
import { doc, updateDoc, arrayUnion, arrayRemove, collection, addDoc, serverTimestamp } from "firebase/firestore";
import "../styles/TweetItem.css";

// ✅ Import Material UI Icons
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import RepeatIcon from "@mui/icons-material/Repeat";

const TweetItem = ({ tweet }) => {
  const [comment, setComment] = useState("");
  const user = auth.currentUser;

  // ✅ Handle Like/Unlike Tweet
  const handleLike = async () => {
    if (!user) return;
    const tweetRef = doc(db, "tweets", tweet.id);

    try {
      if (tweet.likes?.includes(user.uid)) {
        await updateDoc(tweetRef, { likes: arrayRemove(user.uid) }); // Unlike
      } else {
        await updateDoc(tweetRef, { likes: arrayUnion(user.uid) }); // Like
      }
    } catch (error) {
      console.error("❌ Error liking tweet:", error);
    }
  };

  // ✅ Handle Comment Submission
  const handleComment = async () => {
    if (!user || comment.trim() === "") return;
    const tweetRef = doc(db, "tweets", tweet.id);

    try {
      await updateDoc(tweetRef, {
        comments: arrayUnion({
          userId: user.uid,
          userName: user.displayName || "Anonymous",
          text: comment,
          createdAt: new Date().toISOString(),
        }),
      });
      setComment(""); // Reset input after commenting
    } catch (error) {
      console.error("❌ Error adding comment:", error);
    }
  };

  // ✅ Submit Comment on Enter Key Press
  const handleCommentKeyPress = (e) => {
    if (e.key === "Enter") {
      handleComment();
    }
  };

  // ✅ Handle Retweeting a Post
  const handleRetweet = async () => {
    if (!user) return;

    try {
      await addDoc(collection(db, "tweets"), {
        text: tweet.text,
        imageUrl: tweet.imageUrl || "",
        createdAt: serverTimestamp(),
        userId: user.uid,
        userName: user.displayName,
        userPhoto: user.photoURL,
        retweetedFrom: tweet.userName, // ✅ Add retweet attribution
      });
    } catch (error) {
      console.error("❌ Error retweeting:", error);
    }
  };

  return (
    <div className="tweet-item">
      <div className="tweet-header">
        <img src={tweet.userPhoto || "https://via.placeholder.com/40"} alt="User" className="tweet-user-photo" />
        <p className="tweet-username">{tweet.userName}</p>
      </div>
      <p className="tweet-text">{tweet.text}</p>
      {tweet.imageUrl && <img src={tweet.imageUrl} alt="Tweet" className="tweet-image" />}

      {/* ✅ Like, Comment, and Retweet Buttons */}
      <div className="tweet-actions">
        <button onClick={handleLike} className="like-btn">
          <FavoriteIcon color={tweet.likes?.includes(user?.uid) ? "error" : "disabled"} />
          {tweet.likes?.length || 0}
        </button>

        <button className="comment-btn">
          <ChatBubbleOutlineIcon />
          {tweet.comments?.length || 0}
        </button>

        <button onClick={handleRetweet} className="retweet-btn">
          <RepeatIcon />
        </button>
      </div>

      {/* ✅ Comment Input */}
      <div className="comment-section">
        <input
          type="text"
          placeholder="Write a comment..."
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onKeyDown={handleCommentKeyPress} // ✅ Submit on Enter Key
        />
        <button onClick={handleComment} className="comment-submit-btn">Post</button>
      </div>

      {/* ✅ Display Comments */}
      {tweet.comments?.map((cmt, index) => (
        <div key={index} className="tweet-comment">
          <p><strong>{cmt.userName}:</strong> {cmt.text}</p>
        </div>
      ))}
    </div>
  );
};

export default TweetItem;
