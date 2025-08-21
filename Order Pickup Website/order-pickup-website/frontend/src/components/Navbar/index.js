import React, { Component } from "react";
import { Link } from "react-router-dom";
import axios from "axios";
import {
  ShoppingCart,
  User,
  Search,
  Menu,
  X,
  LogOut,
  UserCircle,
  Home,
  Heart,
  FileText,
} from "lucide-react";
import "./Navbar.css";

// API base URL
const isLocalhost =
  window.location.hostname === "localhost" ||
  window.location.hostname === "127.0.0.1";

const API_BASE_URL = isLocalhost
  ? "http://localhost:5000/api"
  : "https://getitorders.onrender.com/api";

class Navbar extends Component {
  state = {
    isMenuOpen: false,
    searchQuery: "",
    isAuthenticated: false,
    userData: null,
    showProfileDropdown: false,
    cartItemCount: 0,
    isMobile: false,
    activeMenu: "",
  };

  dropdownRef = React.createRef();

  componentDidMount() {
    this.checkAuthStatus();
    this.setActiveMenu();
    document.addEventListener("mousedown", this.handleClickOutside);
    window.addEventListener("storage", this.handleStorageChange);
    window.addEventListener("cartUpdated", this.fetchCartCount);
    this.fetchCartCount();
    window.addEventListener("resize", this.handleResize);
    this.handleResize();
  }

  componentWillUnmount() {
    document.removeEventListener("mousedown", this.handleClickOutside);
    window.removeEventListener("storage", this.handleStorageChange);
    window.removeEventListener("cartUpdated", this.fetchCartCount);
    window.removeEventListener("resize", this.handleResize);
  }

  setActiveMenu = () => {
    const currentPath = window.location.pathname;

    if (currentPath === "/" || currentPath === "/products") {
      this.setState({ activeMenu: "products" });
    } else if (currentPath.includes("/wishlist")) {
      this.setState({ activeMenu: "wishlist" });
    } else if (currentPath.includes("/faqs")) {
      this.setState({ activeMenu: "faqs" });
    } else if (currentPath.includes("/contact")) {
      this.setState({ activeMenu: "contact" });
    } else if (currentPath.includes("/dashboard")) {
      this.setState({ activeMenu: "dashboard" });
    } else if (currentPath.includes("/orders")) {
      this.setState({ activeMenu: "orders" });
    } else if (currentPath.includes("/login")) {
      this.setState({ activeMenu: "login" });
    } else if (currentPath.includes("/signup")) {
      this.setState({ activeMenu: "signup" });
    } else {
      this.setState({ activeMenu: "" });
    }
  };

  handleMenuClick = (menuName) => {
    this.setState({ activeMenu: menuName, isMenuOpen: false });
  };

  handleResize = () => {
    this.setState({ isMobile: window.innerWidth <= 768 });
  };

  fetchCartCount = () => {
    const token = localStorage.getItem("token");
    if (!token) {
      this.setState({ cartItemCount: 0 });
      return;
    }

    console.log("Fetching cart count from:", `${API_BASE_URL}/cart`);

    fetch(`${API_BASE_URL}/cart`, {
      headers: {
        "x-auth-token": token,
      },
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error(`Cart fetch failed with status: ${response.status}`);
        }
        return response.json();
      })
      .then((data) => {
        console.log("Cart data received:", data);
        this.setState({ cartItemCount: data.length });
      })
      .catch((error) => {
        console.error("Error fetching cart count:", error);

        const localCartItems = localStorage.getItem("cartItems");
        if (localCartItems) {
          try {
            const items = JSON.parse(localCartItems);
            this.setState({ cartItemCount: items.length });
          } catch (e) {
            console.error("Error parsing local cart items:", e);
            this.setState({ cartItemCount: 0 });
          }
        } else {
          this.setState({ cartItemCount: 0 });
        }
      });
  };

  updateCartBadge = () => {
    const cartItems = localStorage.getItem("cartItems");
    const count = cartItems ? JSON.parse(cartItems).length : 0;
    this.setState({ cartItemCount: count });
  };

  handleStorageChange = (e) => {
    if (e.key === "token") {
      this.checkAuthStatus();
    } else if (e.key === "cartItems") {
      this.updateCartBadge();
    }
  };

  handleClickOutside = (event) => {
    if (
      this.dropdownRef.current &&
      !this.dropdownRef.current.contains(event.target)
    ) {
      this.setState({ showProfileDropdown: false });
    }
  };

  validateTokenLocally = () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) return false;
      if (token.length < 10) return false;
      return true;
    } catch (error) {
      console.error("Local token validation failed:", error);
      return false;
    }
  };

  checkAuthStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        this.setState({ isAuthenticated: false, userData: null });
        return;
      }

      const hasValidToken = this.validateTokenLocally();
      if (hasValidToken) {
        const tempUserData = {
          name: "User",
          profileImage: null,
        };

        this.setState({
          isAuthenticated: true,
          userData: tempUserData,
        });

        this.fetchUserProfile(token);
      } else {
        localStorage.removeItem("token");
        this.setState({ isAuthenticated: false, userData: null });
      }
    } catch (error) {
      console.error("Auth check failed:", error);
      this.setState({ isAuthenticated: false, userData: null });
    }
  };

  fetchUserProfile = async (token) => {
    try {
      console.log("Fetching user profile from:", `${API_BASE_URL}/auth/user`);

      const response = await fetch(`${API_BASE_URL}/auth/user`, {
        headers: {
          "x-auth-token": token,
        },
      });

      if (!response.ok) {
        throw new Error(`Profile fetch failed with status: ${response.status}`);
      }

      const data = await response.json();
      console.log("User profile data received:", data);

      if (data.profileImage && data.profileImage.startsWith("/")) {
        const backendBaseUrl = API_BASE_URL.replace("/api", "");
        data.profileImage = `${backendBaseUrl}${data.profileImage}`;
        console.log("Updated profile image URL:", data.profileImage);
      }

      this.setState({ userData: data });
      localStorage.setItem("userProfile", JSON.stringify(data));
    } catch (error) {
      console.error("Failed to fetch user profile:", error);

      const storedProfile = localStorage.getItem("userProfile");
      if (storedProfile) {
        try {
          const profileData = JSON.parse(storedProfile);
          this.setState({ userData: profileData });
        } catch (e) {
          console.error("Error parsing stored profile:", e);
        }
      }
    }
  };

  handleSearchChange = (e) => {
    this.setState({ searchQuery: e.target.value });
  };

  handleSearchSubmit = (e) => {
    e.preventDefault();
    const { searchQuery } = this.state;

    console.log("Searching for:", searchQuery);

    const searchEvent = new CustomEvent("productSearch", {
      detail: { query: searchQuery },
    });
    window.dispatchEvent(searchEvent);

    if (!window.location.pathname.includes("/products")) {
      window.location.href = `/products?search=${encodeURIComponent(
        searchQuery
      )}`;
    } else {
      const url = new URL(window.location);
      url.searchParams.set("search", searchQuery);
      window.history.pushState({}, "", url);
    }

    if (this.state.isMenuOpen) {
      this.setState({ isMenuOpen: false });
    }
  };

  toggleMenu = () => {
    this.setState((prevState) => ({ isMenuOpen: !prevState.isMenuOpen }));
  };

  toggleProfileDropdown = () => {
    this.setState((prevState) => ({
      showProfileDropdown: !prevState.showProfileDropdown,
    }));
  };

  handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("userProfile");
    this.setState({
      isAuthenticated: false,
      userData: null,
      showProfileDropdown: false,
    });
    window.location.href = "/";
  };

  renderDesktopNavbar() {
    const {
      searchQuery,
      isAuthenticated,
      userData,
      showProfileDropdown,
      cartItemCount,
      activeMenu,
    } = this.state;

    return (
      <div className="navbar-container">
        {/* Logo */}
        <Link
          to="/"
          className="navbar-logo"
          onClick={() => this.handleMenuClick("products")}
        >
          GetIt
        </Link>

        {/* Navigation Links */}
        <div className="navbar-nav-links">
          <Link
            to="/"
            className={`navbar-nav-link ${
              activeMenu === "products" ? "active" : ""
            }`}
            onClick={() => this.handleMenuClick("products")}
          >
            Products
          </Link>
          {isAuthenticated && (
            <Link
              to="/wishlist"
              className={`navbar-nav-link ${
                activeMenu === "wishlist" ? "active" : ""
              }`}
              onClick={() => this.handleMenuClick("wishlist")}
            >
              Wishlist
            </Link>
          )}
          <Link
            to="/faqs"
            className={`navbar-nav-link ${
              activeMenu === "faqs" ? "active" : ""
            }`}
            onClick={() => this.handleMenuClick("faqs")}
          >
            FAQs
          </Link>
          <Link
            to="/contact-us"
            className={`navbar-nav-link ${
              activeMenu === "contact" ? "active" : ""
            }`}
            onClick={() => this.handleMenuClick("contact")}
          >
            Contact
          </Link>
        </div>

        {/* Search Bar */}
        <form
          className="navbar-search-container"
          onSubmit={this.handleSearchSubmit}
        >
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={this.handleSearchChange}
            className="navbar-search-input"
          />
          <button
            type="submit"
            className="navbar-search-button"
            aria-label="Search"
          >
            <Search className="navbar-search-icon" size={18} />
          </button>
        </form>

        {/* User and Cart Icons */}
        <div className="navbar-nav-icons">
          <div className="navbar-profile-container" ref={this.dropdownRef}>
            {isAuthenticated ? (
              <div
                className="navbar-nav-icon navbar-user-icon"
                onClick={this.toggleProfileDropdown}
                onMouseEnter={() =>
                  this.setState({ showProfileDropdown: true })
                }
              >
                {userData?.profileImage ? (
                  <img
                    src={userData.profileImage}
                    alt="Profile"
                    className="navbar-nav-profile-image"
                    onError={(e) => {
                      console.error("Image load error:", e);
                      e.target.onerror = null;
                      e.target.src =
                        "https://ui-avatars.com/api/?name=User&background=FF5722&color=fff";
                    }}
                  />
                ) : (
                  <UserCircle size={20} />
                )}

                {showProfileDropdown && (
                  <div className="navbar-profile-dropdown">
                    <Link
                      to="/dashboard"
                      className="navbar-dropdown-item"
                      onClick={() => this.handleMenuClick("dashboard")}
                    >
                      <UserCircle size={16} />
                      <span>Dashboard</span>
                    </Link>
                    <button
                      onClick={this.handleLogout}
                      className="navbar-dropdown-item navbar-logout-btn"
                    >
                      <LogOut size={16} />
                      <span>Logout</span>
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/login"
                className="navbar-nav-icon navbar-user-icon"
                onClick={() => this.handleMenuClick("login")}
              >
                <User size={20} />
              </Link>
            )}
          </div>

          <Link
            to={isAuthenticated ? "/cart" : "/login"}
            className="navbar-nav-icon navbar-cart-icon"
          >
            <ShoppingCart size={20} />
            <span className="navbar-cart-badge">{cartItemCount}</span>
          </Link>
        </div>

        {/* Get Started Button - only show when not authenticated */}
        {!isAuthenticated && (
          <Link
            to="/signup"
            className="navbar-get-started-btn"
            onClick={() => this.handleMenuClick("signup")}
          >
            Get Started
          </Link>
        )}
      </div>
    );
  }

  renderMobileNavbar() {
    const { isMenuOpen, cartItemCount, isAuthenticated } = this.state;

    return (
      <>
        <div className="navbar-mobile-container">
          {/* Logo */}
          <Link
            to="/"
            className="navbar-mobile-logo"
            onClick={() => this.handleMenuClick("products")}
          >
            GetIt
          </Link>

          {/* Cart and Menu Icons */}
          <div className="navbar-mobile-nav-icons">
            <Link
              to={isAuthenticated ? "/cart" : "/login"}
              className="navbar-mobile-nav-icon"
            >
              <ShoppingCart size={20} />
              <span className="navbar-cart-badge">{cartItemCount}</span>
            </Link>

            <button
              className="navbar-mobile-menu-toggle"
              onClick={this.toggleMenu}
              aria-label="Toggle mobile menu"
            >
              {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </>
    );
  }

  renderMobileSearchBar() {
    const { searchQuery } = this.state;

    return (
      <div className="navbar-mobile-search-bar">
        <form
          onSubmit={this.handleSearchSubmit}
          className="navbar-mobile-search-form"
        >
          <input
            type="text"
            placeholder="Search products..."
            value={searchQuery}
            onChange={this.handleSearchChange}
            className="navbar-mobile-search-input"
          />
          <button type="submit" className="navbar-mobile-search-button">
            <Search size={18} color="#fff" />
          </button>
        </form>
      </div>
    );
  }

  renderMobileMenu() {
    const { isMenuOpen, isAuthenticated, activeMenu } = this.state;

    if (!isMenuOpen) return null;

    return (
      <div className="navbar-mobile-menu">
        <Link
          to="/"
          className={`navbar-mobile-menu-item ${
            activeMenu === "products" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("products")}
        >
          Products
        </Link>
        <Link
          to="/faqs"
          className={`navbar-mobile-menu-item ${
            activeMenu === "faqs" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("faqs")}
        >
          FAQs
        </Link>
        <Link
          to="/contact-us"
          className={`navbar-mobile-menu-item ${
            activeMenu === "contact" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("contact")}
        >
          Contact
        </Link>

        {!isAuthenticated && (
          <>
            <Link
              to="/signup"
              className={`navbar-mobile-menu-item ${
                activeMenu === "signup" ? "active" : ""
              }`}
              onClick={() => this.handleMenuClick("signup")}
            >
              Get Started
            </Link>
            <Link
              to="/login"
              className={`navbar-mobile-menu-item ${
                activeMenu === "login" ? "active" : ""
              }`}
              onClick={() => this.handleMenuClick("login")}
            >
              Login
            </Link>
          </>
        )}
      </div>
    );
  }

  renderBottomNavbar() {
    const { isAuthenticated, activeMenu } = this.state;

    return (
      <div className="navbar-bottom">
        <Link
          to="/"
          className={`navbar-bottom-nav-item ${
            activeMenu === "products" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("products")}
        >
          <Home size={24} />
          <span>Home</span>
        </Link>
        <Link
          to={isAuthenticated ? "/wishlist" : "/login"}
          className={`navbar-bottom-nav-item ${
            activeMenu === "wishlist" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("wishlist")}
        >
          <Heart size={24} />
          <span>Wishlist</span>
        </Link>
        <Link
          to={isAuthenticated ? "/orders" : "/login"}
          className={`navbar-bottom-nav-item ${
            activeMenu === "orders" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("orders")}
        >
          <FileText size={24} />
          <span>Orders</span>
        </Link>
        <Link
          to={isAuthenticated ? "/dashboard" : "/login"}
          className={`navbar-bottom-nav-item ${
            activeMenu === "dashboard" ? "active" : ""
          }`}
          onClick={() => this.handleMenuClick("dashboard")}
        >
          <User size={24} />
          <span>Profile</span>
        </Link>
      </div>
    );
  }

  render() {
    const { isMobile } = this.state;

    return (
      <>
        <nav className="navbar">
          {isMobile ? this.renderMobileNavbar() : this.renderDesktopNavbar()}
          {isMobile && this.renderMobileSearchBar()}
          {isMobile && this.renderMobileMenu()}
        </nav>

        {isMobile && this.renderBottomNavbar()}
      </>
    );
  }
}

export default Navbar;
