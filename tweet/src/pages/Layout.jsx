// src/pages/Layout.jsx

import Navbar from "../components/Navbar";
import TweetForm from "../components/TweetForm";
import TweetList from "../components/TweetList";
import RightPanel from "../components/RightPanel";
import "../styles/Layout.css";

const Layout = () => {
  return (
    <div className="layout-container">
      {/* Center Feed Area */}
      <div className="feed-area">
        <Navbar />

        <main className="feed-scroll">
          <div className="feed-wrapper">
            <div className="width:100vh sticky top-0 bg-white py-4 z-10 border-b border-gray-200">
              <h2 className="text-xl font-bold">Home</h2>
            </div>
            <TweetForm />
            <TweetList />
          </div>
        </main>
      </div>

      {/* Right Panel */}
      <aside className="right-panel">
        <div className="right-scroll">
          <RightPanel />
        </div>
      </aside>
    </div>
  );
};

export default Layout;
