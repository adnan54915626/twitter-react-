import TweetForm from "./TweetForm";
import TweetList from "./TweetList";
import "../styles/Feed.css";

const Feed = () => {
  return (
    <div className="feed-container">
      <TweetForm />
      <TweetList />
    </div>
  );
};

export default Feed;
