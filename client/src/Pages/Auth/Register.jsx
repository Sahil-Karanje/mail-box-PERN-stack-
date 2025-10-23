import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../../utils/api";
import logo from "../../assets/logo.png";
import "./auth.css";

const Register = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    phone: "",
    profile_pic: null,
  });

  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (name === "profile_pic") {
      setFormData({ ...formData, profile_pic: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("email", formData.email);
      data.append("password", formData.password);
      data.append("phone", formData.phone);
      if (formData.profile_pic) {
        data.append("profile_pic", formData.profile_pic);
      }

      await api.post("/auth/register", data);
      toast.success("Account created successfully!");
      navigate("/login");
    } catch (error) {
      toast.error("Registration failed");
      console.error(error);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-container">
        <div className="auth-logo">
          <img src={logo} alt="logo" />
        </div>

        <div className="sign-in-text">
          <h2>Create Account</h2>
          <p>Join our secure mail platform</p>
        </div>

        <div className="auth-form-container">
          <form onSubmit={handleRegister} encType="multipart/form-data">
            <input
              type="text"
              name="name"
              placeholder="Full Name"
              value={formData.name}
              onChange={handleChange}
              required
            />
            <input
              type="email"
              name="email"
              placeholder="Email"
              value={formData.email}
              onChange={handleChange}
              required
              autoComplete="email"
            />
            <input
              type="password"
              name="password"
              placeholder="Password"
              value={formData.password}
              onChange={handleChange}
              required
              autoComplete="new-password"
            />
            <input
              type="tel"
              name="phone"
              placeholder="Phone Number"
              value={formData.phone}
              onChange={handleChange}
              maxLength={10}
              required
            />
            <label htmlFor="profileUpload" className="upload-label">
              Upload Profile Picture
            </label>
            <input
              type="file"
              id="profileUpload"
              name="profile_pic"
              accept="image/*"
              onChange={handleChange}
              className="custom-file-input"
            />

            <button type="submit">Register</button>
            <a href="/login">Already have an account? Sign in</a>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Register;
