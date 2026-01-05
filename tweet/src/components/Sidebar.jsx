// import { Link } from "react-router-dom";
// import { Box, Button, Avatar } from "@mui/material";
// import HomeIcon from "@mui/icons-material/Home";
// import AddCircleIcon from "@mui/icons-material/AddCircle";

// const Sidebar = () => {
//   return (
//     <Box className="sidebar">
//       <Avatar src="https://via.placeholder.com/50" className="sidebar-avatar" />
//       <Button startIcon={<AddCircleIcon />} className="create-story-btn">
//         Create Story
//       </Button>
//       <Link to="/" className="sidebar-link">
//         <HomeIcon fontSize="large" />
//       </Link>
//     </Box>
//   );
// };

// export default Sidebar;
import { Link } from "react-router-dom";
import { auth, logout } from "../firebase";
import { useAuthState } from "react-firebase-hooks/auth";
import { Avatar } from "@mui/material";
import HomeIcon from "@mui/icons-material/Home";
import ExploreIcon from "@mui/icons-material/TravelExplore";
import PersonIcon from "@mui/icons-material/Person";
import LogoutIcon from "@mui/icons-material/Logout";
import LoginIcon from "@mui/icons-material/Login";
import "../styles/Sidebar.css";

const Sidebar = () => {
  const [user] = useAuthState(auth);

  return (
    <div className="sidebar">
      {/* === TOP SECTION === */}
      <div className="sidebar-top">
        <div className="sidebar-logo">X</div>

        <nav className="sidebar-links">
          <Link to="/" className="sidebar-link">
            <HomeIcon />
            <span>Home</span>
          </Link>
          <Link to="/explore" className="sidebar-link">
            <ExploreIcon />
            <span>Explore</span>
          </Link>
          <Link to="/profile/me" className="sidebar-link">
            <PersonIcon />
            <span>Profile</span>
          </Link>
        </nav>
      </div>

      {/* === BOTTOM SECTION === */}
      <div className="sidebar-footer">
        {user ? (
          <>
            <div className="sidebar-user">
              <Avatar
                src={user.photoURL || "https://via.placeholder.com/40"}
                alt="User"
              />
              <div className="sidebar-username">
                {user.displayName || user.email}
              </div>
            </div>
            <button className="sidebar-logout" onClick={logout}>
              <LogoutIcon fontSize="small" />
              <span>Logout</span>
            </button>
          </>
        ) : (
          <Link to="/login" className="sidebar-login">
            <LoginIcon fontSize="small" />
            <span>Login</span>
          </Link>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
