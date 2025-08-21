import React from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import {
  ChevronDown,
  ChevronUp,
  Search,
  AlertCircle,
  Truck,
  Package,
  User,
  CreditCard,
  HelpCircle,
  ShoppingBag,
} from "lucide-react";
import "./index.css";

class FAQsPage extends React.Component {
  state = {
    searchQuery: "",
    activeIndex: null,
    categories: [
      { id: "ordering", icon: <ShoppingBag size={20} />, name: "Ordering" },
      { id: "delivery", icon: <Truck size={20} />, name: "Delivery" },
      { id: "products", icon: <Package size={20} />, name: "Products" },
      { id: "account", icon: <User size={20} />, name: "Account" },
      { id: "payment", icon: <CreditCard size={20} />, name: "Payment" },
    ],
    activeCategory: "all",
    faqItems: [
      // Ordering Category (6 questions)
      {
        id: 1,
        question: "How do I place an order on GetIt?",
        answer:
          "Placing an order is easy! Just browse our product categories, add items to your cart, and proceed to checkout. You'll need to be logged in to your account, choose a delivery address, and select a payment method. Once your payment is confirmed, your order will be processed and prepared for delivery.",
        category: "ordering",
      },
      {
        id: 2,
        question: "What is the minimum order value?",
        answer:
          "Our minimum order value is ₹200. This helps us ensure efficient delivery operations while providing you with the best service possible. If your cart value is below the minimum, you can add more items to reach the threshold.",
        category: "ordering",
      },
      {
        id: 3,
        question: "Can I modify or cancel my order after placing it?",
        answer:
          "You can modify or cancel your order within 5 minutes of placing it. After that, the order enters our processing system and modifications may not be possible. To change or cancel a recent order, go to 'My Orders' and select the appropriate option if available.",
        category: "ordering",
      },
      {
        id: 4,
        question: "How can I check the status of my order?",
        answer:
          "You can check your order status by navigating to 'My Orders' in your account. There you'll see all your current and past orders with their respective statuses. For active orders, you'll also see a real-time tracking option once the order is out for delivery.",
        category: "ordering",
      },
      {
        id: 5,
        question: "Can I schedule my order for a future date or time?",
        answer:
          "Yes, we offer scheduled delivery! During checkout, select 'Schedule for Later' option and choose your preferred date and time slot. You can schedule deliveries up to 7 days in advance. This feature is perfect for planning your weekly grocery shopping.",
        category: "ordering",
      },
      {
        id: 6,
        question: "Is there a limit to how many items I can order?",
        answer:
          "There's no upper limit on the number of items you can order, as long as they're available in our inventory. However, for exceptionally large orders (over 50 items or ₹10,000), we recommend placing the order at least 4 hours in advance to ensure smooth processing and delivery.",
        category: "ordering",
      },

      // Delivery Category (6 questions)
      {
        id: 7,
        question: "How long does delivery take?",
        answer:
          "We deliver most orders within 30 minutes, depending on your location and order size. During checkout, you'll see an estimated delivery time. You can also track your order in real-time through our app once it's confirmed.",
        category: "delivery",
      },
      {
        id: 8,
        question: "Do you deliver to my area?",
        answer:
          "We currently deliver to most areas in Chennai city. During checkout, you can enter your address to confirm if delivery is available. We're constantly expanding our delivery zones, so check back if your area isn't currently covered.",
        category: "delivery",
      },
      {
        id: 9,
        question: "How do I track my delivery?",
        answer:
          "Once your order is confirmed and assigned to a delivery partner, you can track it in real-time through our app. Go to 'My Orders', select your current order, and you'll see the live location of your delivery partner along with an estimated time of arrival.",
        category: "delivery",
      },
      {
        id: 10,
        question: "Is there a delivery fee?",
        answer:
          "We charge a nominal delivery fee based on your location and order value. Orders above ₹500 typically qualify for free delivery. The exact delivery fee will be shown during checkout before you confirm your order.",
        category: "delivery",
      },
      {
        id: 11,
        question: "What if I'm not at home when my order arrives?",
        answer:
          "If you're not available, our delivery partner will try to contact you via phone. If unreachable, they'll wait for up to 5 minutes at your delivery location. You can also add delivery instructions during checkout, such as 'leave with security' or 'call when nearby'. For unattended deliveries, you can authorize leaving the package at your doorstep.",
        category: "delivery",
      },
      {
        id: 12,
        question: "Do you offer contactless delivery?",
        answer:
          "Yes, we offer contactless delivery for all orders. During checkout, select the 'Contactless Delivery' option and our delivery partner will leave your package at your doorstep, take a photo as proof of delivery, and notify you. This is especially useful for maintaining social distancing.",
        category: "delivery",
      },

      // Products Category (6 questions)
      {
        id: 13,
        question: "How fresh are your products?",
        answer:
          "We take pride in offering the freshest groceries! Our fruits and vegetables are sourced daily from local farms and suppliers. We maintain strict quality control standards and store all products in optimal conditions to ensure freshness.",
        category: "products",
      },
      {
        id: 14,
        question: "What happens if I receive damaged or expired products?",
        answer:
          "Customer satisfaction is our priority. If you receive any damaged or expired products, please report it within 24 hours through our app or customer service. We'll arrange for a replacement or refund promptly. Photos of the affected items will help expedite the process.",
        category: "products",
      },
      {
        id: 15,
        question: "What is your return/refund policy?",
        answer:
          "If you're not satisfied with a product, you can request a return within 24 hours of delivery. Perishable items must be reported immediately upon delivery. Approved returns will be refunded to your original payment method or as store credit, usually within 3-5 business days.",
        category: "products",
      },
      {
        id: 16,
        question: "Do you sell organic products?",
        answer:
          "Yes, we offer a wide range of certified organic products including fruits, vegetables, grains, and dairy. Look for the 'Organic' tag on our product listings. Our organic products are sourced from certified organic farms and come with appropriate certification marks.",
        category: "products",
      },
      {
        id: 17,
        question: "Can I get information about allergens and ingredients?",
        answer:
          "Detailed information about ingredients and potential allergens is available on the product detail pages for all packaged products. For fresh produce, we provide information about whether pesticides or other chemicals were used. If you have specific allergies, you can also add a note during checkout, and we'll ensure our packing team takes extra care.",
        category: "products",
      },
      {
        id: 18,
        question: "What if an item I ordered is out of stock?",
        answer:
          "If an item in your order is unavailable, our system will notify you and offer three options: 1) Accept a suggested substitute, 2) Remove the item from your order, or 3) Allow the delivery partner to choose a suitable alternative. You can set your preference for all items during checkout.",
        category: "products",
      },

      // Account Category (5 questions)
      {
        id: 19,
        question: "How do I create an account?",
        answer:
          "Creating an account is simple! Click on the 'Profile' icon, then select 'Sign Up'. Enter your email address, create a password, and fill in basic details like your name and phone number. You'll receive a verification email or SMS to confirm your account.",
        category: "account",
      },
      {
        id: 20,
        question: "Can I edit my profile information?",
        answer:
          "Yes, you can update your profile information anytime. Go to your account page by clicking on the Profile icon, then select 'Edit Profile'. Here you can update your name, contact information, delivery addresses, and password.",
        category: "account",
      },
      {
        id: 21,
        question: "How do I add items to my wishlist?",
        answer:
          "To add items to your wishlist, simply click the heart icon on any product card. You can view your wishlist by clicking on the heart icon in the navigation bar. Wishlist items can be easily added to your cart when you're ready to purchase.",
        category: "account",
      },
      {
        id: 22,
        question: "How do I manage my saved addresses?",
        answer:
          "You can manage your saved delivery addresses in your account settings. Go to Profile > Addresses to add, edit, or remove addresses. You can save multiple addresses (home, office, etc.) and select your preferred address during checkout. You can also set a default address for faster checkout.",
        category: "account",
      },
      {
        id: 23,
        question: "How can I view my order history?",
        answer:
          "Your complete order history is available in your account. Go to 'My Orders' to see all your past orders, with details including ordered items, amounts paid, delivery dates, and statuses. You can also easily reorder items from your past orders with our 'Order Again' feature.",
        category: "account",
      },

      // Payment Category (5 questions)
      {
        id: 24,
        question: "What payment methods do you accept?",
        answer:
          "We accept various payment methods including credit/debit cards, UPI (Google Pay, PhonePe, Paytm), net banking, and cash on delivery. All online transactions are secure and encrypted to protect your financial information.",
        category: "payment",
      },
      {
        id: 25,
        question: "Is online payment secure?",
        answer:
          "Absolutely! We use industry-standard encryption and security protocols to protect your payment information. We are PCI-DSS compliant and never store your credit card details. Our payment gateways use secure connections to process transactions.",
        category: "payment",
      },
      {
        id: 26,
        question: "Can I save my payment methods for future use?",
        answer:
          "Yes, you can save your payment methods securely for faster checkout. Go to Profile > Payment Methods to add or remove saved payment options. For security reasons, we only store tokenized versions of your card information, not the actual card details.",
        category: "payment",
      },
      {
        id: 27,
        question: "How do refunds work?",
        answer:
          "If you're eligible for a refund, it will be processed to your original payment method. For card payments, refunds typically take 5-7 business days to reflect in your account. For UPI or wallet payments, refunds are usually faster (1-3 days). You can also choose to receive refunds as GetIt store credit for instant use.",
        category: "payment",
      },
      {
        id: 28,
        question: "Do you offer any payment discounts or cashback?",
        answer:
          "Yes, we regularly offer payment-specific discounts and cashback. You'll see available offers during checkout. We have partnerships with major banks and UPI apps that provide exclusive discounts. Additionally, our GetIt Wallet gives you 5% cashback on all purchases, which you can use for future orders.",
        category: "payment",
      },
    ],
  };

  toggleAccordion = (index) => {
    this.setState((prevState) => ({
      activeIndex: prevState.activeIndex === index ? null : index,
    }));
  };

  handleSearch = (e) => {
    this.setState({ searchQuery: e.target.value });
  };

  setActiveCategory = (categoryId) => {
    this.setState({ activeCategory: categoryId });
  };

  render() {
    const { searchQuery, activeIndex, categories, activeCategory, faqItems } =
      this.state;

    // Filter FAQ items based on search query and active category
    const filteredFAQs = faqItems.filter((item) => {
      const matchesSearch =
        item.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.answer.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory =
        activeCategory === "all" || item.category === activeCategory;
      return matchesSearch && matchesCategory;
    });

    return (
      <>
        <Navbar />
        <div className="app">
          <div className="faq-container">
            <div className="faq-header">
              <h1>Frequently Asked Questions</h1>
              <p>
                Find answers to common questions about GetIt grocery services
              </p>

              <div className="faq-search">
                <Search size={20} className="faq-search-icon" />
                <input
                  type="text"
                  placeholder="Search for questions..."
                  value={searchQuery}
                  onChange={this.handleSearch}
                />
              </div>
            </div>

            <div className="faq-categories">
              <button
                className={`category-button ${
                  activeCategory === "all" ? "active" : ""
                }`}
                onClick={() => this.setActiveCategory("all")}
              >
                <HelpCircle size={20} />
                <span>All</span>
              </button>

              {categories.map((category) => (
                <button
                  key={category.id}
                  className={`category-button ${
                    activeCategory === category.id ? "active" : ""
                  }`}
                  onClick={() => this.setActiveCategory(category.id)}
                >
                  {category.icon}
                  <span>{category.name}</span>
                </button>
              ))}
            </div>

            <div className="faq-content">
              {filteredFAQs.length > 0 ? (
                <div className="faq-accordion">
                  {filteredFAQs.map((item, index) => (
                    <div
                      key={item.id}
                      className={`faq-item ${
                        activeIndex === index ? "active" : ""
                      }`}
                    >
                      <div
                        className="faq-question"
                        onClick={() => this.toggleAccordion(index)}
                      >
                        <h3>{item.question}</h3>
                        <span className="faq-icon">
                          {activeIndex === index ? (
                            <ChevronUp size={20} />
                          ) : (
                            <ChevronDown size={20} />
                          )}
                        </span>
                      </div>
                      <div
                        className={`faq-answer ${
                          activeIndex === index ? "open" : ""
                        }`}
                      >
                        <p>{item.answer}</p>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="no-results">
                  <AlertCircle size={48} />
                  <h3>No matching questions found</h3>
                  <p>Try adjusting your search or browse all categories</p>
                  <button
                    className="reset-search"
                    onClick={() =>
                      this.setState({ searchQuery: "", activeCategory: "all" })
                    }
                  >
                    Reset filters
                  </button>
                </div>
              )}
            </div>

            <div className="faq-contact">
              <div className="contact-card">
                <div className="contact-icon">
                  <HelpCircle size={24} />
                </div>
                <div className="contact-info">
                  <h3>Still have questions?</h3>
                  <p>Our customer support team is here to help</p>
                  <button className="contact-button">Contact Support</button>
                </div>
              </div>
            </div>
          </div>
        </div>
        <Footer />
      </>
    );
  }
}

export default FAQsPage;
