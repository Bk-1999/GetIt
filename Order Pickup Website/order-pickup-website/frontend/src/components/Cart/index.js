import React from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import {
  X,
  ShoppingBag,
  CreditCard,
  Truck,
  Star,
  Clock,
  MapPin,
  Check,
  Calendar,
  ChevronLeft,
  User,
  Package,
  AlertTriangle,
} from "lucide-react";
import "./index.css";

const API_URL = "https://getitorders.onrender.com";

// Dummy delivery partner data
const DELIVERY_PARTNERS = [
  {
    id: 1,
    uniqueId: "GET-7421",
    name: "Raj Kumar",
    rating: 4.8,
    deliveries: 250,
    image: "https://randomuser.me/api/portraits/men/32.jpg",
    location: { lat: 40.7589, lng: -73.9851 },
    distanceKm: 1.2,
  },
  {
    id: 2,
    uniqueId: "GET-5834",
    name: "Priya Singh",
    rating: 4.9,
    deliveries: 320,
    image: "https://randomuser.me/api/portraits/women/44.jpg",
    location: { lat: 40.7505, lng: -73.9934 },
    distanceKm: 0.8,
  },
  {
    id: 3,
    uniqueId: "GET-9021",
    name: "Arun Nair",
    rating: 4.7,
    deliveries: 180,
    image: "https://randomuser.me/api/portraits/men/62.jpg",
    location: { lat: 40.7282, lng: -73.7949 },
    distanceKm: 1.5,
  },
  {
    id: 4,
    uniqueId: "GET-3142",
    name: "Anjali Patel",
    rating: 4.8,
    deliveries: 190,
    image: "https://randomuser.me/api/portraits/women/33.jpg",
    location: { lat: 40.6892, lng: -74.0445 },
    distanceKm: 0.6,
  },
  {
    id: 5,
    uniqueId: "GET-6759",
    name: "Lakshman Raj",
    rating: 4.7,
    deliveries: 220,
    image: "https://randomuser.me/api/portraits/men/22.jpg",
    location: { lat: 40.7831, lng: -73.9712 },
    distanceKm: 1.1,
  },
  {
    id: 6,
    uniqueId: "GET-8435",
    name: "Alex Johnson",
    rating: 4.8,
    deliveries: 250,
    image: "https://randomuser.me/api/portraits/men/75.jpg",
    location: { lat: 40.742, lng: -74.0059 },
    distanceKm: 1.2,
  },
  {
    id: 7,
    uniqueId: "GET-2906",
    name: "Emma Wilson",
    rating: 4.7,
    deliveries: 210,
    image: "https://randomuser.me/api/portraits/women/63.jpg",
    location: { lat: 40.7614, lng: -73.9776 },
    distanceKm: 0.9,
  },
  {
    id: 8,
    uniqueId: "GET-4517",
    name: "David Chen",
    rating: 4.9,
    deliveries: 285,
    image: "https://randomuser.me/api/portraits/men/52.jpg",
    location: { lat: 40.7505, lng: -73.9934 },
    distanceKm: 0.7,
  },
  {
    id: 9,
    uniqueId: "GET-7628",
    name: "Sarah Miller",
    rating: 4.8,
    deliveries: 195,
    image: "https://randomuser.me/api/portraits/women/22.jpg",
    location: { lat: 40.7282, lng: -73.7949 },
    distanceKm: 1.3,
  },
];

// Store location (for demo purposes)
const STORE_LOCATIONS = {
  NewYork: { lat: 40.7128, lng: -74.006 },
};

const MAP_IMAGES = {
  NewYork:
    "https://gisgeography.com/wp-content/uploads/2020/06/New-York-City-Road-Map-1265x978.jpg",
};

class ImprovedCartPage extends React.Component {
  state = {
    cartItems: [],
    isCheckingOut: false,
    paymentMethod: "card",
    isProcessingPayment: false,
    paymentComplete: false,
    orderConfirmation: null,
    shippingInfo: {
      fullName: "",
      address: "",
      city: "",
      postalCode: "",
      phone: "",
    },
    paymentInfo: {
      cardNumber: "",
      expiryDate: "",
      cvv: "",
      cardholderName: "",
    },
    loading: true,
    error: null,

    // Delivery-related state
    availableDeliveryPartners: [],
    assignedDeliveryPartner: null,
    estimatedDeliveryTime: null,
    confidenceMeter: 0,
    deliveryPartnerSearching: false,
    deliveryPartnerAssigned: false,

    // For countdown timer
    partnerAssignmentTime: null,
    assignmentCountdown: null,
    countdownInterval: null,
    currentStep: "cart",

    // Card validation states
    cardNumberValid: null,
    cardExpiryValid: null,
    cardCvvValid: null,
    cardNameValid: null,

    // Map related state
    mapLoaded: false,
    hoveredPartner: null,
    userLocation: { lat: 13.0327, lng: 80.18 },
    currentCity: "Chennai",
    mapInitialized: false,

    // Delivery success notification
    deliverySuccess: false,

    // Delivery processing
    deliveryProcessing: false,
    deliveryEstimateCountdown: null,
    deliveryCountdownInterval: null,

    // Orders history
    orders: [],
    showOrderHistory: false,
  };

  componentDidMount() {
    // Check if user is logged in
    const token = localStorage.getItem("token");
    if (!token) {
      this.loadSampleCartItems();
      return;
    }

    // Load cart items when component mounts
    this.loadCartItems();

    // Listen for cart updates from other components
    window.addEventListener("cartUpdated", this.loadCartItems);

    // Load Google Maps script
    this.loadGoogleMapsScript();

    // Get user's location if available
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          this.setState({
            userLocation: {
              lat: 40.7128,
              lng: -74.006,
            },
          });
        },
        (error) => {
          console.error("Error getting location:", error);
        }
      );
    }

    this.alwaysAssignDifferentPartner = true;
    // Load any existing orders from localStorage
    this.loadOrderHistory();
  }

  componentWillUnmount() {
    // Remove event listener when component unmounts
    window.removeEventListener("cartUpdated", this.loadCartItems);

    // Clear any active intervals
    if (this.state.countdownInterval) {
      clearInterval(this.state.countdownInterval);
    }

    if (this.state.deliveryCountdownInterval) {
      clearInterval(this.state.deliveryCountdownInterval);
    }
  }

  // Load sample cart items for demo
  loadSampleCartItems = () => {
    const sampleItems = [
      {
        productId: 1,
        name: "Cheddar Cheese",
        category: "Dairy",
        quantity: "250",
        unit: "g",
        price: 5.49,
        cartQuantity: 1,
        image:
          "https://res.cloudinary.com/doomsday/image/upload/v1627395813/samples/food/cheese.jpg",
      },
      {
        productId: 2,
        name: "Organic Apples",
        category: "Fruits",
        quantity: "500",
        unit: "g",
        price: 3.99,
        cartQuantity: 2,
        image:
          "https://res.cloudinary.com/doomsday/image/upload/v1627395794/samples/food/apples.jpg",
      },
    ];

    this.setState({
      cartItems: sampleItems,
      loading: false,
    });
  };

  // Load order history from localStorage
  loadOrderHistory = () => {
    const savedOrders = localStorage.getItem("orderHistory");
    if (savedOrders) {
      try {
        const orders = JSON.parse(savedOrders);
        this.setState({ orders });
      } catch (error) {
        console.error("Error parsing order history:", error);
      }
    }
  };

  // Save order to history
  saveOrderToHistory = (order) => {
    const { orders } = this.state;
    const updatedOrders = [...orders, order];

    this.setState({ orders: updatedOrders }, () => {
      localStorage.setItem("orderHistory", JSON.stringify(updatedOrders));
    });
  };

  // Toggle order history display
  toggleOrderHistory = () => {
    this.setState((prevState) => ({
      showOrderHistory: !prevState.showOrderHistory,
    }));
  };

  // Load Google Maps API
  loadGoogleMapsScript = () => {
    console.log("Loading Google Maps script...");
    setTimeout(() => {
      this.setState({ mapLoaded: true }, () => {
        if (this.state.currentStep === "delivery") {
          this.initializeMap();
        }
      });
    }, 1000);
  };

  // Initialize map
  initializeMap = () => {
    console.log("Initializing map...");

    // For this demo, we'll simulate the map being initialized
    this.setState({ mapInitialized: true });

    // Find nearby delivery partners
    this.findDeliveryPartners();
  };

  // Change user location & current city
  changeUserLocation = (city) => {
    this.setState(
      {
        userLocation: STORE_LOCATIONS[city],
        currentCity: city,
        // Reset delivery partners when changing location
        availableDeliveryPartners: [],
        assignedDeliveryPartner: null,
        deliveryPartnerAssigned: false,
        deliveryPartnerSearching: false,
      },
      () => {
        // Re-initialize the map with new location
        if (this.state.mapInitialized) {
          this.findDeliveryPartners();
        }
      }
    );
  };

  // Load cart items from API
  loadCartItems = () => {
    try {
      this.setState({ loading: true });

      // Get token
      const token = localStorage.getItem("token");

      // If no token, redirect to login
      if (!token) {
        // For demo purposes, we'll load sample data instead
        this.loadSampleCartItems();
        return;
      }

      // Fetch cart from API with updated URL
      fetch(`${API_URL}/api/cart`, {
        headers: {
          "x-auth-token": token,
        },
      })
        .then((response) => {
          if (!response.ok) {
            throw new Error("Failed to fetch cart");
          }
          return response.json();
        })
        .then((data) => {
          this.setState({ cartItems: data, loading: false });
        })
        .catch((error) => {
          console.error("Error fetching cart:", error);
          this.setState({
            error: "Failed to load cart",
            loading: false,
          });
          // For demo, load sample items if API fails
          this.loadSampleCartItems();
        });
    } catch (error) {
      console.error("Error loading cart:", error);
      this.setState({
        error: "Failed to load cart. Please try again.",
        loading: false,
      });
      // For demo, load sample items if API fails
      this.loadSampleCartItems();
    }
  };

  // Remove from cart
  removeFromCart = (productId) => {
    const token = localStorage.getItem("token");

    if (!token) {
      // For demo purposes, we'll just update the state directly
      this.setState((prevState) => ({
        cartItems: prevState.cartItems.filter(
          (item) => item.productId !== productId
        ),
      }));
      return;
    }

    // Show loading state
    this.setState({ isRemovingItem: true });

    // API call to remove item with updated URL
    fetch(`${API_URL}/api/cart/${productId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "x-auth-token": token,
      },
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
        this.setState({
          cartItems: data,
          isRemovingItem: false,
          error: null,
        });

        // Dispatch event for cart updates
        window.dispatchEvent(new Event("cartUpdated"));
      })
      .catch((error) => {
        console.error("Error removing item from cart:", error);
        this.setState({
          error: "Failed to remove item from cart. Please try again.",
          isRemovingItem: false,
        });

        // For demo, update state directly if API fails
        this.setState((prevState) => ({
          cartItems: prevState.cartItems.filter(
            (item) => item.productId !== productId
          ),
        }));
      });
  };

  // Update quantity
  updateQuantity = (productId, newQuantity) => {
    // Ensure quantity is at least 1
    if (newQuantity < 1) newQuantity = 1;

    const token = localStorage.getItem("token");

    if (!token) {
      // For demo purposes, update state directly
      this.setState((prevState) => ({
        cartItems: prevState.cartItems.map((item) =>
          item.productId === productId
            ? { ...item, cartQuantity: newQuantity }
            : item
        ),
      }));
      return;
    }

    // API call to update quantity with updated URL
    fetch(`${API_URL}/api/cart/${productId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-auth-token": token,
      },
      body: JSON.stringify({
        cartQuantity: newQuantity,
      }),
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to update quantity");
        }
        return response.json();
      })
      .then((data) => {
        this.setState({ cartItems: data });
        window.dispatchEvent(new Event("cartUpdated"));
      })
      .catch((error) => {
        console.error("Error updating cart quantity:", error);
        this.setState({
          error: "Failed to update quantity",
        });

        // For demo, update state directly if API fails
        this.setState((prevState) => ({
          cartItems: prevState.cartItems.map((item) =>
            item.productId === productId
              ? { ...item, cartQuantity: newQuantity }
              : item
          ),
        }));
      });
  };

  // Calculate cart subtotal
  calculateSubtotal = () => {
    return this.state.cartItems.reduce((total, item) => {
      return total + item.price * (item.cartQuantity || 1);
    }, 0);
  };

  // Calculate tax amount
  calculateTax = () => {
    // Assume 8% tax
    return this.calculateSubtotal() * 0.08;
  };

  // Calculate shipping cost
  calculateShipping = () => {
    const subtotal = this.calculateSubtotal();
    return subtotal > 0 ? 5.99 : 0;
  };

  // Calculate order total
  calculateTotal = () => {
    const subtotal = this.calculateSubtotal();
    const tax = this.calculateTax();
    const shipping = this.calculateShipping();

    return subtotal + tax + shipping;
  };

  // Begin checkout process
  startCheckout = () => {
    this.setState({
      isCheckingOut: true,
      currentStep: "checkout",
    });
  };

  // Move to delivery step
  moveToDelivery = () => {
    this.setState(
      {
        currentStep: "delivery",
      },
      () => {
        // Scroll to top when moving to delivery step
        window.scrollTo({ top: 0, behavior: "smooth" });

        // Initialize map when moving to delivery step
        if (this.state.mapLoaded) {
          this.initializeMap();
        }
      }
    );
  };

  // Move to cart step
  moveToCart = () => {
    this.setState({ currentStep: "cart" });
  };

  // Move to specific step
  setStep = (step) => {
    this.setState({ currentStep: step }, () => {
      // Scroll to top when changing steps
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  };

  handleInputChange = (e) => {
    const { name, value } = e.target;
    const [section, field] = name.includes(".")
      ? name.split(".")
      : [name, null];

    if (field) {
      this.setState(
        (prevState) => ({
          [section]: {
            ...prevState[section],
            [field]: value,
          },
        }),
        () => {
          if (section === "paymentInfo") {
            this.validateCardField(field, value);
          }
        }
      );
    } else {
      this.setState((prevState) => ({
        shippingInfo: {
          ...prevState.shippingInfo,
          [section]: value,
        },
      }));
    }
  };

  // Validate credit card fields on input change
  validateCardField = (field, value) => {
    switch (field) {
      case "cardNumber":
        // Check if card number has 16 digits (simplified validation)
        const cardNumberValid = /^\d{16}$/.test(value.replace(/\s/g, ""));
        this.setState({ cardNumberValid });
        break;

      case "expiryDate":
        // Check if expiry date matches MM/YY format
        const expiryValid = /^(0[1-9]|1[0-2])\/([0-9]{2})$/.test(value);
        this.setState({ cardExpiryValid: expiryValid });
        break;

      case "cvv":
        // Check if CVV is 3 or 4 digits
        const cvvValid = /^[0-9]{3,4}$/.test(value);
        this.setState({ cardCvvValid: cvvValid });
        break;

      case "cardholderName":
        // Name should not be empty
        const nameValid = value.trim().length > 0;
        this.setState({ cardNameValid: nameValid });
        break;

      default:
        break;
    }
  };

  // Format credit card number with spaces
  formatCardNumber = (e) => {
    const { value } = e.target;
    const cardNumber = value.replace(/\s/g, "").replace(/\D/g, "");

    // Add spaces every 4 digits
    let formattedValue = "";
    for (let i = 0; i < cardNumber.length; i++) {
      if (i > 0 && i % 4 === 0) {
        formattedValue += " ";
      }
      formattedValue += cardNumber[i];
    }

    // Update state with formatted value
    this.setState(
      (prevState) => ({
        paymentInfo: {
          ...prevState.paymentInfo,
          cardNumber: formattedValue,
        },
      }),
      () => {
        this.validateCardField("cardNumber", formattedValue);
      }
    );
  };

  // Format expiry date with slash
  formatExpiryDate = (e) => {
    const { value } = e.target;
    const expiry = value.replace(/\D/g, "");

    // Add slash after month (MM/YY)
    let formattedExpiry = expiry;
    if (expiry.length > 2) {
      formattedExpiry = expiry.slice(0, 2) + "/" + expiry.slice(2, 4);
    }

    // Update state
    this.setState(
      (prevState) => ({
        paymentInfo: {
          ...prevState.paymentInfo,
          expiryDate: formattedExpiry,
        },
      }),
      () => {
        this.validateCardField("expiryDate", formattedExpiry);
      }
    );
  };

  // Handle payment method selection
  handlePaymentMethodChange = (method) => {
    this.setState({ paymentMethod: method });
  };

  // Get card type based on first digits
  getCardType = (cardNumber) => {
    const number = cardNumber.replace(/\s/g, "");

    // Check card type by BIN range
    if (/^4/.test(number)) return "visa";
    if (/^5[1-5]/.test(number)) return "mastercard";
    if (/^3[47]/.test(number)) return "amex";
    if (/^6(?:011|5)/.test(number)) return "discover";

    return "generic";
  };

  // For demo/testing purposes only
  USE_ACCELERATED_TIMERS = true;

  // Find delivery partners based on current location
  findDeliveryPartners = () => {
    this.setState({
      deliveryPartnerSearching: true,
      availableDeliveryPartners: [],
      assignedDeliveryPartner: null,
      estimatedDeliveryTime: null,
      deliveryPartnerAssigned: false,
      partnerAssignmentTime: null,
      assignmentCountdown: null,
    });

    // Clear any existing intervals
    if (this.state.countdownInterval) {
      clearInterval(this.state.countdownInterval);
    }

    console.log("Starting to search for delivery partners...");

    // Simulate API call to find nearby delivery partners
    setTimeout(() => {
      const allPartners = [...DELIVERY_PARTNERS];

      const shuffledPartners = [...allPartners];
      for (let i = shuffledPartners.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledPartners[i], shuffledPartners[j]] = [
          shuffledPartners[j],
          shuffledPartners[i],
        ];
      }

      // Force showing 4 or 5 partners
      const minPartnersToShow = 4;
      const maxPartnersToShow = 5;
      const numberOfPartnersToShow =
        Math.floor(
          Math.random() * (maxPartnersToShow - minPartnersToShow + 1)
        ) + minPartnersToShow;

      // Take the first X partners from our shuffled array
      const availablePartners = shuffledPartners.slice(
        0,
        numberOfPartnersToShow
      );

      // Generate confidence meter value (80-99)
      const confidenceMeter = Math.floor(Math.random() * 20) + 80;

      // Get a random index for partner assignment

      let randomIndex;
      let selectedPartner;

      do {
        randomIndex = Math.floor(Math.random() * availablePartners.length);
        selectedPartner = availablePartners[randomIndex];
      } while (
        selectedPartner.name === "Raj Kumar" &&
        this.alwaysAssignDifferentPartner
      );

      // Store for later
      this.selectedPartnerIndex = randomIndex;

      this.setState({
        availableDeliveryPartners: availablePartners,
        confidenceMeter,
        deliveryPartnerSearching: false,
      });

      // Generate random waiting time for partner assignment
      const assignmentTime = new Date();
      const randomWaitTime = this.USE_ACCELERATED_TIMERS
        ? (Math.floor(Math.random() * 5) + 5) * 1000 // 5-10 seconds for testing
        : 60 * 1000; // 1 minute for production

      assignmentTime.setTime(assignmentTime.getTime() + randomWaitTime);

      // Set up the countdown timer
      const countdownInterval = setInterval(() => {
        const now = new Date();
        const timeRemaining = assignmentTime - now;

        if (timeRemaining <= 0) {
          // Clear interval when time is up
          clearInterval(this.state.countdownInterval);

          // Get our pre-selected partner
          const assignedPartner =
            this.state.availableDeliveryPartners[this.selectedPartnerIndex];

          // Generate random delivery time (between 10-40 mins)
          const deliveryTime = Math.floor(Math.random() * 31) + 10;

          console.log(
            `Assigned partner: ${assignedPartner.name}, delivery in ${deliveryTime} minutes`
          );

          this.setState(
            {
              assignedDeliveryPartner: assignedPartner,
              estimatedDeliveryTime: deliveryTime,
              deliveryPartnerAssigned: true,
              assignmentCountdown: null,
              countdownInterval: null,
              deliveryProcessing: true,
            },
            () => {
              // After partner assignment, simulate delivery completion
              this.simulateDelivery();
            }
          );
        } else {
          // Update remaining time for UI display
          const minutes = Math.floor(timeRemaining / (60 * 1000));
          const seconds = Math.floor((timeRemaining % (60 * 1000)) / 1000);

          this.setState({
            assignmentCountdown: { minutes, seconds },
          });
        }
      }, 1000);

      this.setState({
        partnerAssignmentTime: assignmentTime,
        countdownInterval: countdownInterval,
      });
    }, 1500);
  };

  // Simulate delivery process
  simulateDelivery = () => {
    // Immediately deliver for this demo
    let deliveryTime = this.USE_ACCELERATED_TIMERS
      ? (Math.floor(Math.random() * 5) + 5) * 1000 // 5-10 seconds for testing
      : 60 * 1000; // 1 minute for production

    console.log(`Will complete delivery in ${deliveryTime / 1000} seconds`);

    // Set timer to mark delivery as complete
    setTimeout(() => {
      this.setState({
        deliverySuccess: true,
        deliveryProcessing: false,
        currentStep: "summary",
      });
    }, deliveryTime);
  };

  // Process payment and create order
  processPayment = (e) => {
    e.preventDefault();
    this.setState({ isProcessingPayment: true });

    const { cartItems, shippingInfo, paymentInfo, paymentMethod } = this.state;

    // Create order object
    const order = {
      id: "ORD-" + Math.floor(Math.random() * 1000000),
      items: cartItems,
      subtotal: this.calculateSubtotal(),
      tax: this.calculateTax(),
      shipping: this.calculateShipping(),
      total: this.calculateTotal(),
      shippingInfo,
      paymentInfo: { ...paymentInfo, method: paymentMethod },
      orderDate: new Date().toISOString(),
      status: "pending",
    };

    // In a real app, you would submit order to API
    // For this demo, we'll simulate API delay and payment processing
    setTimeout(() => {
      // Generate a random order ID
      const orderId = "ORD-" + Math.floor(Math.random() * 1000000);

      // Create order confirmation
      const orderConfirmation = {
        ...order,
        orderId,
        status: "confirmed",
      };

      // Add order to order history
      this.saveOrderToHistory(orderConfirmation);

      // Clear cart and update state to show payment success
      this.clearCart();

      this.setState(
        {
          isProcessingPayment: false,
          paymentComplete: true,
          orderConfirmation,
          // Move to delivery step
          currentStep: "delivery",
        },
        () => {
          // Scroll to top when moving to delivery step
          window.scrollTo({ top: 0, behavior: "smooth" });

          // Initialize map after payment success
          if (this.state.mapLoaded) {
            this.initializeMap();
          }
        }
      );
    }, 2000);
  };

  // Clear cart after successful order
  clearCart = () => {
    const token = localStorage.getItem("token");

    if (token) {
      // Clear cart in database for each item
      this.state.cartItems.forEach((item) => {
        fetch(`${API_URL}/api/cart/${item.productId}`, {
          method: "DELETE",
          headers: {
            "x-auth-token": token,
          },
        }).catch((error) => {
          console.error("Error removing item from cart:", error);
        });
      });
    }

    this.setState({ cartItems: [] });

    // Notify other components about cart update
    window.dispatchEvent(new Event("cartUpdated"));
  };

  // Handle partner hover on map
  handlePartnerHover = (partner) => {
    this.setState({ hoveredPartner: partner });
  };

  // Render cart items
  renderCartItems() {
    const { cartItems, loading } = this.state;

    if (loading) {
      return <div className="cart-page-loading">Loading your cart...</div>;
    }

    if (cartItems.length === 0) {
      return (
        <div className="cart-page-empty">
          <ShoppingBag
            size={64}
            strokeWidth={1.5}
            className="cart-page-empty-icon"
          />
          <h2>Your cart is empty</h2>
          <p>Looks like you haven't added any products to your cart yet.</p>
          <a href="/" className="cart-page-return-btn">
            Continue Shopping
          </a>
        </div>
      );
    }

    return (
      <div className="cart-page-items">
        {cartItems.map((item) => (
          <div className="cart-page-item" key={item.productId}>
            <div className="cart-page-item-image">
              <img src={item.image} alt={item.name} />
            </div>
            <div className="cart-page-item-details">
              <div className="cart-page-item-top">
                <h3>{item.name}</h3>
                <button
                  className="cart-page-remove-btn"
                  onClick={() => this.removeFromCart(item.productId)}
                  aria-label="Remove item"
                >
                  <X size={18} />
                </button>
              </div>
              <p className="cart-page-item-category">{item.category}</p>
              <p className="cart-page-item-quantity">
                {item.quantity} {item.unit}
              </p>
              <div className="cart-page-item-bottom">
                <div className="cart-page-quantity-controls">
                  <button
                    onClick={() =>
                      this.updateQuantity(
                        item.productId,
                        (item.cartQuantity || 1) - 1
                      )
                    }
                    disabled={(item.cartQuantity || 1) <= 1}
                  >
                    -
                  </button>
                  <span>{item.cartQuantity || 1}</span>
                  <button
                    onClick={() =>
                      this.updateQuantity(
                        item.productId,
                        (item.cartQuantity || 1) + 1
                      )
                    }
                  >
                    +
                  </button>
                </div>
                <div className="cart-page-item-price">
                  ${(item.price * (item.cartQuantity || 1)).toFixed(2)}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Render order summary
  renderOrderSummary() {
    const subtotal = this.calculateSubtotal();
    const tax = this.calculateTax();
    const shipping = this.calculateShipping();
    const total = this.calculateTotal();

    return (
      <div className="cart-page-order-summary">
        <h2>Order Summary</h2>
        <div className="cart-page-summary-item">
          <span>Subtotal</span>
          <span>${subtotal.toFixed(2)}</span>
        </div>
        <div className="cart-page-summary-item">
          <span>Tax (8%)</span>
          <span>${tax.toFixed(2)}</span>
        </div>
        <div className="cart-page-summary-item">
          <span>Shipping</span>
          <span>${shipping.toFixed(2)}</span>
        </div>
        <div className="cart-page-summary-total">
          <span>Total</span>
          <span>${total.toFixed(2)}</span>
        </div>
        {this.state.currentStep === "cart" && (
          <>
            <button
              className="cart-page-checkout-btn"
              onClick={this.startCheckout}
              disabled={this.state.cartItems.length === 0}
            >
              Proceed to Checkout
            </button>
            <button
              className="cart-page-view-orders-btn"
              onClick={this.toggleOrderHistory}
            >
              <Calendar size={16} /> View Order History
            </button>
          </>
        )}
      </div>
    );
  }

  // Render checkout form
  renderCheckoutForm() {
    const {
      isProcessingPayment,
      paymentMethod,
      shippingInfo,
      paymentInfo,
      cardNumberValid,
      cardExpiryValid,
      cardCvvValid,
      cardNameValid,
    } = this.state;

    return (
      <div className="cart-page-checkout-section">
        <h2>Complete Your Purchase</h2>
        <form
          onSubmit={this.processPayment}
          className="cart-page-checkout-form"
        >
          <div className="cart-page-form-section cart-page-shipping-section">
            <h3>Shipping Information</h3>
            <div className="cart-page-form-group">
              <label htmlFor="fullName">Full Name</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={shippingInfo.fullName}
                onChange={this.handleInputChange}
                required
                placeholder="John Doe"
              />
            </div>
            <div className="cart-page-form-group">
              <label htmlFor="address">Street Address</label>
              <input
                type="text"
                id="address"
                name="address"
                value={shippingInfo.address}
                onChange={this.handleInputChange}
                required
                placeholder="123 Main St, Apt 4B"
              />
            </div>
            <div className="cart-page-form-row">
              <div className="cart-page-form-group">
                <label htmlFor="city">City</label>
                <input
                  type="text"
                  id="city"
                  name="city"
                  value={shippingInfo.city}
                  onChange={this.handleInputChange}
                  required
                  placeholder="New York"
                  className="input-group"
                />
              </div>
              <div className="cart-page-form-group">
                <label htmlFor="postalCode">Postal Code</label>
                <input
                  type="text"
                  id="postalCode"
                  name="postalCode"
                  value={shippingInfo.postalCode}
                  onChange={this.handleInputChange}
                  required
                  placeholder="600001"
                  className="input-group"
                />
              </div>
            </div>
            <div className="cart-page-form-group">
              <label htmlFor="phone">Mobile Number</label>
              <input
                type="tel"
                id="phone"
                name="phone"
                value={shippingInfo.phone}
                onChange={this.handleInputChange}
                required
                placeholder="+91 98765 43210"
              />
            </div>
          </div>

          <div className="cart-page-form-section cart-page-payment-section">
            <h3>Payment Method</h3>
            <div className="cart-page-payment-methods">
              <div
                className={`cart-page-payment-method ${
                  paymentMethod === "card" ? "selected" : ""
                }`}
                onClick={() => this.handlePaymentMethodChange("card")}
              >
                <CreditCard size={20} />
                <span>Credit / Debit Card</span>
              </div>
              <div
                className={`cart-page-payment-method ${
                  paymentMethod === "paypal" ? "selected" : ""
                }`}
                onClick={() => this.handlePaymentMethodChange("paypal")}
              >
                <span className="cart-page-paypal-icon">PayPal</span>
                {/* <span>PayPal</span> */}
              </div>
              <div
                className={`cart-page-payment-method ${
                  paymentMethod === "upi" ? "selected" : ""
                }`}
                onClick={() => this.handlePaymentMethodChange("upi")}
              >
                <span className="cart-page-upi-icon">UPI Payment</span>
                {/* <span>UPI Payment</span> */}
              </div>
            </div>

            {paymentMethod === "card" && (
              <div className="cart-page-card-details">
                <div className="cart-page-form-group cart-page-card-number-group">
                  <label htmlFor="cardNumber">Card Number</label>
                  <div
                    className={`cart-page-input-with-icon ${
                      cardNumberValid === false
                        ? "invalid"
                        : cardNumberValid === true
                        ? "valid"
                        : ""
                    }`}
                  >
                    <input
                      type="text"
                      id="cardNumber"
                      name="paymentInfo.cardNumber"
                      value={paymentInfo.cardNumber}
                      onChange={this.formatCardNumber}
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      required
                    />
                    <div className="cart-page-card-type-icon">
                      <span
                        className={`cart-page-card-icon ${this.getCardType(
                          paymentInfo.cardNumber
                        )}`}
                      ></span>
                    </div>
                  </div>
                </div>

                <div className="cart-page-form-group">
                  <label htmlFor="cardholderName">Cardholder Name</label>
                  <input
                    type="text"
                    id="cardholderName"
                    name="paymentInfo.cardholderName"
                    value={paymentInfo.cardholderName}
                    onChange={this.handleInputChange}
                    placeholder="Bhargav"
                    required
                    className={
                      cardNameValid === false
                        ? "invalid"
                        : cardNameValid === true
                        ? "valid"
                        : ""
                    }
                  />
                </div>

                <div className="cart-page-form-row">
                  <div className="cart-page-form-group">
                    <label htmlFor="expiryDate">Expiry Date</label>
                    <input
                      type="text"
                      id="expiryDate"
                      name="paymentInfo.expiryDate"
                      value={paymentInfo.expiryDate}
                      onChange={this.formatExpiryDate}
                      placeholder="MM/YY"
                      maxLength="5"
                      required
                      className={
                        cardExpiryValid === false
                          ? "invalid"
                          : cardExpiryValid === true
                          ? "valid"
                          : ""
                      }
                    />
                  </div>
                  <div className="cart-page-form-group">
                    <label htmlFor="cvv">CVV</label>
                    <input
                      type="text"
                      id="cvv"
                      name="paymentInfo.cvv"
                      value={paymentInfo.cvv}
                      onChange={this.handleInputChange}
                      placeholder="123"
                      maxLength="4"
                      required
                      className={
                        cardCvvValid === false
                          ? "invalid"
                          : cardCvvValid === true
                          ? "valid"
                          : ""
                      }
                    />
                  </div>
                </div>

                <div className="cart-page-card-security-note">
                  <div className="cart-page-security-icon">🔒</div>
                  <p>Your payment information is encrypted and secure.</p>
                </div>
              </div>
            )}

            {paymentMethod === "paypal" && (
              <div className="cart-page-paypal-info">
                <p>
                  You will be redirected to PayPal to complete your payment
                  securely.
                </p>
                <div className="cart-page-paypal-logo">
                  <span className="cart-page-paypal-blue">Pay</span>
                  <span className="cart-page-paypal-blue-light">Pal</span>
                </div>
              </div>
            )}

            {paymentMethod === "upi" && (
              <div className="cart-page-upi-details">
                <div className="cart-page-form-group">
                  <label htmlFor="upiId">UPI ID</label>
                  <input
                    type="text"
                    id="upiId"
                    name="paymentInfo.upiId"
                    placeholder="name@upi"
                    required
                  />
                </div>
                <div className="cart-page-upi-apps">
                  <div className="cart-page-upi-app">
                    <div className="cart-page-upi-app-icon gpay"></div>
                    <span>Google Pay</span>
                  </div>
                  <div className="cart-page-upi-app">
                    <div className="cart-page-upi-app-icon phonepe"></div>
                    <span>PhonePe</span>
                  </div>
                  <div className="cart-page-upi-app">
                    <div className="cart-page-upi-app-icon paytm"></div>
                    <span>Paytm</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="cart-page-order-summary-mobile">
            {this.renderOrderSummary()}
          </div>

          <div className="cart-page-checkout-actions">
            <button
              type="button"
              className="cart-page-back-to-cart-btn"
              onClick={this.moveToCart}
            >
              Back to Cart
            </button>
            <button
              type="submit"
              className="cart-page-place-order-btn"
              disabled={isProcessingPayment}
            >
              {isProcessingPayment ? (
                <div className="cart-page-processing-payment">
                  <div className="cart-page-loading-spinner"></div>
                  <span>Processing Payment...</span>
                </div>
              ) : (
                <>Pay ${this.calculateTotal().toFixed(2)}</>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Render delivery map
  renderDeliveryMap() {
    const {
      currentCity,
      availableDeliveryPartners,
      hoveredPartner,
      assignedDeliveryPartner,
      confidenceMeter,
      assignmentCountdown,
      deliverySuccess,
      estimatedDeliveryTime,
    } = this.state;

    // If map not initialized, show loading
    if (!this.state.mapInitialized) {
      return (
        <div className="cart-page-map-loading">
          <div className="cart-page-loading-spinner-map"></div>
          <p>Loading map...</p>
        </div>
      );
    }

    return (
      <div className="cart-page-delivery-map-container">
        <h2>Delivery Information</h2>
        <p className="cart-page-delivery-subtitle">
          Our Getters are ready to pick up your order
        </p>

        {/* Location selector */}
        <div className="cart-page-location-selector">
          <span>Location:</span>
          <div className="cart-page-location-buttons">
            <button className="active">New York</button>
          </div>
        </div>

        <div className="cart-page-delivery-map">
          {/* Confidence meter in corner of map */}
          <div className="cart-page-map-confidence-meter">
            <div className="cart-page-meter-label">Getters Availability</div>
            <div className="cart-page-meter-container">
              <div
                className="cart-page-meter-fill"
                style={{
                  height: `${confidenceMeter}%`,
                  backgroundColor: "#2ecc71",
                }}
              ></div>
            </div>
            <div className="cart-page-meter-value">
              {Math.round(confidenceMeter)}%
            </div>
          </div>

          {/* Map content */}
          <div className="cart-page-map-content">
            <img
              src="https://gisgeography.com/wp-content/uploads/2020/06/New-York-City-Road-Map-1265x978.jpg"
              alt="Map of New York City"
              className="cart-page-static-map-image"
            />

            {/* User location marker */}
            <div className="cart-page-map-marker cart-page-user-marker">
              <MapPin size={24} color="#0084ff" fill="#0084ff" />
              <div className="cart-page-marker-label">You</div>
            </div>

            {/* Store marker */}
            <div className="cart-page-map-marker cart-page-store-marker">
              <MapPin size={24} color="#ff7a00" fill="#ff7a00" />
              <div className="cart-page-marker-label">Store</div>
            </div>

            {/* Delivery partner markers */}
            {availableDeliveryPartners.map((partner, index) => {
              const angle =
                index *
                (360 / availableDeliveryPartners.length) *
                (Math.PI / 180);
              const distance = 80 + (index % 2) * 40;
              const left = `calc(50% + ${Math.cos(angle) * distance}px)`;
              const top = `calc(50% + ${Math.sin(angle) * distance}px)`;

              return (
                <div
                  key={partner.id}
                  className={`cart-page-map-marker cart-page-partner-marker ${
                    hoveredPartner === partner ? "hovered" : ""
                  } ${assignedDeliveryPartner === partner ? "assigned" : ""}`}
                  style={{
                    left,
                    top,
                  }}
                  onMouseEnter={() => this.handlePartnerHover(partner)}
                  onMouseLeave={() => this.handlePartnerHover(null)}
                >
                  <div className="cart-page-partner-avatar">
                    <User size={20} color="#fff" />
                  </div>

                  {/* Hover card */}
                  {hoveredPartner === partner && (
                    <div className="cart-page-partner-hover-card">
                      <div className="cart-page-partner-hover-header">
                        <div className="cart-page-partner-hover-info">
                          <div className="cart-page-partner-hover-rating">
                            <Star size={14} color="#FFD700" fill="#FFD700" />
                            <span>{partner.rating}</span>
                            <span className="cart-page-deliveries-count">
                              {partner.deliveries} deliveries
                            </span>
                          </div>
                          <div className="cart-page-partner-id">
                            ID: {partner.uniqueId}
                          </div>
                        </div>
                      </div>
                      <div className="cart-page-partner-hover-stats">
                        <div className="cart-page-stat-item">
                          <span className="cart-page-stat-value">98%</span>
                          <span className="cart-page-stat-label">On time</span>
                        </div>
                        <div className="cart-page-stat-item">
                          <span className="cart-page-stat-value">99%</span>
                          <span className="cart-page-stat-label">
                            Satisfaction
                          </span>
                        </div>
                        <div className="cart-page-stat-item">
                          <span className="cart-page-stat-value">
                            {partner.distanceKm}km
                          </span>
                          <span className="cart-page-stat-label">Distance</span>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* Assignment status */}
          {assignmentCountdown && (
            <div className="cart-page-map-assignment-status">
              <p>
                Assigning a Getter in{" "}
                <span className="cart-page-countdown-timer">
                  {assignmentCountdown.minutes}:
                  {assignmentCountdown.seconds < 10 ? "0" : ""}
                  {assignmentCountdown.seconds}
                </span>
              </p>
            </div>
          )}

          {/* Assigned partner */}
          {assignedDeliveryPartner && (
            <div className="cart-page-map-assignment-complete">
              <div className="cart-page-assignment-notification">
                <img
                  src={assignedDeliveryPartner.image}
                  alt={assignedDeliveryPartner.name}
                />
                <div className="cart-page-assignment-text">
                  <p>
                    <strong>{assignedDeliveryPartner.name}</strong> has accepted
                    your order! Estimated delivery time:{" "}
                    <strong>{estimatedDeliveryTime} minutes</strong>
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Showing delivery confirmation if order is confirmed */}
        {deliverySuccess && (
          <div className="cart-page-delivery-success-notification">
            <div className="cart-page-notification-icon">
              <Check size={20} color="#fff" />
            </div>
            <div className="cart-page-notification-content">
              <h4>Order Delivered Successfully!</h4>
              <p>Your order has been delivered. Enjoy your purchase!</p>
            </div>
          </div>
        )}
      </div>
    );
  }

  // Render order completion & summary
  renderOrderSummaryView() {
    const { orderConfirmation } = this.state;

    if (!orderConfirmation) return null;

    return (
      <div className="cart-page-order-complete">
        <div className="cart-page-success-icon">✓</div>
        <h2>Order Confirmed</h2>
        <p>Thank you for your order! Your items have been delivered.</p>

        <div className="cart-page-order-details">
          <div className="cart-page-order-id">
            <span>Order ID</span>
            <strong>{orderConfirmation.orderId}</strong>
          </div>
          <div className="cart-page-order-date">
            <span>Date</span>
            <strong>{new Date().toLocaleDateString()}</strong>
          </div>
          <div className="cart-page-order-total">
            <span>Total</span>
            <strong>${orderConfirmation.total.toFixed(2)}</strong>
          </div>
        </div>

        <div className="cart-page-order-items-summary">
          <h3>Items Ordered</h3>
          <div className="cart-page-order-items-list">
            {orderConfirmation.items.map((item) => (
              <div
                key={item.productId}
                className="cart-page-order-item-summary"
              >
                <div className="cart-page-order-item-image">
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="cart-page-order-item-info">
                  <h4>{item.name}</h4>
                  <p className="cart-page-order-item-quantity">
                    {item.cartQuantity || 1} x ${item.price.toFixed(2)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <a href="/" className="cart-page-continue-shopping-btn">
          Continue Shopping
        </a>
      </div>
    );
  }

  // Render order history
  renderOrderHistory() {
    const { orders } = this.state;

    if (orders.length === 0) {
      return (
        <div className="cart-page-no-orders">
          <Package size={48} strokeWidth={1.5} />
          <h3>No Order History</h3>
          <p>You haven't placed any orders yet.</p>
        </div>
      );
    }

    return (
      <div className="cart-page-order-history-list">
        {orders.map((order, index) => (
          <div className="cart-page-order-history-item" key={index}>
            <div className="cart-page-order-history-header">
              <div className="cart-page-order-info">
                <h4>Order #{order.orderId}</h4>
                <p className="cart-page-order-date">
                  {new Date(order.orderDate).toLocaleDateString()} at{" "}
                  {new Date(order.orderDate).toLocaleTimeString()}
                </p>
              </div>
              <div className="cart-page-order-status">
                <span className={`cart-page-status ${order.status}`}>
                  {order.status === "pending" ? (
                    <Clock size={16} />
                  ) : order.status === "confirmed" ? (
                    <Check size={16} />
                  ) : order.status === "delivered" ? (
                    <Truck size={16} />
                  ) : (
                    <AlertTriangle size={16} />
                  )}
                  {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                </span>
              </div>
            </div>
            <div className="cart-page-order-items">
              {order.items.map((item, itemIndex) => (
                <div className="cart-page-order-item" key={itemIndex}>
                  <div className="cart-page-order-item-image">
                    <img src={item.image} alt={item.name} />
                  </div>
                  <div className="cart-page-order-item-details">
                    <h5>{item.name}</h5>
                    <p>
                      {item.cartQuantity || 1} x ${item.price.toFixed(2)}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            <div className="cart-page-order-summary-footer">
              <div className="cart-page-order-summary-totals">
                <div className="cart-page-summary-row">
                  <span>Subtotal:</span>
                  <span>${order.subtotal.toFixed(2)}</span>
                </div>
                <div className="cart-page-summary-row">
                  <span>Tax:</span>
                  <span>${order.tax.toFixed(2)}</span>
                </div>
                <div className="cart-page-summary-row">
                  <span>Shipping:</span>
                  <span>${order.shipping.toFixed(2)}</span>
                </div>
                <div className="cart-page-summary-row total">
                  <span>Total:</span>
                  <span>${order.total.toFixed(2)}</span>
                </div>
              </div>
              <div className="cart-page-order-actions">
                <button className="cart-page-reorder-btn">Reorder</button>
                <button className="cart-page-track-btn">
                  <Truck size={14} /> Track Order
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  // Render navigation breadcrumbs
  renderBreadcrumbs() {
    const { currentStep } = this.state;

    return (
      <div className="cart-page-breadcrumbs">
        <div
          className={`cart-page-breadcrumb-item ${
            currentStep === "cart"
              ? "active"
              : currentStep !== "cart"
              ? "completed"
              : ""
          }`}
          onClick={() => this.setStep("cart")}
        >
          <div className="cart-page-breadcrumb-number">1</div>
          <span>Cart</span>
        </div>

        <div className="cart-page-breadcrumb-separator"></div>

        <div
          className={`cart-page-breadcrumb-item ${
            currentStep === "checkout"
              ? "active"
              : currentStep === "delivery" || currentStep === "summary"
              ? "completed"
              : ""
          }`}
          onClick={() =>
            currentStep === "delivery" || currentStep === "summary"
              ? this.setStep("checkout")
              : null
          }
        >
          <div className="cart-page-breadcrumb-number">2</div>
          <span>Checkout</span>
        </div>

        <div className="cart-page-breadcrumb-separator"></div>

        <div
          className={`cart-page-breadcrumb-item ${
            currentStep === "delivery"
              ? "active"
              : currentStep === "summary"
              ? "completed"
              : ""
          }`}
          onClick={() =>
            currentStep === "summary" ? this.setStep("delivery") : null
          }
        >
          <div className="cart-page-breadcrumb-number">3</div>
          <span>Delivery</span>
        </div>

        <div className="cart-page-breadcrumb-separator"></div>

        <div
          className={`cart-page-breadcrumb-item ${
            currentStep === "summary" ? "active" : ""
          }`}
        >
          <div className="cart-page-breadcrumb-number">4</div>
          <span>Complete</span>
        </div>
      </div>
    );
  }

  toggleOrderHistory = () => {
    this.setState((prevState) => ({
      showOrderHistory: !prevState.showOrderHistory,
    }));
  };

  render() {
    const { currentStep, error, showOrderHistory } = this.state;

    return (
      <>
        <Navbar />
        <div className="cart-page-container">
          <div className="cart-page-header">
            <h1>Your Shopping Cart</h1>
            <p>
              {this.state.cartItems.length}{" "}
              {this.state.cartItems.length === 1 ? "item" : "items"} in your
              cart
            </p>
          </div>

          {/* Breadcrumbs Navigation */}
          {this.renderBreadcrumbs()}

          {error && <div className="cart-page-error-message">{error}</div>}

          <div className="cart-page-content">
            {showOrderHistory ? (
              <div className="cart-page-order-history-container">
                <div className="cart-page-order-history-header">
                  <h2>Order History</h2>
                  <button
                    className="cart-page-back-btn"
                    onClick={this.toggleOrderHistory}
                  >
                    <ChevronLeft size={16} />
                    Back to Cart
                  </button>
                </div>
                {this.renderOrderHistory()}
              </div>
            ) : (
              <>
                {currentStep === "cart" && (
                  <div className="cart-page-cart-layout">
                    <div className="cart-page-cart-main">
                      {this.renderCartItems()}
                    </div>
                    <div className="cart-page-cart-sidebar">
                      {this.renderOrderSummary()}
                    </div>
                  </div>
                )}

                {currentStep === "checkout" && (
                  <div className="cart-page-checkout-layout">
                    <div className="cart-page-checkout-main">
                      {this.renderCheckoutForm()}
                    </div>
                  </div>
                )}

                {currentStep === "delivery" && (
                  <div className="cart-page-delivery-layout">
                    {this.renderDeliveryMap()}
                  </div>
                )}

                {currentStep === "summary" && (
                  <div className="cart-page-summary-layout">
                    {this.renderOrderSummaryView()}
                  </div>
                )}
              </>
            )}
          </div>
        </div>
        <Footer />
      </>
    );
  }
}

export default ImprovedCartPage;
