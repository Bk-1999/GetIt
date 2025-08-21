import { Component } from "react";
import { Link } from "react-router-dom";
import "./index.css";
import axios from "axios";
import { Eye, EyeOff } from "lucide-react";

const API_URL = "https://getitorders.onrender.com";

class Signup extends Component {
  state = {
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "customer",
    error: null,
    loading: false,
    showPassword: false,
    showConfirmPassword: false,
  };

  handleNameChange = (e) => {
    this.setState({ name: e.target.value });
  };

  handleEmailChange = (e) => {
    this.setState({ email: e.target.value });
  };

  handlePasswordChange = (e) => {
    this.setState({ password: e.target.value });
  };

  handleConfirmPasswordChange = (e) => {
    this.setState({ confirmPassword: e.target.value });
  };

  handleRoleChange = (e) => {
    this.setState({ role: e.target.value });
  };

  togglePasswordVisibility = () => {
    this.setState((prevState) => ({
      showPassword: !prevState.showPassword,
    }));
  };

  toggleConfirmPasswordVisibility = () => {
    this.setState((prevState) => ({
      showConfirmPassword: !prevState.showConfirmPassword,
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { name, email, password, confirmPassword, role } = this.state;

    // Password validation
    if (password !== confirmPassword) {
      this.setState({ error: "Passwords don't match" });
      return;
    }

    // Basic validation
    if (!name || !email || !password) {
      this.setState({ error: "Please fill out all required fields" });
      return;
    }

    try {
      this.setState({ loading: true, error: null });

      // Call the register API endpoint with updated URL
      const response = await axios.post(`${API_URL}/api/users`, {
        name,
        email,
        password,
        role,
      });

      // Store token in localStorage
      localStorage.setItem("token", response.data.token);

      // Redirect to home page
      window.location.href = "/";
    } catch (err) {
      console.error("Signup error:", err);
      this.setState({
        error:
          err.response && err.response.data.msg
            ? err.response.data.msg
            : "Signup failed. Please try again.",
      });
    } finally {
      this.setState({ loading: false });
    }
  };

  render() {
    const {
      name,
      email,
      password,
      confirmPassword,
      role,
      error,
      loading,
      showPassword,
      showConfirmPassword,
    } = this.state;

    return (
      <div className="signup-container">
        <div className="signup-card">
          <h1 className="signup-name">GetIt</h1>
          <p className="signup-sdescription">Delivery by people on the move</p>
          <h2 className="signup-title">Join GetIt Today</h2>

          {error && <div className="signup-error">{error}</div>}

          <form onSubmit={this.handleSubmit} className="signup-form">
            <div className="signup-form-group">
              <label htmlFor="name">Name</label>
              <input
                type="text"
                id="name"
                value={name}
                onChange={this.handleNameChange}
                placeholder="Enter your name"
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="email">Email</label>
              <input
                type="email"
                id="email"
                value={email}
                onChange={this.handleEmailChange}
                placeholder="Enter your email"
                required
              />
            </div>

            <div className="signup-form-group">
              <label htmlFor="password">Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showPassword ? "text" : "password"}
                  id="password"
                  value={password}
                  onChange={this.handlePasswordChange}
                  placeholder="Enter your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={this.togglePasswordVisibility}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? (
                    <EyeOff size={20} className="eye-icon" />
                  ) : (
                    <Eye size={20} className="eye-icon" />
                  )}
                </button>
              </div>
            </div>

            <div className="signup-form-group">
              <label htmlFor="confirmPassword">Confirm Password</label>
              <div className="password-input-wrapper">
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  id="confirmPassword"
                  value={confirmPassword}
                  onChange={this.handleConfirmPasswordChange}
                  placeholder="Confirm your password"
                  required
                />
                <button
                  type="button"
                  className="password-toggle"
                  onClick={this.toggleConfirmPasswordVisibility}
                  aria-label={
                    showConfirmPassword ? "Hide password" : "Show password"
                  }
                >
                  {showConfirmPassword ? (
                    <EyeOff size={20} className="eye-icon" />
                  ) : (
                    <Eye size={20} className="eye-icon" />
                  )}
                </button>
              </div>
            </div>

            <div className="signup-form-group">
              <label htmlFor="role">I want to</label>
              <select id="role" value={role} onChange={this.handleRoleChange}>
                <option value="customer">Shop as a Customer</option>
                <option value="delivery_partner">
                  Work as a Delivery Partner
                </option>
              </select>
            </div>

            <button type="submit" className="signup-button" disabled={loading}>
              {loading ? "Creating Account..." : "Sign Up"}
            </button>
          </form>

          <div className="signup-footer">
            Already have an account?{" "}
            <Link to="/login" className="signup-link">
              Login
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

export default Signup;
