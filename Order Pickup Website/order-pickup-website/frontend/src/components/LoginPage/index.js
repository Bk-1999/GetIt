import { Component } from "react";
import { Link } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import "./LoginPage.css";
import axios from "axios";

const API_URL = "https://getitorders.onrender.com";

class Login extends Component {
  state = {
    email: "",
    password: "",
    error: null,
    loading: false,
    showPassword: false,
  };

  handleEmailChange = (e) => {
    this.setState({ email: e.target.value });
  };

  handlePasswordChange = (e) => {
    this.setState({ password: e.target.value });
  };

  togglePasswordVisibility = () => {
    this.setState((prevState) => ({
      showPassword: !prevState.showPassword,
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();
    const { email, password } = this.state;

    // Simple validation
    if (!email || !password) {
      this.setState({ error: "Please enter both email and password" });
      return;
    }

    try {
      this.setState({ loading: true, error: null });

      // Call the login API endpoint with updated URL
      const response = await axios.post(`${API_URL}/api/auth`, {
        email,
        password,
      });

      // Store token in localStorage
      localStorage.setItem("token", response.data.token);

      // Check if there was a pending cart item
      const pendingCartItem = localStorage.getItem("pendingCartItem");

      if (pendingCartItem) {
        try {
          const product = JSON.parse(pendingCartItem);

          // Add the pending item to the cart via API with updated URL
          await axios.post(
            `${API_URL}/api/cart`,
            {
              productId: product.id,
              name: product.name,
              price: product.price,
              image: product.image,
              category: product.category,
              quantity: product.quantity,
              unit: product.unit,
              cartQuantity: 1,
            },
            {
              headers: {
                "Content-Type": "application/json",
                "x-auth-token": response.data.token,
              },
            }
          );

          // Clear the pending cart item
          localStorage.removeItem("pendingCartItem");
        } catch (error) {
          console.error("Error adding pending item to cart:", error);
        }
      }

      // Redirect to home page
      window.location.href = "/";
    } catch (err) {
      this.setState({
        error:
          err.response && err.response.data.msg
            ? err.response.data.msg
            : "Login failed. Please try again.",
      });
    } finally {
      this.setState({ loading: false });
    }
  };

  render() {
    const { email, password, error, loading, showPassword } = this.state;

    return (
      <div className="login-container">
        <div className="login-card">
          <h1 className="signup-name">GetIt</h1>
          <p className="signup-sdescription">Delivery by people on the move</p>
          {/* <h2 className="login-title">Welcome Back</h2> */}
          <p className="login-subtitle">Sign in to your account</p>

          {error && <div className="login-error">{error}</div>}

          <form onSubmit={this.handleSubmit} className="login-form">
            <div className="login-form-group">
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

            <div className="login-form-group">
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

            <button type="submit" className="login-button" disabled={loading}>
              {loading ? "Logging in..." : "Login"}
            </button>
          </form>

          <div className="login-footer">
            Don't have an account?{" "}
            <Link to="/signup" className="login-link">
              Sign up
            </Link>
          </div>
        </div>
      </div>
    );
  }
}

export default Login;
