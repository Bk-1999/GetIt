import React from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { Heart, ShoppingCart, Search } from "lucide-react";
import axios from "axios";
import "./ProductListPage.css";

const API_URL = "https://getitorders.onrender.com";

const SAMPLE_PRODUCTS = [
  // Vegetables (4 items)
  {
    id: 1,
    name: "Fresh Tomatoes",
    description: "Organic, locally sourced tomatoes",
    price: 2.99,
    image:
      "https://images.unsplash.com/photo-1631292171396-26a654f51c48?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjB8fGZyZXNoJTIwdG9tYXRvfGVufDB8fDB8fHww",
    category: "Vegetables",
    quantity: "500",
    unit: "g",
  },
  {
    id: 2,
    name: "Spinach",
    description: "Fresh and crisp organic spinach leaves",
    price: 2.49,
    image:
      "https://media.istockphoto.com/id/522189977/photo/spinach.webp?a=1&b=1&s=612x612&w=0&k=20&c=aN5pDyxog0ItLl6WKMfqLkKWazxOKVLmc3loDI2_Fow=",
    category: "Vegetables",
    quantity: "250",
    unit: "g",
  },
  {
    id: 3,
    name: "Bell Peppers",
    description: "Colorful bell peppers, perfect for salads and cooking",
    price: 3.29,
    image:
      "https://media.istockphoto.com/id/897503508/photo/colorful-paprika-background.webp?a=1&b=1&s=612x612&w=0&k=20&c=0K4IqkBCHm8cOjrFU2DFfAcEzQ7aOCdnXHV6iOftcw4=",
    category: "Vegetables",
    quantity: "3",
    unit: "pcs",
  },
  {
    id: 4,
    name: "Carrots",
    description: "Sweet and crunchy organic carrots",
    price: 1.99,
    image:
      "https://images.unsplash.com/photo-1445282768818-728615cc910a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MjN8fENhcnJvdHN8ZW58MHx8MHx8fDA%3D",
    category: "Vegetables",
    quantity: "1",
    unit: "kg",
  },

  // Fruits (4 items)
  {
    id: 5,
    name: "Fresh Apples",
    description: "Sweet and crispy red apples",
    price: 1.99,
    image:
      "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    category: "Fruits",
    quantity: "1",
    unit: "kg",
  },
  {
    id: 6,
    name: "Bananas",
    description: "Perfectly ripe organic bananas",
    price: 2.49,
    image:
      "https://images.unsplash.com/photo-1649474323537-7010fdd4bda8?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MzZ8fGZydWl0JTIwQmFuYW5hc3xlbnwwfHwwfHx8MA%3D%3D",
    category: "Fruits",
    quantity: "1",
    unit: "bunch",
  },
  {
    id: 7,
    name: "Strawberries",
    description: "Juicy and sweet fresh strawberries",
    price: 3.99,
    image:
      "https://images.unsplash.com/photo-1637916997616-c7002699b86a?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8NjR8fFN0cmF3YmVycmllc3xlbnwwfHwwfHx8MA%3D%3D",
    category: "Fruits",
    quantity: "250",
    unit: "g",
  },
  {
    id: 8,
    name: "Grapes",
    description: "Seedless green grapes, fresh from the farm",
    price: 4.49,
    image:
      "https://media.istockphoto.com/id/183217648/photo/bunch-of-different-types-of-fresh-grapes.webp?a=1&b=1&s=612x612&w=0&k=20&c=WohCKCfi_CcJFYjVfAU1Y-81ARl08BoWXWmzUWkJ2Xk=",
    category: "Fruits",
    quantity: "500",
    unit: "g",
  },

  // Dairy (4 items)
  {
    id: 9,
    name: "Organic Milk",
    description: "Farm-fresh organic whole milk",
    price: 4.99,
    image:
      "https://images.unsplash.com/photo-1550583724-b2692b85b150?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    category: "Dairy",
    quantity: "1",
    unit: "gallon",
  },
  {
    id: 10,
    name: "Cheddar Cheese",
    description: "Aged cheddar cheese, perfect for sandwiches",
    price: 5.49,
    image:
      "https://media.istockphoto.com/id/120990404/photo/different-types-of-cheese-bread-and-tomatoes.webp?a=1&b=1&s=612x612&w=0&k=20&c=JSGOUrWmUNWbHxl-M3mylGz_B7ME2ZO-dCqwmKjln-U=",
    category: "Dairy",
    quantity: "250",
    unit: "g",
  },
  {
    id: 11,
    name: "Greek Yogurt",
    description: "Creamy Greek yogurt, high in protein",
    price: 3.79,
    image:
      "https://images.unsplash.com/photo-1563282397-ce3677ef7fca?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTR8fFlvZ3VydHxlbnwwfHwwfHx8MA%3D%3D",
    category: "Dairy",
    quantity: "500",
    unit: "g",
  },
  {
    id: 12,
    name: "Butter",
    description: "Pure unsalted butter from grass-fed cows",
    price: 4.29,
    image:
      "https://media.istockphoto.com/id/1338222224/photo/butter-blocks-and-pieces-on-wooden-table-copy-space.webp?a=1&b=1&s=612x612&w=0&k=20&c=qedPsixhzImmB5Df7SyA8qV0lh1v4c-PhTU-F49dP8s=",
    category: "Dairy",
    quantity: "250",
    unit: "g",
  },

  // Bakery (4 items)
  {
    id: 13,
    name: "Whole Wheat Bread",
    description: "Freshly baked whole wheat bread",
    price: 3.49,
    image:
      "https://images.unsplash.com/photo-1509440159596-0249088772ff?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    category: "Bakery",
    quantity: "1",
    unit: "loaf",
  },
  {
    id: 14,
    name: "Croissants",
    description: "Buttery and flaky French croissants",
    price: 4.99,
    image:
      "https://images.unsplash.com/photo-1710220988376-16dbd51fd1de?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fENyb2lzc2FudHN8ZW58MHx8MHx8fDA%3D",
    category: "Bakery",
    quantity: "4",
    unit: "pcs",
  },
  {
    id: 15,
    name: "Chocolate Muffins",
    description: "Moist chocolate muffins with chocolate chips",
    price: 5.49,
    image:
      "https://images.unsplash.com/photo-1670842587191-ed85f53670c9?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8MTB8fENob2NvbGF0ZSUyME11ZmZpbnMlMjB0byUyMGFkZCUyMGluJTIwYSUyMHdlYnNpdGV8ZW58MHx8MHx8fDA%3D",
    category: "Bakery",
    quantity: "6",
    unit: "pcs",
  },
  {
    id: 16,
    name: "Bagels",
    description: "Freshly baked New York style bagels",
    price: 4.29,
    image:
      "https://images.unsplash.com/photo-1687175452217-e4f8e523b5b5?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxzZWFyY2h8M3x8QmFnZWxzfGVufDB8fDB8fHww",
    category: "Bakery",
    quantity: "5",
    unit: "pcs",
  },

  // Beverages (4 items)
  {
    id: 17,
    name: "Orange Juice",
    description: "Freshly squeezed orange juice",
    price: 3.99,
    image:
      "https://images.unsplash.com/photo-1613478223719-2ab802602423?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    category: "Beverages",
    quantity: "1",
    unit: "L",
  },
  {
    id: 18,
    name: "Sparkling Water",
    description: "Refreshing carbonated spring water",
    price: 1.99,
    image:
      "https://media.istockphoto.com/id/157377709/photo/glass-of-sparkling-water-on-table.webp?a=1&b=1&s=612x612&w=0&k=20&c=QGTQ0Cjy_g9wOa30Mg_30tkaS6jH9zk4N8gtJEW183c=",
    category: "Beverages",
    quantity: "750",
    unit: "ml",
  },
  {
    id: 19,
    name: "Green Tea",
    description: "Organic green tea, rich in antioxidants",
    price: 4.49,
    image:
      "https://media.istockphoto.com/id/479730217/photo/black-and-green-tea.webp?a=1&b=1&s=612x612&w=0&k=20&c=CR7lHzypLdP43pvS3L41zXHNFnNzCfQomAiEdbTMq6w=",
    category: "Beverages",
    quantity: "20",
    unit: "bags",
  },
  {
    id: 20,
    name: "Coffee Beans",
    description: "Premium roasted arabica coffee beans",
    price: 7.99,
    image:
      "https://media.istockphoto.com/id/157528129/photo/mug-on-plate-filled-with-coffee-surrounded-by-coffee-beans.webp?a=1&b=1&s=612x612&w=0&k=20&c=wE1SNpr5nhYMPM-7viB9_akkTeXmZitx-9f39sHa9bU=",
    category: "Beverages",
    quantity: "250",
    unit: "g",
  },

  // Snacks (4 items)
  {
    id: 21,
    name: "Potato Chips",
    description: "Crispy salted potato chips",
    price: 2.49,
    image:
      "https://images.unsplash.com/photo-1566478989037-eec170784d0b?ixlib=rb-1.2.1&auto=format&fit=crop&w=800&q=80",
    category: "Snacks",
    quantity: "200",
    unit: "g",
  },
  {
    id: 22,
    name: "Mixed Nuts",
    description: "Assorted roasted nuts with no added salt",
    price: 5.99,
    image:
      "https://media.istockphoto.com/id/1192503671/photo/trail-mix-nuts.webp?a=1&b=1&s=612x612&w=0&k=20&c=jCcZhH2wQqMhARbEtXVH9UW0aCNlypHvnYheV2GqozA=",
    category: "Snacks",
    quantity: "300",
    unit: "g",
  },
  {
    id: 23,
    name: "Chocolate Bar",
    description: "Dark chocolate with 70% cocoa content",
    price: 3.29,
    image:
      "https://media.istockphoto.com/id/1276645382/photo/chocolate-assortment-background-top-view-of-different-kinds-of-chocolate.webp?a=1&b=1&s=612x612&w=0&k=20&c=6dlz_FpuIBFgvo9f8rtNQkzMcbdPT1ALIHEr8lhc6j0=",
    category: "Snacks",
    quantity: "100",
    unit: "g",
  },
  {
    id: 24,
    name: "Popcorn",
    description: "Lightly salted microwave popcorn",
    price: 2.99,
    image:
      "https://media.istockphoto.com/id/1097126662/photo/a-wooden-bowl-of-salted-popcorn-at-the-old-wooden-table-dark-background-selective-focus.webp?a=1&b=1&s=612x612&w=0&k=20&c=r59WwLlLDnRHVuJ-oWR0wlrCkN_Arbr-27po41x9WEU=",
    category: "Snacks",
    quantity: "3",
    unit: "bags",
  },
];

const CATEGORIES = [
  "All",
  "Vegetables",
  "Fruits",
  "Dairy",
  "Bakery",
  "Beverages",
  "Snacks",
];

class ProductListPage extends React.Component {
  state = {
    selectedCategory: "All",
    showNotification: false,
    notificationMessage: "",
    isAddingToCart: false,
    loadingProductIds: [],
    isTogglingWishlist: false,
    wishlistItems: [],
    error: null,
    searchQuery: "",
  };

  notificationTimer = null;

  componentDidMount() {
    this.fetchWishlistItems();

    window.addEventListener("productSearch", this.handleSearchEvent);

    const urlParams = new URLSearchParams(window.location.search);
    const query = urlParams.get("search");
    if (query) {
      this.setState({ searchQuery: query });
    }
  }

  componentWillUnmount() {
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }

    window.removeEventListener("productSearch", this.handleSearchEvent);
  }

  // Handle search event from Navbar
  handleSearchEvent = (event) => {
    if (event.detail && event.detail.query !== undefined) {
      this.setState({
        searchQuery: event.detail.query,
        selectedCategory: "All",
      });
    }
  };

  // Handle local search input change
  handleSearchInputChange = (e) => {
    this.setState({ searchQuery: e.target.value });
  };

  // Clear search
  clearSearch = () => {
    this.setState({ searchQuery: "" });
  };

  // Set selected category
  setSelectedCategory = (category) => {
    this.setState({ selectedCategory: category });
  };

  addToCart = (product) => {
    const token = localStorage.getItem("token");

    if (!token) {
      localStorage.setItem("pendingCartItem", JSON.stringify(product));
      window.location.href = "/login";
      return;
    }

    this.setState((prevState) => ({
      loadingProductIds: [...prevState.loadingProductIds, product.id],
    }));

    const payload = {
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: product.quantity,
      unit: product.unit,
    };

    console.log("Sending payload to API:", payload);

    fetch(`${API_URL}/api/cart`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-auth-token": token,
      },
      body: JSON.stringify(payload),
    })
      .then((response) => {
        if (!response.ok) {
          return response.text().then((text) => {
            throw new Error(
              `HTTP error! Status: ${response.status}, Body: ${text}`
            );
          });
        }
        return response.json();
      })
      .then((data) => {
        console.log("API Response:", data);
        this.showNotification(product.name + " added to cart!");

        this.setState((prevState) => ({
          loadingProductIds: prevState.loadingProductIds.filter(
            (id) => id !== product.id
          ),
        }));
        window.dispatchEvent(new Event("cartUpdated"));
      })
      .catch((error) => {
        console.error("Error details:", error);
        this.setState((prevState) => ({
          error: "Failed to add product to cart. " + error.message,

          loadingProductIds: prevState.loadingProductIds.filter(
            (id) => id !== product.id
          ),
        }));
      });
  };

  // Toggle wishlist status
  toggleWishlist = (product) => {
    const token = localStorage.getItem("token");

    // Check if user is logged in, if not redirect to login
    if (!token) {
      window.location.href = "/login";
      return;
    }

    this.setState({ isTogglingWishlist: true });

    const isInWishlist = this.state.wishlistItems.some(
      (item) => Number(item.productId) === Number(product.id)
    );

    console.log("Product:", product);
    console.log("Is in wishlist:", isInWishlist);
    console.log("Wishlist items:", this.state.wishlistItems);

    const payload = {
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      category: product.category,
      quantity: product.quantity,
      unit: product.unit,
    };

    console.log("Token present:", !!token);
    console.log("Payload being sent:", payload);

    const method = isInWishlist ? "DELETE" : "POST";
    const endpoint = isInWishlist
      ? `${API_URL}/api/wishlist/${product.id}`
      : `${API_URL}/api/wishlist`;

    console.log(`Making ${method} request to ${endpoint}`);

    const headers = {
      "Content-Type": "application/json",
      "x-auth-token": token,
    };

    fetch(endpoint, {
      method: method,
      headers: headers,
      body: method === "POST" ? JSON.stringify(payload) : undefined,
    })
      .then((response) => {
        console.log("Response status:", response.status);

        return response.text().then((text) => {
          console.log("Raw response:", text);

          if (!response.ok) {
            throw new Error(
              `HTTP error! Status: ${response.status}, Body: ${text}`
            );
          }

          try {
            return JSON.parse(text);
          } catch (e) {
            console.warn("Could not parse response as JSON:", e);
            return { message: text };
          }
        });
      })
      .then((data) => {
        console.log("API Response:", data);
        if (Array.isArray(data)) {
          this.setState({
            wishlistItems: data,
            isTogglingWishlist: false,
          });
        } else {
          console.warn("Response was not an array as expected:", data);
          this.fetchWishlistItems();
          this.setState({ isTogglingWishlist: false });
        }

        const message = isInWishlist
          ? `${product.name} removed from wishlist!`
          : `${product.name} added to wishlist!`;
        this.showNotification(message);
      })
      .catch((error) => {
        console.error("Error details:", error);
        this.fetchWishlistItems();
        this.setState({
          error: "Failed to update wishlist. " + error.message,
          isTogglingWishlist: false,
        });
      });
  };

  fetchWishlistItems = async () => {
    const token = localStorage.getItem("token");
    if (!token) return;

    try {
      console.log(
        "Fetching wishlist with token:",
        token ? "Token exists" : "No token"
      );

      const response = await fetch(`${API_URL}/api/wishlist`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          "x-auth-token": token,
        },
      });

      console.log("Wishlist fetch response status:", response.status);

      if (response.ok) {
        const data = await response.json();
        console.log("Wishlist data received:", data);
        this.setState({ wishlistItems: data });
      } else {
        const errorText = await response.text();
        console.error("Error fetching wishlist:", response.status, errorText);
      }
    } catch (error) {
      console.error("Exception fetching wishlist:", error);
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
    // Clear existing timer if it exists
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }

    // Set new timer
    this.notificationTimer = setTimeout(() => {
      this.setState({ showNotification: false });
    }, 3000);
  };

  // Render category filter buttons
  renderCategoryFilter() {
    return (
      <div className="category-filter">
        {CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => this.setSelectedCategory(category)}
            className={this.state.selectedCategory === category ? "active" : ""}
          >
            {category}
          </button>
        ))}
      </div>
    );
  }

  renderSearchBar() {
    return (
      <div className="product-search-container">
        <div className="product-search-input-wrapper">
          <input
            type="text"
            placeholder="Search products..."
            value={this.state.searchQuery}
            onChange={this.handleSearchInputChange}
            className="product-search-input"
          />
          {this.state.searchQuery && (
            <button
              className="product-search-clear"
              onClick={this.clearSearch}
              aria-label="Clear search"
            >
              &times;
            </button>
          )}
        </div>
        <button className="product-search-button">
          <Search size={18} />
        </button>
      </div>
    );
  }

  // Check if product is in wishlist
  isInWishlist(productId) {
    return this.state.wishlistItems.some(
      (item) => Number(item.productId) === Number(productId)
    );
  }

  // Render individual product card
  renderProductItem(product) {
    const { loadingProductIds, isTogglingWishlist } = this.state;
    const isInWishlist = this.isInWishlist(product.id);
    const isAddingToCart = loadingProductIds.includes(product.id);

    return (
      <div className="product-card" key={product.id}>
        <div className="product-image">
          <img src={product.image} alt={product.name} />
          <button
            className={`wishlist-button ${isInWishlist ? "active" : ""}`}
            onClick={(e) => {
              e.preventDefault();
              this.toggleWishlist(product);
            }}
            disabled={isTogglingWishlist}
          >
            <Heart
              className="wishlist-icon"
              fill={isInWishlist ? "#f97316" : "none"}
              color={isInWishlist ? "#f97316" : "#6b7280"}
              size={20}
            />
          </button>
        </div>
        <div className="product-details">
          <div className="product-header">
            <div>
              <h3>{product.name}</h3>
              <p className="category">{product.category}</p>
            </div>
            <div className="quantity-badge">
              <span>
                {product.quantity} {product.unit}
              </span>
            </div>
          </div>
          <p className="description">{product.description}</p>
          <div className="product-footer">
            <span className="price">${product.price.toFixed(2)}</span>
            <button
              onClick={(e) => {
                e.preventDefault();
                this.addToCart(product);
              }}
              disabled={isAddingToCart}
              className="add-to-cart-btn"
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
  }

  // Render empty state (no products found)
  renderEmptyState() {
    return (
      <div className="empty-products-state">
        <div className="empty-products-icon">
          <Search size={40} />
        </div>
        <h2>No products found</h2>
        <p>
          We couldn't find any products matching "{this.state.searchQuery}". Try
          a different search term or browse our categories.
        </p>
        <button className="clear-search-btn" onClick={this.clearSearch}>
          Clear Search
        </button>
      </div>
    );
  }

  // Render notification
  renderNotification() {
    const { showNotification, notificationMessage } = this.state;

    if (!showNotification || !notificationMessage) return null;

    return (
      <div className="cart-notification">
        <span>{notificationMessage}</span>
      </div>
    );
  }

  render() {
    const { error, searchQuery, selectedCategory } = this.state;

    // First filter by category
    const categoryFilteredProducts =
      selectedCategory === "All"
        ? SAMPLE_PRODUCTS
        : SAMPLE_PRODUCTS.filter(
            (product) => product.category === selectedCategory
          );

    // Then filter by search query
    const filteredProducts = searchQuery
      ? categoryFilteredProducts.filter((product) => {
          const query = searchQuery.toLowerCase();
          return (
            product.name.toLowerCase().includes(query) ||
            product.description.toLowerCase().includes(query) ||
            product.category.toLowerCase().includes(query)
          );
        })
      : categoryFilteredProducts;

    const hasProducts = filteredProducts.length > 0;

    return (
      <>
        <Navbar />
        <div className="app">
          <div className="product-list-container">
            <div className="header">
              <h1>Fresh Groceries</h1>
              <p>Delivery by people on the move</p>
            </div>

            {error && <div className="error-message">{error}</div>}

            {/* Mobile search bar */}

            {searchQuery && (
              <div className="search-results-status">
                {hasProducts ? (
                  <p>
                    Showing {filteredProducts.length} results for "{searchQuery}
                    "
                  </p>
                ) : (
                  <p>No results found for "{searchQuery}"</p>
                )}
                <button
                  className="clear-search-link"
                  onClick={this.clearSearch}
                >
                  Clear search
                </button>
              </div>
            )}

            {this.renderCategoryFilter()}

            {/* Show products or empty state */}
            {hasProducts ? (
              <div className="products-grid">
                {filteredProducts.map((product) =>
                  this.renderProductItem(product)
                )}
              </div>
            ) : (
              this.renderEmptyState()
            )}

            {this.renderNotification()}
          </div>
        </div>
        <Footer />
      </>
    );
  }
}

export default ProductListPage;
