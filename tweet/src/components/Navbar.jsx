import { useLocation } from "react-router-dom";
import SearchBar from "./SearchBar";
import "../styles/Navbar.css";

const Navbar = () => {
  const location = useLocation();

  // Hide on login page
  if (location.pathname === "/login") {
    return null;
  }

  return (
    <nav className="navbar">
      {/* Left-aligned logo */}
      <div className="navbar-left">
        <h2 className="logo-text">X</h2>
      </div>

      {/* Center - Full-width search bar */}
      <div className="navbar-center">
        <SearchBar />
      </div>
    </nav>
  );
};

export default Navbar;
