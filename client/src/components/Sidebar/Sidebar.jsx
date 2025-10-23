import { NavLink, useNavigate } from "react-router-dom";
import {
  FiEdit3,
  FiInbox,
  FiStar,
  FiSend,
  FiFileText,
  FiClock,
  FiLogOut,
} from "react-icons/fi";
import "./Sidebar.css";
import { useAuth } from "../../context/AuthContext"

const Sidebar = () => {
  const navigate = useNavigate();
  const { logout } = useAuth();

  const handleLogout = () => {
    logout();
    console.log("Logging out...");
    navigate("/login");
  };

  return (
    <div className="mail-sidebar">
      <div className="mail-sidebar-top">
        {/* Compose Button */}
        <button className="mail-compose-btn" onClick={() => navigate("/compose")}>
          <FiEdit3 size={18} />
          <span>Compose</span>
        </button>

        {/* Navigation Links */}
        <nav className="mail-sidebar-nav">
          <NavLink
            to="/"
            end
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiInbox /> Inbox
          </NavLink>

          <NavLink
            to="/starred"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiStar /> Starred
          </NavLink>

          <NavLink
            to="/sent"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiSend /> Sent
          </NavLink>

          <NavLink
            to="/drafts"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiFileText /> Drafts
          </NavLink>

          <NavLink
            to="/scheduled"
            className={({ isActive }) => (isActive ? "active" : "")}
          >
            <FiClock /> Scheduled
          </NavLink>
        </nav>
      </div>

      {/* Logout */}
      <button className="mail-logout-btn" onClick={handleLogout}>
        <FiLogOut /> Logout
      </button>
    </div>
  );
};

export default Sidebar;
