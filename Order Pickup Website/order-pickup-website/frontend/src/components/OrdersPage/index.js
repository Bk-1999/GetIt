import React, { Component } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  Clock,
  Truck,
  AlertTriangle,
  Check,
  ShoppingBag,
  Home,
  ChevronLeft,
  Filter,
  Search,
  X,
  MapPin,
} from "lucide-react";
import Navbar from "../Navbar";
import Footer from "../Footer";
import "./index.css";

class OrdersPage extends Component {
  state = {
    orders: [],
    isLoading: true,
    error: null,
    filterStatus: "all",
    showTrackingModal: false,
    trackingDetails: null,
  };

  componentDidMount() {
    this.loadOrderHistory();
  }

  // Load order history from localStorage
  loadOrderHistory = () => {
    this.setState({ isLoading: true });

    try {
      const savedOrders = localStorage.getItem("orderHistory");

      if (savedOrders) {
        const orders = JSON.parse(savedOrders);
        this.setState({
          orders,
          isLoading: false,
        });
      } else {
        this.setState({
          orders: [],
          isLoading: false,
        });
      }
    } catch (error) {
      console.error("Error loading order history:", error);
      this.setState({
        error: "Failed to load your order history. Please try again.",
        isLoading: false,
      });
    }
  };

  // Get status badge class
  getStatusBadgeClass = (status) => {
    switch (status) {
      case "pending":
        return "status-pending";
      case "confirmed":
        return "status-confirmed";
      case "delivered":
        return "status-delivered";
      case "cancelled":
        return "status-cancelled";
      default:
        return "status-pending";
    }
  };

  // Get status icon
  getStatusIcon = (status) => {
    switch (status) {
      case "pending":
        return <Clock size={16} />;
      case "confirmed":
        return <Check size={16} />;
      case "delivered":
        return <Truck size={16} />;
      case "cancelled":
        return <AlertTriangle size={16} />;
      default:
        return <Clock size={16} />;
    }
  };

  // Format date for display
  formatDate = (dateString) => {
    const date = new Date(dateString);
    return date.toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // Handle filter change
  handleFilterChange = (status) => {
    this.setState({ filterStatus: status });
  };

  // Filter orders based on status
  getFilteredOrders = () => {
    const { orders, filterStatus } = this.state;
    if (filterStatus === "all") {
      return orders;
    }
    return orders.filter((order) => order.status === filterStatus);
  };

  // Open tracking modal
  handleTrackOrder = (order) => {
    // Generate random delivery time between 10 and 45 minutes
    const deliveryMinutes = Math.floor(Math.random() * 36) + 10;

    // Create tracking details object
    const trackingDetails = {
      orderId: order.orderId,
      status: order.status,
      estimatedDelivery: deliveryMinutes,
      trackingSteps: [
        {
          label: "Order Confirmed",
          completed: true,
          time: "5 minutes ago",
        },
        {
          label: "Preparing Your Items",
          completed: order.status !== "pending",
          time: order.status !== "pending" ? "Just now" : "Pending",
        },
        {
          label: "Out for Delivery",
          completed: false,
          time: "Upcoming",
        },
        {
          label: "Delivered",
          completed: false,
          time: "Upcoming",
        },
      ],
      deliveryAddress: "1234 Elm Street Springfield, IL 62704 USA",
      deliveryPerson: "Jesy",
    };

    this.setState({
      showTrackingModal: true,
      trackingDetails: trackingDetails,
    });
  };

  // Close tracking modal
  closeTrackingModal = () => {
    this.setState({
      showTrackingModal: false,
      trackingDetails: null,
    });
  };

  render() {
    const {
      isLoading,
      error,
      filterStatus,
      showTrackingModal,
      trackingDetails,
    } = this.state;
    const filteredOrders = this.getFilteredOrders();

    if (isLoading) {
      return (
        <div className="orders-container">
          <div className="orders-loader">
            <div className="loader"></div>
            <p>Loading your orders...</p>
          </div>
        </div>
      );
    }

    return (
      <div className="orders-page-container">
        <Navbar />

        <main className="orders-main">
          <div className="orders-title-bar">
            <h1>My Orders</h1>
          </div>

          <div className="shop-more-container">
            <Link to="/" className="shop-more-button">
              <ShoppingBag size={16} /> Shop More
            </Link>
          </div>

          {error && <div className="alert alert-error">{error}</div>}

          <div className="orders-filters">
            <button
              className={`filter-button ${
                filterStatus === "all" ? "active" : ""
              }`}
              onClick={() => this.handleFilterChange("all")}
            >
              All Orders
            </button>
            <button
              className={`filter-button ${
                filterStatus === "pending" ? "active" : ""
              }`}
              onClick={() => this.handleFilterChange("pending")}
            >
              Pending
            </button>
            <button
              className={`filter-button ${
                filterStatus === "confirmed" ? "active" : ""
              }`}
              onClick={() => this.handleFilterChange("confirmed")}
            >
              Confirmed
            </button>
            <button
              className={`filter-button ${
                filterStatus === "delivered" ? "active" : ""
              }`}
              onClick={() => this.handleFilterChange("delivered")}
            >
              Delivered
            </button>
            <button
              className={`filter-button ${
                filterStatus === "cancelled" ? "active" : ""
              }`}
              onClick={() => this.handleFilterChange("cancelled")}
            >
              Cancelled
            </button>
          </div>

          {filteredOrders.length === 0 ? (
            <div className="no-orders">
              <Package size={64} strokeWidth={1.5} />
              <h3>No Orders Found</h3>
              {filterStatus !== "all" ? (
                <p>You don't have any {filterStatus} orders.</p>
              ) : (
                <p>
                  You haven't placed any orders yet. Start shopping to place
                  your first order!
                </p>
              )}
              <Link to="/" className="shop-now-btn">
                <ShoppingBag size={16} /> Shop Now
              </Link>
            </div>
          ) : (
            <div className="orders-list">
              {filteredOrders.map((order, index) => (
                <div className="order-card" key={index}>
                  <div className="order-header">
                    <div className="order-info">
                      <div className="order-id">Order #{order.orderId}</div>
                      <div className="order-date">
                        {this.formatDate(order.orderDate)}
                      </div>
                    </div>
                    <div className="order-status">
                      <span
                        className={`status-badge ${this.getStatusBadgeClass(
                          order.status
                        )}`}
                      >
                        {this.getStatusIcon(order.status)}
                        {order.status.charAt(0).toUpperCase() +
                          order.status.slice(1)}
                      </span>
                    </div>
                  </div>

                  <div className="order-items">
                    {order.items.map((item, itemIndex) => (
                      <div className="order-item" key={itemIndex}>
                        <div className="item-image">
                          <img src={item.image} alt={item.name} />
                        </div>
                        <div className="item-details">
                          <div className="item-name">{item.name}</div>
                          <div className="item-meta">
                            <span className="item-quantity">
                              {item.cartQuantity || 1} × $
                              {item.price.toFixed(2)}
                            </span>
                            <span className="item-category">
                              {item.category}
                            </span>
                          </div>
                        </div>
                        <div className="item-price">
                          ${((item.cartQuantity || 1) * item.price).toFixed(2)}
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="order-footer">
                    <div className="order-totals">
                      <div className="totals-row">
                        <span>Subtotal:</span>
                        <span className="totals-amount">
                          ${order.subtotal.toFixed(2)}
                        </span>
                      </div>
                      <div className="totals-row">
                        <span>Tax:</span>
                        <span className="totals-amount">
                          ${order.tax.toFixed(2)}
                        </span>
                      </div>
                      <div className="totals-row">
                        <span>Shipping:</span>
                        <span className="totals-amount">
                          ${order.shipping.toFixed(2)}
                        </span>
                      </div>
                      <div className="totals-row total">
                        <span>Total:</span>
                        <span className="totals-amount">
                          ${order.total.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="order-action-buttons">
                    <button className="reorder-btn">Reorder</button>
                    {(order.status === "confirmed" ||
                      order.status === "pending") && (
                      <button
                        className="track-btn"
                        onClick={() => this.handleTrackOrder(order)}
                      >
                        <Truck size={14} /> Track Order
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Tracking Modal */}
          {showTrackingModal && trackingDetails && (
            <div className="tracking-modal-overlay">
              <div className="tracking-modal">
                <div className="tracking-modal-header">
                  <h2>Order Tracking</h2>
                  <button
                    className="close-modal"
                    onClick={this.closeTrackingModal}
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="tracking-content">
                  <h3 className="tracking-order-id">
                    Order #ORD-{trackingDetails.orderId}
                  </h3>

                  <div className="tracking-delivery-time">
                    <Truck size={18} />
                    <span>
                      Estimated delivery in{" "}
                      <strong>
                        {trackingDetails.estimatedDelivery} minutes
                      </strong>
                    </span>
                  </div>

                  <div className="tracking-delivery-info">
                    <div className="tracking-address">
                      <MapPin size={18} />
                      <div>
                        <p className="delivery-label">Delivery Address</p>
                        <p className="delivery-value">
                          {trackingDetails.deliveryAddress}
                        </p>
                      </div>
                    </div>

                    <div className="tracking-agent">
                      <p className="delivery-label">
                        Delivery Agent:{" "}
                        <span className="delivery-value">
                          {trackingDetails.deliveryPerson}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="tracking-progress">
                    <h3>Delivery Progress</h3>
                    <div className="tracking-steps">
                      {trackingDetails.trackingSteps.map((step, index) => (
                        <div
                          className={`tracking-step ${
                            step.completed ? "completed" : ""
                          }`}
                          key={index}
                        >
                          <div className="step-indicator">
                            {step.completed ? <Check size={14} /> : index + 1}
                          </div>
                          <div className="step-content">
                            <div className="step-label">{step.label}</div>
                            <div className="step-time">{step.time}</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </main>

        <Footer />
      </div>
    );
  }
}

export default OrdersPage;
