// src/App.jsx

import { BrowserRouter, Routes, Route, useLocation } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Feed from "./components/Feed";
import Explore from "./pages/Explore";
import Layout from "./pages/Layout";
import Auth from "./components/Auth";
import UserProfile from "./components/UserProfile";
import "./styles/App.css";

const AppLayout = () => {
  const location = useLocation();
  const isLoginPage = location.pathname === "/login";

  return (
    <div className="app-container">
      {/* Left Sidebar (only when logged in) */}
      {!isLoginPage && <Sidebar />}

      {/* Center + Right */}
      <div className="main-content">
        {/* {!isLoginPage && <Navbar />} */}

        <Routes>
          <Route path="/" element={<Layout />} />
          <Route path="/explore" element={<Explore />} />
          <Route path="/login" element={<Auth />} />
          <Route path="/profile/me" element={<UserProfile isMe={true} />} />
          <Route path="/profile/:userId" element={<UserProfile />} />
        </Routes>
      </div>
    </div>
  );
};

const App = () => (
  <BrowserRouter>
    <AppLayout />
  </BrowserRouter>
);

export default App;
