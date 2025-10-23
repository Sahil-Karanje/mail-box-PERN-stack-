import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute/ProtectedRoute";
import Login from "./Pages/Auth/Login";
import Register from "./Pages/Auth/Register";
import Sidebar from "./components/Sidebar/Sidebar";
import Navbar from "./components/Navbar/Navbar";
import Inbox from "./Pages/Inbox/Inbox";
import Sent from "./Pages/Sent/Sent";
import Drafts from "./Pages/Drafts/Drafts";
import Starred from "./Pages/Starred/Starred";
import Compose from "./Pages/Compose/Compose";
import { ToastContainer } from "react-toastify"
import MailView from "./Pages/MailView/MailView";
import "./App.css"
import { useState } from "react";
import Schedule from "./Pages/schedule/Schedule";

function App() {
  return (
    <AuthProvider>
      <Router>
        <ToastContainer
          position="top-right"
          autoClose={2000}
          hideProgressBar={false}
          newestOnTop
          closeOnClick
          pauseOnHover
          theme="colored"
        />
        <Routes>

          {/* Public Routes */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route
            path="/*"
            element={
              <ProtectedRoute>
                <MainLayout />
              </ProtectedRoute>
            }
          />
        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;

// Layout component for protected area
const MainLayout = () => {
  const [searchResults, setSearchResults] = useState([]);

  return (
    <div className="app-container flex">
      <Sidebar />
      <div className="main-content flex-1">
        <Navbar onSearchResults={setSearchResults} />
        <Routes>
          <Route path="/" element={<Inbox searchResults={searchResults} />} />
          <Route path="/sent" element={<Sent searchResults={searchResults} />} />
          <Route path="/drafts" element={<Drafts searchResults={searchResults} />} />
          <Route path="/starred" element={<Starred searchResults={searchResults} />} />
          <Route path="/compose" element={<Compose />} />
          <Route path="/scheduled" element={<Schedule />} />
          <Route path="/mail/:id" element={<MailView />} />
        </Routes>
      </div>
    </div>
  );
};
