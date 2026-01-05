import { useState, useEffect } from "react";
import { db, auth, deleteTweet, addComment, retweet } from "../firebase";
import {
  collection,
  query,
  orderBy,
  onSnapshot,
  doc,
  updateDoc,
  arrayUnion,
  arrayRemove,
  addDoc,
} from "firebase/firestore";
import "../styles/TweetList.css";
import FavoriteIcon from "@mui/icons-material/Favorite";
import ChatBubbleOutlineIcon from "@mui/icons-material/ChatBubbleOutline";
import RepeatIcon from "@mui/icons-material/Repeat";
import DeleteIcon from "@mui/icons-material/Delete";
import { formatDistanceToNow } from "date-fns"; // ✅ NEW

const TweetList = () => {
  const [tweets, setTweets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [commentOpen, setCommentOpen] = useState({});
  const [commentTexts, setCommentTexts] = useState({});
  const [comments, setComments] = useState({});

  useEffect(() => {
    const q = query(collection(db, "tweets"), orderBy("createdAt", "desc"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const tweetData = snapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        }));
        setTweets(tweetData);
        setLoading(false);
        tweetData.forEach((tweet) => fetchComments(tweet.id));
      },
      (err) => {
        console.error("❌ Error fetching tweets:", err);
        setError("❌ Failed to load tweets. Please try again.");
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, []);

  const fetchComments = (tweetId) => {
    const commentsQuery = query(
      collection(db, `tweets/${tweetId}/comments`),
      orderBy("createdAt", "asc")
    );
    onSnapshot(commentsQuery, (snapshot) => {
      setComments((prev) => ({
        ...prev,
        [tweetId]: snapshot.docs.map((doc) => doc.data()),
      }));
    });
  };

  const handleLike = async (tweetId, likes) => {
    const user = auth.currentUser;
    if (!user) return;
    const tweetRef = doc(db, "tweets", tweetId);
    try {
      if (likes?.includes(user.uid)) {
        await updateDoc(tweetRef, { likes: arrayRemove(user.uid) });
      } else {
        await updateDoc(tweetRef, { likes: arrayUnion(user.uid) });
      }
    } catch (error) {
      console.error("❌ Error liking tweet:", error);
    }
  };

  const handleComment = async (tweetId) => {
    const user = auth.currentUser;
    if (!user || !commentTexts[tweetId]?.trim()) return;

    try {
      await addComment(tweetId, user.uid, user.displayName, commentTexts[tweetId]);
      setCommentTexts({ ...commentTexts, [tweetId]: "" });
      fetchComments(tweetId);
    } catch (error) {
      console.error("❌ Error posting comment:", error);
    }
  };

  const handleRetweet = async (tweetId, tweetUser, tweetText) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      await retweet(tweetId, user.uid, user.displayName);
    } catch (error) {
      console.error("❌ Error retweeting:", error);
    }
  };

  const handleDelete = async (tweetId, imageUrls = []) => {
    const user = auth.currentUser;
    if (!user) return;

    if (window.confirm("Are you sure you want to delete this tweet?")) {
      await deleteTweet(tweetId, imageUrls);
    }
  };

  return (
    <div className="tweet-list">
      {loading ? (
        <p className="loading">Loading tweets...</p>
      ) : error ? (
        <p className="error-message">{error}</p>
      ) : tweets.length > 0 ? (
        tweets.map((tweet) => (
          <div key={tweet.id} className="tweet-container">
            <div className="tweet-header">
              <img
                src={tweet.userPhoto || "https://via.placeholder.com/40"}
                alt="User"
                className="tweet-user-photo"
              />
              <div>
                <p className="tweet-username">{tweet.userName}</p>
                <p className="tweet-time">
                  {tweet.createdAt?.seconds
                    ? formatDistanceToNow(new Date(tweet.createdAt.seconds * 1000), {
                        addSuffix: true,
                      })
                    : "Just now"}
                </p>
              </div>
            </div>

            <p className="tweet-text">{tweet.text}</p>

            {tweet.imageUrls && tweet.imageUrls.length > 0 && (
              <div className="tweet-images">
                {tweet.imageUrls.map((url, i) => (
                  <img key={i} src={url} alt="Tweet" className="tweet-image" />
                ))}
              </div>
            )}

            <div className="tweet-actions">
              <button onClick={() => handleLike(tweet.id, tweet.likes)} className="like-btn">
                <FavoriteIcon
                  color={
                    tweet.likes?.includes(auth.currentUser?.uid) ? "error" : "disabled"
                  }
                />
                {tweet.likes?.length || 0}
              </button>

              <button
                onClick={() =>
                  setCommentOpen((prev) => ({
                    ...prev,
                    [tweet.id]: !prev[tweet.id],
                  }))
                }
                className="comment-btn"
              >
                <ChatBubbleOutlineIcon />
                {comments[tweet.id]?.length || 0}
              </button>

              <button
                onClick={() =>
                  handleRetweet(tweet.id, tweet.userName, tweet.text)
                }
                className="retweet-btn"
              >
                <RepeatIcon />
              </button>

              {auth.currentUser?.uid === tweet.userId && (
                <button
                  onClick={() => handleDelete(tweet.id, tweet.imageUrls || [])}
                  className="delete-btn"
                >
                  <DeleteIcon color="error" />
                </button>
              )}
            </div>

            {commentOpen[tweet.id] && (
              <div className="comment-section">
                <input
                  type="text"
                  placeholder="Write a comment..."
                  className="comment-input"
                  value={commentTexts[tweet.id] || ""}
                  onChange={(e) =>
                    setCommentTexts({ ...commentTexts, [tweet.id]: e.target.value })
                  }
                />
                <button onClick={() => handleComment(tweet.id)} className="comment-btn">
                  Post
                </button>
              </div>
            )}

            {comments[tweet.id]?.length > 0 && (
              <div className="comments-container">
                {comments[tweet.id].map((comment, index) => (
                  <p key={index} className="comment-text">
                    <strong>{comment.userName}:</strong> {comment.text}
                  </p>
                ))}
              </div>
            )}
          </div>
        ))
      ) : (
        <p className="no-tweets">No tweets yet.</p>
      )}
    </div>
  );
};

export default TweetList;
