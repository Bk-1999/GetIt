import { Component } from "react";
import { Link } from "react-router-dom";
import {
  Facebook,
  Twitter,
  Instagram,
  Mail,
  PhoneCall,
  MapPin,
} from "lucide-react";
import "./Footer.css";

class Footer extends Component {
  render() {
    const currentYear = new Date().getFullYear();

    return (
      <footer className="footer">
        <div className="footer-container">
          <div className="footer-grid">
            {/* Company Info */}
            <div className="footer-section">
              <Link to="/" className="footer-logo">
                GetIt
              </Link>
              <p className="footer-description">
                Your one-stop destination for all your shopping needs with fast
                delivery and excellent customer service.
              </p>
              <div className="social-links">
                <a href="#" className="social-link">
                  <Facebook size={20} />
                </a>
                <a href="#" className="social-link">
                  <Twitter size={20} />
                </a>
                <a href="#" className="social-link">
                  <Instagram size={20} />
                </a>
              </div>
            </div>

            {/* Quick Links */}
            <div className="footer-section">
              <h3 className="footer-heading">Quick Links</h3>
              <ul className="footer-links">
                <li>
                  <Link to="/" className="footer-link">
                    Home
                  </Link>
                </li>
                <li>
                  <Link to="/" className="footer-link">
                    Shop
                  </Link>
                </li>

                <li>
                  <Link to="/faqs" className="footer-link">
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link to="/contact-us" className="footer-link">
                    Contact
                  </Link>
                </li>
              </ul>
            </div>

            {/* Support */}
            <div className="footer-section">
              <h3 className="footer-heading">Support</h3>
              <ul className="footer-links">
                <li>
                  <Link to="/shipping" className="footer-link">
                    Shipping Policy
                  </Link>
                </li>
                <li>
                  <Link to="/returns" className="footer-link">
                    Returns & Refunds
                  </Link>
                </li>
                <li>
                  <Link to="/privacy" className="footer-link">
                    Privacy Policy
                  </Link>
                </li>
                <li>
                  <Link to="/terms" className="footer-link">
                    Terms & Conditions
                  </Link>
                </li>
              </ul>
            </div>

            {/* Contact Info */}
            <div className="footer-section">
              <h3 className="footer-heading">Contact Us</h3>
              <div className="contact-info">
                <div className="contact-item">
                  <MapPin size={18} className="footer-contact-icon" />
                  <span>123 Commerce St, Market City, MC 12345</span>
                </div>
                <div className="contact-item">
                  <PhoneCall size={18} className="footer-contact-icon" />
                  <span>(555) 123-4567</span>
                </div>
                <div className="contact-item">
                  <Mail size={18} className="footer-contact-icon" />
                  <span>support@getit.com</span>
                </div>
              </div>
            </div>
          </div>

          {/* Newsletter */}
          <div className="newsletter">
            <h3 className="newsletter-heading">Subscribe to Our Newsletter</h3>
            <p className="newsletter-text">
              Stay updated with our latest offers and products
            </p>
            <form className="newsletter-form">
              <input
                type="email"
                placeholder="Your email address"
                className="newsletter-input"
                required
              />
              <button type="submit" className="newsletter-button">
                Subscribe
              </button>
            </form>
          </div>

          {/* Copyright */}
          <div className="copyright">
            <p>&copy; {currentYear} GetIt. All rights reserved.</p>
            <div className="payment-methods">
              <span>We accept:</span>
              <div className="payment-icons">
                <span className="payment-icon">Visa</span>
                <span className="payment-icon">MC</span>
                <span className="payment-icon">Amex</span>
                <span className="payment-icon">PayPal</span>
              </div>
            </div>
          </div>
        </div>
      </footer>
    );
  }
}

export default Footer;
