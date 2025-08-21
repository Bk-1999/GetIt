import { Component } from "react";
import { Link } from "react-router-dom";
import Navbar from "../Navbar";
import Footer from "../Footer";
import axios from "axios";
import {
  User,
  LogOut,
  Home,
  Bell,
  ShoppingBag,
  Heart,
  Check,
  X,
  MapPin,
  Package,
} from "lucide-react";
import "./index.css";

const API_URL = "https://getitorders.onrender.com";

// Sample data for orders
const sampleOrders = [
  {
    id: "ORD1234567",
    customer: "John Smith",
    address: "789 Lexington Ave, Floor 3, New York, NY 10022",
    items: 3,
    totalAmount: 30,
    status: "pending",
    timeStamp: "2025-05-20T10:30:00",
    miles: "3.5 km",
    estimatedTime: "15 mins",
  },
  {
    id: "ORD2345678",
    customer: "Priya Sharma",
    address: "202 Riverfront Drive, Staten Island, NY 10301",
    items: 1,
    totalAmount: 20,
    status: "pending",
    timeStamp: "2025-05-20T11:15:00",
    miles: "2.1 km",
    estimatedTime: "10 mins",
  },
  {
    id: "ORD3456789",
    customer: "Rajan Kumar",
    address: "666 Bayside Blvd, Queens, NY 11364",
    items: 5,
    totalAmount: 50,
    status: "pending",
    timeStamp: "2025-05-20T12:00:00",
    miles: "5.3 km",
    estimatedTime: "25 mins",
  },
  {
    id: "ORD4567890",
    customer: "Ananya Patel",
    address: "101 Parkside Lane, Brooklyn, NY 11215",
    items: 2,
    totalAmount: 18,
    status: "pending",
    timeStamp: "2025-05-20T13:30:00",
    miles: "4.7 km",
    estimatedTime: "20 mins",
  },
  {
    id: "ORD5678901",
    customer: "Mohamed Ali",
    address: "123 Maple Street, Apt 5B, New York, NY 10001",
    items: 4,
    totalAmount: 70,
    status: "pending",
    timeStamp: "2025-05-20T14:15:00",
    miles: "3.8 km",
    estimatedTime: "18 mins",
  },
];

class DeliveryOrders extends Component {
  state = {
    user: {
      email: "",
      role: "",
      name: "",
      phone: "",
      address: "",
      profileImage: null,
    },
    orders: [],
    isLoading: true,
    activeTab: "pending",
    error: null,
    successMessage: null,
    deliveryPoints: 0,
  };

  componentDidMount() {
    this.fetchUserData();
    this.generateRandomOrders();
    this.generateDeliveryPoints();
  }

  fetchUserData = async () => {
    try {
      const token = localStorage.getItem("token");

      if (!token) {
        window.location.href = "/login";
        return;
      }

      const response = await axios.get(`${API_URL}/api/auth/user`, {
        headers: {
          "x-auth-token": token,
        },
      });

      // Verify user is a delivery partner
      if (response.data.role !== "delivery_partner") {
        window.location.href = "/"; // Redirect non-delivery partners
        return;
      }

      const userData = {
        ...response.data,
        name: response.data.name || "",
        phone: response.data.phone || "",
        address: response.data.address || "",
        profileImage: response.data.profileImage || null,
      };

      this.setState({
        user: userData,
        isLoading: false,
      });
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

  generateRandomOrders = () => {
    // Generate a random number between 1 and 5
    const numberOfOrders = Math.floor(Math.random() * 5) + 1;

    // Shuffle and take the first n orders
    const shuffledOrders = [...sampleOrders]
      .sort(() => 0.5 - Math.random())
      .slice(0, numberOfOrders);

    this.setState({
      orders: shuffledOrders,
      isLoading: false,
    });
  };

  generateDeliveryPoints = () => {
    const randomPoints = Math.floor(Math.random() * 4900) + 100;
    this.setState({ deliveryPoints: randomPoints });
  };

  handleTabChange = (tab) => {
    this.setState({ activeTab: tab });
  };

  handleAcceptOrder = (orderId) => {
    this.setState((prevState) => ({
      orders: prevState.orders.map((order) =>
        order.id === orderId ? { ...order, status: "accepted" } : order
      ),
      successMessage: `Order ${orderId} accepted successfully!`,
      deliveryPoints:
        prevState.deliveryPoints + Math.floor(Math.random() * 50) + 10,
    }));

    this.clearMessages();
  };

  handleRejectOrder = (orderId) => {
    this.setState((prevState) => ({
      orders: prevState.orders.map((order) =>
        order.id === orderId ? { ...order, status: "rejected" } : order
      ),
      successMessage: `Order ${orderId} rejected.`,
    }));

    this.clearMessages();
  };

  clearMessages = () => {
    setTimeout(() => {
      this.setState({
        error: null,
        successMessage: null,
      });
    }, 5000);
  };

  handleLogout = () => {
    localStorage.removeItem("token");
    window.location.href = "/login";
  };

  render() {
    const {
      user,
      orders,
      isLoading,
      activeTab,
      error,
      successMessage,
      deliveryPoints,
    } = this.state;

    // Filter orders based on active tab
    const filteredOrders = orders.filter((order) => {
      if (activeTab === "pending") return order.status === "pending";
      if (activeTab === "accepted") return order.status === "accepted";
      if (activeTab === "rejected") return order.status === "rejected";
      return true;
    });

    // Render loading state
    if (isLoading) {
      return (
        <div className="dashboard-container">
          <div className="dashboard-loader">
            <div className="loader"></div>
            <p>Loading your deliveries...</p>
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
              <Link to="/dashboard" className="menu-item">
                <User size={20} />
                <span>Profile</span>
              </Link>
              {user.role === "delivery_partner" && (
                <>
                  <div className="menu-item active">
                    <Package size={20} />
                    <span>Deliveries</span>
                  </div>
                  <div className="menu-item">
                    <MapPin size={20} />
                    <span>Delivery Points: {deliveryPoints}</span>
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
              <h1>My Deliveries</h1>
              <div className="delivery-stats">
                <div className="stat-item">
                  <span className="stat-value">
                    {orders.filter((o) => o.status === "accepted").length}
                  </span>
                  <span className="stat-label">Accepted</span>
                </div>
                <div className="stat-item">
                  <span className="stat-value">
                    {orders.filter((o) => o.status === "pending").length}
                  </span>
                  <span className="stat-label">Pending</span>
                </div>
                <div className="stat-item points">
                  <span className="stat-value">{deliveryPoints}</span>
                  <span className="stat-label">Points</span>
                </div>
              </div>
            </div>

            <div className="delivery-tabs">
              <button
                className={`tab-button ${
                  activeTab === "pending" ? "active" : ""
                }`}
                onClick={() => this.handleTabChange("pending")}
              >
                Pending
              </button>
              <button
                className={`tab-button ${
                  activeTab === "accepted" ? "active" : ""
                }`}
                onClick={() => this.handleTabChange("accepted")}
              >
                Accepted
              </button>
              <button
                className={`tab-button ${
                  activeTab === "rejected" ? "active" : ""
                }`}
                onClick={() => this.handleTabChange("rejected")}
              >
                Rejected
              </button>
            </div>

            <div className="orders-container">
              {filteredOrders.length === 0 ? (
                <div className="no-orders">
                  <p>No {activeTab} orders found.</p>
                </div>
              ) : (
                filteredOrders.map((order) => (
                  <div className={`order-card ${order.status}`} key={order.id}>
                    <div className="order-header">
                      <h3>{order.id}</h3>
                      <span className={`order-status ${order.status}`}>
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </div>

                    <div className="order-details">
                      <div className="detail-row">
                        <span className="detail-label">Customer:</span>
                        <span className="detail-value">{order.customer}</span>
                      </div>

                      <div className="detail-row">
                        <span className="detail-label">Address:</span>
                        <span className="detail-value">{order.address}</span>
                      </div>

                      <div className="detail-row">
                        <span className="detail-label">Items:</span>
                        <span className="detail-value">{order.items}</span>
                      </div>

                      <div className="detail-row">
                        <span className="detail-label">Amount:</span>
                        <span className="detail-value">
                          ${order.totalAmount}
                        </span>
                      </div>

                      <div className="detail-row">
                        <span className="detail-label">Miles:</span>
                        <span className="detail-value">{order.miles}</span>
                      </div>

                      <div className="detail-row">
                        <span className="detail-label">Est. Time:</span>
                        <span className="detail-value">
                          {order.estimatedTime}
                        </span>
                      </div>
                    </div>

                    {order.status === "pending" && (
                      <div className="order-actions">
                        <button
                          className="accept-button"
                          onClick={() => this.handleAcceptOrder(order.id)}
                        >
                          <Check size={16} /> Accept
                        </button>
                        <button
                          className="reject-button"
                          onClick={() => this.handleRejectOrder(order.id)}
                        >
                          <X size={16} /> Reject
                        </button>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </main>
        </div>

        <Footer />
      </div>
    );
  }
}

export default DeliveryOrders;
