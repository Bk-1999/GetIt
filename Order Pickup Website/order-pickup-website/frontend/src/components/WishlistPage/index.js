import React from "react";
import { Link } from "react-router-dom";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { Heart, ShoppingCart } from "lucide-react";
import "./index.css";

const API_URL = "https://getitorders.onrender.com";

class WishlistPage extends React.Component {
  state = {
    wishlistItems: [],
    isLoading: true,
    isRemovingItem: false,
    isAddingToCart: false,
    showNotification: false,
    notificationMessage: "",
    error: null,
  };

  notificationTimer = null;

  componentDidMount() {
    this.fetchWishlistItems();
  }

  componentWillUnmount() {
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }
  }

  fetchWishlistItems = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    try {
      this.setState({ isLoading: true });

      console.log("Fetching wishlist items...");
      const response = await fetch(`${API_URL}/api/wishlist`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
      });

      console.log("Wishlist response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log("Wishlist items received:", data);

      this.setState({
        wishlistItems: data,
        isLoading: false,
      });
    } catch (error) {
      console.error("Error fetching wishlist:", error);
      this.setState({
        error: "Could not load wishlist items. Please try again.",
        isLoading: false,
      });
    }
  };

  // Remove item from wishlist
  removeFromWishlist = async (productId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    this.setState({ isRemovingItem: true });

    try {
      console.log(`Removing item ${productId} from wishlist`);
      const response = await fetch(`${API_URL}/api/wishlist/${productId}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
      });

      console.log("Remove response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      const removedItem = this.state.wishlistItems.find(
        (item) => item.productId === productId
      );
      const itemName = removedItem ? removedItem.name : "Item";

      this.setState({
        wishlistItems: data,
        isRemovingItem: false,
      });

      this.showNotification(`${itemName} removed from wishlist!`);
    } catch (error) {
      console.error("Error removing from wishlist:", error);
      this.setState({
        error: "Could not remove item from wishlist. Please try again.",
        isRemovingItem: false,
      });
    }
  };

  // Add to cart from wishlist
  addToCart = async (product) => {
    const token = localStorage.getItem("token");

    if (!token) {
      window.location.href = "/login";
      return;
    }

    this.setState({ isAddingToCart: true });

    const payload = {
      productId: product.productId,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: product.quantity,
      unit: product.unit,
    };

    try {
      console.log("Adding item to cart:", payload);
      const response = await fetch(`${API_URL}/api/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
        body: JSON.stringify(payload),
      });

      console.log("Add to cart response status:", response.status);

      if (!response.ok) {
        const errorText = await response.text();
        console.error("Error response:", errorText);
        throw new Error(`Error ${response.status}: ${errorText}`);
      }

      await response.json();
      this.setState({ isAddingToCart: false });

      // Show notification
      this.showNotification(`${product.name} added to cart!`);

      // Update cart counter
      window.dispatchEvent(new Event("cartUpdated"));
    } catch (error) {
      console.error("Error adding to cart:", error);
      this.setState({
        error: "Could not add item to cart. Please try again.",
        isAddingToCart: false,
      });
    }
  };

  // Show notification
  showNotification = (message) => {
    this.setState({
      showNotification: true,
      notificationMessage: message,
    });

    this.hideNotificationAfterDelay();
  };

  // Hide notification after delay
  hideNotificationAfterDelay = () => {
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }

    // Set new timer
    this.notificationTimer = setTimeout(() => {
      this.setState({ showNotification: false });
    }, 3000);
  };

  renderWishlistItem = (item) => {
    const { isRemovingItem, isAddingToCart } = this.state;

    return (
      <div className="wishlist-card" key={item.productId}>
        <div className="wishlist-image">
          <img src={item.image} alt={item.name} />
          <button
            className="wishlist-button active"
            onClick={() => this.removeFromWishlist(item.productId)}
            disabled={isRemovingItem}
          >
            <Heart
              className="wishlist-icon"
              fill="#f97316"
              color="#f97316"
              size={20}
            />
          </button>
        </div>
        <div className="wishlist-details">
          <div className="wishlist-header-info">
            <div className="wishlist-title">
              <h3>{item.name}</h3>
              <p className="wishlist-category">{item.category}</p>
            </div>
            <div className="wishlist-quantity-badge">
              <span>
                {item.quantity} {item.unit}
              </span>
            </div>
          </div>
          <p className="wishlist-description">
            {item.description ||
              `Premium ${item.category.toLowerCase()} product for your daily needs.`}
          </p>
          <div className="wishlist-footer">
            <span className="wishlist-price">
              ${Number(item.price).toFixed(2)}
            </span>
            <button
              className="wishlist-add-to-cart"
              onClick={() => this.addToCart(item)}
              disabled={isAddingToCart}
            >
              {isAddingToCart ? (
                "Adding..."
              ) : (
                <>
                  <ShoppingCart size={16} />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Render notification
  renderNotification() {
    const { showNotification, notificationMessage } = this.state;

    if (!showNotification || !notificationMessage) return null;

    return (
      <div className="wishlist-notification">
        <span>{notificationMessage}</span>
      </div>
    );
  }

  // Render empty wishlist message
  renderEmptyWishlist() {
    return (
      <div className="wishlist-empty">
        <h3>Your wishlist is empty</h3>
        <p>Save your favorite items to buy them later</p>
        <Link to="/" className="wishlist-continue-shopping">
          Continue Shopping
        </Link>
      </div>
    );
  }

  render() {
    const { wishlistItems, isLoading, error } = this.state;

    return (
      <>
        <Navbar />
        <div className="app">
          <div className="main-wishlist-container">
            <div className="wishlist-header">
              <div>
                <h1>My Wishlist</h1>
                <p>Items you've saved for later</p>
              </div>
            </div>

            {error && <div className="error-message">{error}</div>}

            {isLoading ? (
              <div className="wishlist-loading">
                <p>Loading your wishlist...</p>
              </div>
            ) : wishlistItems.length === 0 ? (
              this.renderEmptyWishlist()
            ) : (
              <div className="wishlist-grid">
                {wishlistItems.map(this.renderWishlistItem)}
              </div>
            )}

            {this.renderNotification()}
          </div>
        </div>
        <Footer />
      </>
    );
  }
}

export default WishlistPage;
