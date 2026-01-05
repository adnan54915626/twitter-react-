// import TweetForm from "../components/TweetForm";
// import TweetList from "../components/TweetList";

// const Home = () => {
//   return (
//     <div>
//       <TweetForm />
//       <TweetList />
//     </div>
//   );
// };

// export default Home;
// src/pages/Home.jsx

import Sidebar from "../components/Sidebar";
import Layout from "./Layout";
import "../styles/Home.css";

const Home = () => {
  return (
    <div className="home-container">
      {/* Fixed Sidebar */}
      <aside className="sidebar-fixed">
        <Sidebar />
      </aside>

      {/* Main Layout */}
      <Layout />
    </div>
  );
};

export default Home;
