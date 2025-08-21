import { Component } from "react";
import "./index.css";

class GIAChat extends Component {
  state = {
    isOpen: false,
    query: "",
  };

  toggleChat = () => {
    this.setState((prevState) => ({
      isOpen: !prevState.isOpen,
    }));
  };

  closeChat = () => {
    this.setState({ isOpen: false });
  };

  handleQueryChange = (e) => {
    this.setState({ query: e.target.value });
  };

  handleSubmit = (e) => {
    e.preventDefault();
    console.log("Query submitted:", this.state.query);
    this.setState({ query: "" });
  };

  render() {
    const { isOpen, query } = this.state;

    return (
      <div className="gia-chat-container">
        {isOpen ? (
          <div className="gia-chat-window">
            <div className="gia-chat-header">
              <div className="gia-close-button" onClick={this.closeChat}>
                ✕
              </div>
              <div className="gia-chat-title">
                <div className="gia-logo">
                  <div className="gia-logo-circle"></div>
                </div>
                <div>
                  <h3>GIA</h3>
                  <div className="gia-beta-tag">beta</div>
                </div>
                <div className="gia-more-options">
                  <span>•••</span>
                </div>
              </div>
            </div>

            <div className="gia-chat-content">
              <div className="gia-welcome-message">
                <div className="gia-avatar">
                  <div className="gia-avatar-circle"></div>
                </div>
                <h2>Welcome back!</h2>
              </div>

              <div className="gia-deals-section">
                <h3>Save with these deals</h3>

                <p>
                  GIA(GetIt intelligent Assistant) is under development to help
                  you navigate, search, resolve your issues and place orders
                  faster!
                </p>

                <div className="gia-deal-option">
                  <span>Find deals for me</span>
                  <div className="gia-deal-icon">🕶️</div>
                </div>

                <div className="gia-deal-option">
                  <span>Show me the deals with the biggest savings</span>
                  <div className="gia-deal-icon">🧺</div>
                </div>
              </div>

              <div className="gia-shopping-section">
                <h3>Keep shopping for Groceries</h3>

                <div className="gia-deal-option">
                  <span>What are popular food items purchasing currently?</span>
                  <div className="gia-deal-icon">🍇</div>
                </div>
              </div>
            </div>

            <div className="gia-chat-input">
              <form onSubmit={this.handleSubmit}>
                <input
                  type="text"
                  placeholder="Search or ask a question"
                  value={query}
                  onChange={this.handleQueryChange}
                />
                <button type="submit">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <path
                      d="M22 2L11 13"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                    <path
                      d="M22 2L15 22L11 13L2 9L22 2Z"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </button>
              </form>
            </div>
          </div>
        ) : (
          <div className="gia-chat-button" onClick={this.toggleChat}>
            <div className="gia-button-icon">
              <svg
                viewBox="0 0 24 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M21 11.5C21.0034 12.8199 20.6951 14.1219 20.1 15.3C19.3944 16.7118 18.3098 17.8992 16.9674 18.7293C15.6251 19.5594 14.0782 19.9994 12.5 20C11.1801 20.0035 9.87812 19.6951 8.7 19.1L3 21L4.9 15.3C4.30493 14.1219 3.99656 12.8199 4 11.5C4.00061 9.92179 4.44061 8.37488 5.27072 7.03258C6.10083 5.69028 7.28825 4.6056 8.7 3.90003C9.87812 3.30496 11.1801 2.99659 12.5 3.00003H13C15.0843 3.11502 17.053 3.99479 18.5291 5.47089C20.0052 6.94699 20.885 8.91568 21 11V11.5Z"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
          </div>
        )}
      </div>
    );
  }
}

export default GIAChat;
