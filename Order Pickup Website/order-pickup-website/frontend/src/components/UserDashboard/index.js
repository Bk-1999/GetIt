import { Component } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import Navbar from "../Navbar";
import Footer from "../Footer";
import {
  User,
  LogOut,
  Edit,
  Upload,
  Check,
  Home,
  ShoppingBag,
  Heart,
  Package,
  MapPin,
} from "lucide-react";
import "./index.css";

const API_URL = "https://getitorders.onrender.com";

class UserDashboard extends Component {
  state = {
    user: {
      email: "",
      role: "",
      name: "",
      phone: "",
      address: "",
      profileImage: null,
    },
    isEditing: false,
    editFormData: {
      name: "",
      email: "",
      phone: "",
      address: "",
      role: "",
    },
    imagePreview: null,
    isLoading: true,
    error: null,
    successMessage: null,
    profileImage: null,
    deliveryPoints: 0,
  };

  generateDeliveryPoints = () => {
    // generate points if user is a delivery partner
    if (this.state.user.role === "delivery_partner") {
      const randomPoints = Math.floor(Math.random() * 4900) + 100;
      this.setState({ deliveryPoints: randomPoints });
    }
  };

  // Component lifecycle methods
  componentDidMount() {
    this.fetchUserData().then(() => {
      this.generateDeliveryPoints();
    });
  }

  // Fetch user data from API
  fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      console.log("Fetching user data...");

      const response = await axios.get(`${API_URL}/api/auth/user`, {
        headers: {
          "x-auth-token": token,
        },
      });

      console.log("User data received:", response.data);

      // Set user data with defaults for empty fields
      const userData = {
        ...response.data,
        name: response.data.name || "",
        phone: response.data.phone || "",
        address: response.data.address || "",
        profileImage: response.data.profileImage || null,
      };

      this.setState({
        user: userData,
        editFormData: {
          name: userData.name || "",
          email: userData.email || "",
          phone: userData.phone || "",
          address: userData.address || "",
          role: userData.role || "customer",
        },
        isLoading: false,
      });

      console.log("State updated with user data:", userData);
    } catch (err) {
      console.error("Error fetching user data:", err);
      this.setState({
        error: "Failed to load your profile. Please try again.",
        isLoading: false,
      });

      // Handle unauthorized access
      if (err.response && err.response.status === 401) {
        localStorage.removeItem("token");
        window.location.href = "/login";
      }
    }
  };

  // Clear error and success messages after 5 seconds
  clearMessages = () => {
    setTimeout(() => {
      this.setState({
        error: null,
        successMessage: null,
      });
    }, 5000);
  };

  // Handle input changes in edit form
  handleInputChange = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    this.setState((prevState) => ({
      editFormData: {
        ...prevState.editFormData,
        [name]: value,
      },
    }));
  };

  // Handle profile image upload
  handleImageChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];

      // Validate file size (5MB limit)
      if (file.size > 5 * 1024 * 1024) {
        this.setState({
          error: "File size too large. Maximum size is 5MB.",
          profileImage: null,
        });
        this.clearMessages();
        return;
      }

      // Create file preview
      const reader = new FileReader();
      reader.onload = (loadEvent) => {
        this.setState({ imagePreview: loadEvent.target.result });
      };
      reader.readAsDataURL(file);

      // Store file in state
      this.setState({ profileImage: file });
    }
  };

  // Handle profile update
  handleProfileUpdate = async (e) => {
    e.preventDefault();

    this.setState({ isLoading: true, error: null, successMessage: null });

    try {
      const token = localStorage.getItem("token");
      if (!token) {
        this.setState({
          error: "Authentication token not found. Please login again.",
          isLoading: false,
        });
        setTimeout(() => {
          window.location.href = "/login";
        }, 2000);
        return;
      }

      const { name, email, phone, address, role } = this.state.editFormData;
      console.log("Form data to submit:", {
        name,
        email,
        phone,
        address,
        role,
      });

      // Create FormData object for file upload
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("phone", phone);
      formData.append("address", address);
      formData.append("role", role);

      if (this.state.profileImage) {
        formData.append("profileImage", this.state.profileImage);
      }

      // Log formData entries for debugging
      console.log("FormData contents:");
      for (let pair of formData.entries()) {
        console.log(pair[0] + ": " + pair[1]);
      }

      // Make API request
      const response = await axios.put(
        `${API_URL}/api/users/profile`,
        formData,
        {
          headers: {
            "x-auth-token": token,
            "Content-Type": "multipart/form-data",
          },
        }
      );

      console.log("Profile update response:", response.data);

      // Update local state with new user data
      this.setState(
        {
          user: response.data,
          isEditing: false,
          successMessage: "Profile updated successfully!",
          isLoading: false,
          profileImage: null,
          imagePreview: null,
        },
        () => {
          this.fetchUserData();
        }
      );

      this.clearMessages();
    } catch (err) {
      console.error("Error updating profile:", err);

      let errorMessage = "Failed to update your profile. Please try again.";

      if (err.response && err.response.data && err.response.data.msg) {
        errorMessage = err.response.data.msg;
      }

      this.setState({
        error: errorMessage,
        isLoading: false,
      });

      this.clearMessages();
    }
  };

  // Toggle edit mode
  toggleEditMode = () => {
    // Reset form data when toggling edit mode
    if (!this.state.isEditing) {
      console.log(
        "Setting edit form data with current user data:",
        this.state.user
      );
      this.setState({
        editFormData: {
          name: this.state.user.name || "",
          email: this.state.user.email || "",
          phone: this.state.user.phone || "",
          address: this.state.user.address || "",
          role: this.state.user.role || "customer",
        },
      });
    }

    this.setState((prevState) => ({
      isEditing: !prevState.isEditing,
      imagePreview: null,
      error: null,
      successMessage: null,
      profileImage: null,
    }));
  };

  // Handle logout
  handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  render() {
    const {
      user,
      isEditing,
      editFormData,
      imagePreview,
      isLoading,
      error,
      successMessage,
    } = this.state;

    // Render loading state
    if (isLoading && !user.email) {
      return (
        <div className="dashboard-container">
          <div className="dashboard-loader">
            <div className="loader"></div>
            <p>Loading your dashboard...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="dashboard-container">
        <Navbar />

        <div className="dashboard-main">
          {/* Sidebar */}

          <aside className="dashboard-sidebar">
            <div className="sidebar-menu">
              <Link to="/" className="menu-item">
                <Home size={20} />
                <span>Home</span>
              </Link>
              <Link to="/orders" className="menu-item">
                <ShoppingBag size={20} />
                <span>Orders</span>
              </Link>
              <div className="menu-item active">
                <User size={20} />
                <span>Profile</span>
              </div>
              {user.role === "delivery_partner" && (
                <>
                  <Link to="/deliveries" className="menu-item">
                    <Package size={20} />
                    <span>Deliveries</span>
                  </Link>
                  <div className="menu-item">
                    <MapPin size={20} />
                    <span>
                      Delivery Points: {this.state.deliveryPoints || 0}
                    </span>
                  </div>
                </>
              )}
              <Link to="/wishlist" className="menu-item">
                <Heart size={20} />
                <span>Wishlist</span>
              </Link>
              <div className="menu-item logout" onClick={this.handleLogout}>
                <LogOut size={20} />
                <span>Logout</span>
              </div>
            </div>
          </aside>

          {/* Main Content */}
          <main className="dashboard-content">
            {error && <div className="alert alert-error">{error}</div>}
            {successMessage && (
              <div className="alert alert-success">{successMessage}</div>
            )}

            <div className="content-header">
              <h1>My Profile</h1>
              {!isEditing && (
                <button className="edit-button" onClick={this.toggleEditMode}>
                  <Edit size={16} /> Edit Profile
                </button>
              )}
            </div>

            <div className="profile-container">
              {isEditing ? (
                <form
                  onSubmit={this.handleProfileUpdate}
                  className="edit-profile-form"
                >
                  <div className="profile-header">
                    <div className="profile-image-upload">
                      <div className="image-preview">
                        {imagePreview ? (
                          <img src={imagePreview} alt="Profile preview" />
                        ) : user.profileImage ? (
                          <img
                            src={`${API_URL}${user.profileImage}`}
                            alt={user.name || user.email}
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src =
                                "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='%23ccc' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E";
                            }}
                          />
                        ) : (
                          <div className="avatar-placeholder">
                            {user.name
                              ? user.name.charAt(0).toUpperCase()
                              : user.email.charAt(0).toUpperCase()}
                          </div>
                        )}
                      </div>
                      <label className="upload-button">
                        <Upload size={16} /> Upload Photo
                        <input
                          type="file"
                          accept="image/*"
                          onChange={this.handleImageChange}
                          hidden
                        />
                      </label>
                    </div>
                    <div className="profile-name-edit">
                      <h2>{user.name || user.email}</h2>
                      <span className="user-role-badge">
                        {user.role === "customer"
                          ? "Customer"
                          : "Delivery Partner"}
                      </span>
                    </div>
                  </div>

                  <div className="form-grid">
                    <div className="form-group">
                      <label>Full Name</label>
                      <input
                        type="text"
                        name="name"
                        value={editFormData.name}
                        onChange={this.handleInputChange}
                        placeholder="Enter your full name"
                      />
                    </div>
                    <div className="form-group">
                      <label>Email</label>
                      <input
                        type="email"
                        name="email"
                        value={editFormData.email}
                        onChange={this.handleInputChange}
                        placeholder="Enter your email"
                      />
                    </div>
                    <div className="form-group">
                      <label>Phone Number</label>
                      <input
                        type="tel"
                        name="phone"
                        value={editFormData.phone}
                        onChange={this.handleInputChange}
                        placeholder="Enter your phone number"
                      />
                    </div>
                    <div className="form-group">
                      <label>Account Type</label>
                      <select
                        name="role"
                        value={editFormData.role}
                        onChange={this.handleInputChange}
                      >
                        <option value="customer">Customer</option>
                        <option value="delivery_partner">
                          Delivery Partner
                        </option>
                      </select>
                    </div>
                    <div className="form-group full-width">
                      <label>Address</label>
                      <textarea
                        name="address"
                        value={editFormData.address}
                        onChange={this.handleInputChange}
                        placeholder="Enter your address"
                      ></textarea>
                    </div>
                  </div>

                  <div className="form-actions">
                    <button
                      type="submit"
                      className="save-button"
                      disabled={isLoading}
                    >
                      <Check size={16} />{" "}
                      {isLoading ? "Saving..." : "Save Changes"}
                    </button>
                    <button
                      type="button"
                      className="cancel-button"
                      onClick={this.toggleEditMode}
                      disabled={isLoading}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="profile-details">
                  <div className="profile-header">
                    <div className="profile-image">
                      {user.profileImage ? (
                        <img
                          src={`${API_URL}${user.profileImage}`}
                          alt={user.name || user.email}
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src =
                              "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='24' height='24' viewBox='0 0 24 24'%3E%3Cpath fill='%23ccc' d='M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 3c1.66 0 3 1.34 3 3s-1.34 3-3 3-3-1.34-3-3 1.34-3 3-3zm0 14.2c-2.5 0-4.71-1.28-6-3.22.03-1.99 4-3.08 6-3.08 1.99 0 5.97 1.09 6 3.08-1.29 1.94-3.5 3.22-6 3.22z'/%3E%3C/svg%3E";
                          }}
                        />
                      ) : (
                        <div className="avatar-placeholder">
                          {user.name
                            ? user.name.charAt(0).toUpperCase()
                            : user.email.charAt(0).toUpperCase()}
                        </div>
                      )}
                    </div>
                    <div className="profile-name">
                      <h2>{user.name || user.email}</h2>
                      <span className="user-role-badge">
                        {user.role === "customer"
                          ? "Customer"
                          : "Delivery Partner"}
                      </span>
                    </div>
                  </div>

                  <div className="info-cards">
                    <div className="info-card">
                      <div className="info-card-header">
                        <h3>Account Information</h3>
                      </div>
                      <div className="info-card-content">
                        <div className="info-row">
                          <div className="info-label">Email</div>
                          <div className="info-value">{user.email}</div>
                        </div>
                        <div className="info-row">
                          <div className="info-label">Phone</div>
                          <div className="info-value">
                            {user.phone || "Not provided"}
                          </div>
                        </div>
                        <div className="info-row">
                          <div className="info-label">Account Type</div>
                          <div className="info-value">
                            {user.role === "customer"
                              ? "Customer"
                              : "Delivery Partner"}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="info-card">
                      <div className="info-card-header">
                        <h3>Address Information</h3>
                      </div>
                      <div className="info-card-content">
                        <div className="info-row full-width">
                          <div className="info-label">Shipping Address</div>
                          <div className="info-value address">
                            {user.address || "Not provided"}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </main>
        </div>

        <Footer />
      </div>
    );
  }
}

export default UserDashboard;
