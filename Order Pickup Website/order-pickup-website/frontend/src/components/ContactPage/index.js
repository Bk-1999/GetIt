import { Component } from "react";
import Navbar from "../../components/Navbar";
import Footer from "../../components/Footer";
import { Mail, Phone, MapPin, Send, Clock, AlertCircle } from "lucide-react";
import "./index.css";

class ContactUsPage extends Component {
  state = {
    formData: {
      name: "",
      email: "",
      subject: "",
      message: "",
    },
    errors: {},
    isSubmitting: false,
    submitSuccess: false,
    submitError: null,
    showNotification: false,
    notificationMessage: "",
    animatedElements: false,
  };

  notificationTimer = null;

  componentDidMount() {
    setTimeout(() => {
      this.setState({ animatedElements: true });
    }, 100);

    window.addEventListener("scroll", this.handleScroll);

    this.setupSmoothScroll();

    this.handleScroll();
  }

  componentWillUnmount() {
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }

    window.removeEventListener("scroll", this.handleScroll);
  }

  setupSmoothScroll = () => {
    document.querySelectorAll(".contact-us-scroll-link").forEach((anchor) => {
      anchor.addEventListener("click", (e) => {
        e.preventDefault();
        const targetId = anchor.getAttribute("href");
        const targetElement = document.querySelector(targetId);

        if (targetElement) {
          window.scrollTo({
            top: targetElement.offsetTop - 100,
            behavior: "smooth",
          });
        }
      });
    });
  };

  handleScroll = () => {
    // scroll-triggered animations
    const scrollElements = document.querySelectorAll(
      ".contact-us-scroll-animate"
    );

    scrollElements.forEach((element) => {
      const position = element.getBoundingClientRect();

      if (position.top < window.innerHeight * 0.9 && position.bottom >= 0) {
        element.classList.add("contact-us-animate-active");
      }
    });
  };

  validateForm = () => {
    const { name, email, subject, message } = this.state.formData;
    const errors = {};

    // Validate name
    if (!name.trim()) {
      errors.name = "Name is required";
    }

    // Validate email
    if (!email.trim()) {
      errors.email = "Email is required";
    } else if (!/\S+@\S+\.\S+/.test(email)) {
      errors.email = "Email is invalid";
    }

    // Validate subject
    if (!subject.trim()) {
      errors.subject = "Subject is required";
    }

    // Validate message
    if (!message.trim()) {
      errors.message = "Message is required";
    } else if (message.trim().length < 10) {
      errors.message = "Message should be at least 10 characters";
    }

    this.setState({ errors });
    return Object.keys(errors).length === 0;
  };

  handleChange = (e) => {
    const { name, value } = e.target;
    this.setState((prevState) => ({
      formData: {
        ...prevState.formData,
        [name]: value,
      },
    }));
  };

  handleSubmit = async (e) => {
    e.preventDefault();

    if (!this.validateForm()) {
      return;
    }

    this.setState({ isSubmitting: true });

    try {
      await new Promise((resolve) => setTimeout(resolve, 1500));

      this.setState({
        isSubmitting: false,
        submitSuccess: true,
        formData: {
          name: "",
          email: "",
          subject: "",
          message: "",
        },
      });

      this.showNotification("Your message has been sent successfully!");

      setTimeout(() => {
        this.setState({ submitSuccess: false });
      }, 5000);
    } catch (error) {
      console.error("Error submitting form:", error);
      this.setState({
        isSubmitting: false,
        submitError:
          "There was an error sending your message. Please try again.",
      });

      this.showNotification("Failed to send message. Please try again.");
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

  hideNotificationAfterDelay = () => {
    if (this.notificationTimer) {
      clearTimeout(this.notificationTimer);
    }

    this.notificationTimer = setTimeout(() => {
      this.setState({ showNotification: false });
    }, 5000);
  };

  renderContactInfo() {
    return (
      <div className="contact-us-info-container">
        <h2 className="contact-us-info-title">Contact Information</h2>
        <p className="contact-us-info-description">
          Have questions or need assistance? Reach out to us through any of the
          channels below. We're here to help!
        </p>

        <div className="contact-us-info-items">
          <div className="contact-us-info-item">
            <div className="contact-us-info-icon">
              <Mail size={22} />
            </div>
            <div className="contact-us-info-content">
              <h3>Email Us</h3>
              <a href="mailto:support@getit.com">support@getit.com</a>
            </div>
          </div>

          <div className="contact-us-info-item">
            <div className="contact-us-info-icon">
              <Phone size={22} />
            </div>
            <div className="contact-us-info-content">
              <h3>Call Us</h3>
              <a href="tel:+12345678900">+1 (234) 567-890</a>
            </div>
          </div>

          <div className="contact-us-info-item">
            <div className="contact-us-info-icon">
              <MapPin size={22} />
            </div>
            <div className="contact-us-info-content">
              <h3>Location</h3>
              <address>
                123 Grocery Street
                <br />
                Fresh Market Square
                <br />
                New York, NY 10001
              </address>
            </div>
          </div>

          <div className="contact-us-info-item">
            <div className="contact-us-info-icon">
              <Clock size={22} />
            </div>
            <div className="contact-us-info-content">
              <h3>Business Hours</h3>
              <p>
                Monday - Friday:
                <br />
                9:00 AM - 8:00 PM
                <br />
                Saturday - Sunday:
                <br />
                10:00 AM - 6:00 PM
              </p>
            </div>
          </div>
        </div>

        <div className="contact-us-note">
          <AlertCircle size={20} />
          <p>
            For order-related inquiries, please have your order number ready to
            help us assist you more efficiently.
          </p>
        </div>
      </div>
    );
  }

  renderContactForm() {
    const { formData, errors, isSubmitting, submitSuccess } = this.state;

    return (
      <div className="contact-us-form-container">
        <h2 className="contact-us-form-title">Send Us a Message</h2>
        {submitSuccess && (
          <div className="contact-us-success-message">
            <Send size={20} />
            <span>Your message has been sent! We'll get back to you soon.</span>
          </div>
        )}
        <form className="contact-us-form" onSubmit={this.handleSubmit}>
          <div className="contact-us-form-group">
            <label htmlFor="name">Your Name</label>
            <input
              type="text"
              id="name"
              name="name"
              value={formData.name}
              onChange={this.handleChange}
              className={errors.name ? "contact-us-input-error" : ""}
              placeholder="Enter your full name"
              disabled={isSubmitting}
            />
            {errors.name && (
              <span className="contact-us-error">{errors.name}</span>
            )}
          </div>

          <div className="contact-us-form-group">
            <label htmlFor="email">Email Address</label>
            <input
              type="email"
              id="email"
              name="email"
              value={formData.email}
              onChange={this.handleChange}
              className={errors.email ? "contact-us-input-error" : ""}
              placeholder="Enter your email address"
              disabled={isSubmitting}
            />
            {errors.email && (
              <span className="contact-us-error">{errors.email}</span>
            )}
          </div>

          <div className="contact-us-form-group">
            <label htmlFor="subject">Subject</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={this.handleChange}
              className={errors.subject ? "contact-us-input-error" : ""}
              placeholder="Enter message subject"
              disabled={isSubmitting}
            />
            {errors.subject && (
              <span className="contact-us-error">{errors.subject}</span>
            )}
          </div>

          <div className="contact-us-form-group">
            <label htmlFor="message">Message</label>
            <textarea
              id="message"
              name="message"
              value={formData.message}
              onChange={this.handleChange}
              className={errors.message ? "contact-us-input-error" : ""}
              placeholder="Enter your message"
              rows="5"
              disabled={isSubmitting}
            ></textarea>
            {errors.message && (
              <span className="contact-us-error">{errors.message}</span>
            )}
          </div>

          <button
            type="submit"
            className={`contact-us-submit-button ${
              isSubmitting ? "contact-us-button-loading" : ""
            }`}
            disabled={isSubmitting}
          >
            {isSubmitting ? (
              <>
                <span className="contact-us-loading-spinner"></span>
                <span>Sending...</span>
              </>
            ) : (
              <>
                <span>Send Message</span>
                <Send size={18} className="contact-us-btn-icon" />
              </>
            )}
          </button>
        </form>
      </div>
    );
  }

  renderMap() {
    return (
      <div className="contact-us-map-container">
        <div className="contact-us-map-header">
          <MapPin size={20} />
          <h3>Find Us on the Map</h3>
        </div>
        <iframe
          title="GetIt Location"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d387193.305935303!2d-74.25986548248684!3d40.69714941932609!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x89c24fa5d33f083b%3A0xc80b8f06e177fe62!2sNew%20York%2C%20NY%2C%20USA!5e0!3m2!1sen!2sin!4v1621603892543!5m2!1sen!2sin"
          style={{ border: 0 }}
          allowFullScreen=""
          loading="lazy"
          className="contact-us-map"
        ></iframe>
      </div>
    );
  }

  // Render notification
  renderNotification() {
    const { showNotification, notificationMessage } = this.state;

    if (!showNotification || !notificationMessage) return null;

    return (
      <div className="contact-us-notification">
        <div className="contact-us-notification-icon">
          {notificationMessage.includes("success") ? (
            <Send size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
        </div>
        <span>{notificationMessage}</span>
      </div>
    );
  }

  render() {
    return (
      <>
        <Navbar />
        <div className="contact-us-page">
          <div className="contact-us-hero">
            <div className="contact-us-hero-content">
              <h1>Contact Us</h1>
              <p>We'd love to hear from you. Let us know how we can help.</p>
              <div className="contact-us-hero-links">
                <a href="#contact-info" className="contact-us-scroll-link">
                  Contact Info
                </a>
                <a href="#contact-form" className="contact-us-scroll-link">
                  Send Message
                </a>
                <a href="#contact-map" className="contact-us-scroll-link">
                  View Location
                </a>
              </div>
            </div>
            <div className="contact-us-hero-decoration">
              <div className="contact-us-hero-circle"></div>
            </div>
          </div>

          <div className="contact-us-container">
            <div id="contact-info" className="contact-us-scroll-animate">
              {this.renderContactInfo()}
            </div>

            <div id="contact-form" className="contact-us-scroll-animate">
              {this.renderContactForm()}
            </div>

            <div id="contact-map" className="contact-us-scroll-animate">
              {this.renderMap()}
            </div>
          </div>

          {this.renderNotification()}
        </div>
        <Footer />
      </>
    );
  }
}

export default ContactUsPage;
