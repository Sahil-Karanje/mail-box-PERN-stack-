import { FiSearch, FiX } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";
import { useState, useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import api from "../../utils/api";
import "./Navbar.css";

const Navbar = ({ onSearchResults }) => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState("");
  const typingTimeoutRef = useRef(null);
  const location = useLocation();

  const hasProfilePic = Boolean(user?.profile_pic);
  const firstInitial = user?.Name?.charAt(0)?.toUpperCase() || "U";

  // 🔍 Detect current mailbox context
  const getSearchContext = () => {
    const path = location.pathname;
    if (path === "/") return "inbox";
    if (path === "/sent") return "sent";
    if (path === "/starred") return "starred";
    if (path === "/drafts") return "drafts";
    return "all";
  };

  useEffect(() => {
    if (searchTerm.trim() === "") {
      onSearchResults?.([]);
      return;
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(async () => {
      try {
        const context = getSearchContext();
        const res = await api.get(`/mails/search?query=${searchTerm}&context=${context}`);
        onSearchResults?.(res.data);
      } catch (err) {
        console.error("Search error:", err);
        onSearchResults?.([]);
      }
    }, 500);
  }, [searchTerm]);

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      clearSearch();
    }
  };

  const clearSearch = () => {
    setSearchTerm("");
    onSearchResults?.([]);
  };

  return (
    <header className="navbar">
      {/* Left: Logo */}
      <div className="navbar-left">
        <h2 className="app-logo">MailBox</h2>
      </div>

      {/* Center: Search */}
      <div className="navbar-center">
        <div className="search-box">
          <FiSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search mail"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyDown={handleKeyDown}
          />
          {searchTerm && (
            <FiX
              className="clear-icon"
              title="Clear search"
              onClick={clearSearch}
              style={{cursor:"pointer"}}
            />
          )}
        </div>
      </div>

      {/* Right: Profile */}
      <div className="navbar-right">
        <div className="profile">
          {hasProfilePic ? (
            <img
              src={`http://localhost:5000/uploads/${user.profile_pic}`}
              alt="profile"
              className="profile-pic"
            />
          ) : (
            <div className="avatar-fallback">{firstInitial}</div>
          )}
          <span className="username">{user?.Name || "User"}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
