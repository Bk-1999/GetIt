import { Routes, Route } from "react-router-dom";

import LoginPage from "./components/LoginPage";
import ProductListPage from "./components/ProductListPage";
import SignupPage from "./components/SignupPage";
import UserDashboard from "./components/UserDashboard";
import Cart from "./components/Cart";
import WishlistPage from "./components/WishlistPage";
import FAQPage from "./components/FAQsPage";
import OrdersPage from "./components/OrdersPage";
import ContactPage from "./components/ContactPage";
import GIAchat from "./components/GIAchat";
import Deliveries from "./components/Deliveries";
import "./App.css";

const App = () => (
  <>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/" element={<ProductListPage />} />
      <Route path="/products" element={<ProductListPage />} />
      <Route path="/dashboard" element={<UserDashboard />} />
      <Route path="/cart" element={<Cart />} />
      <Route path="/wishlist" element={<WishlistPage />} />
      <Route path="/deliveries" element={<Deliveries />} />
      <Route path="/orders" element={<OrdersPage />} />
      <Route path="/faqs" element={<FAQPage />} />
      <Route path="/contact-us" element={<ContactPage />} />
    </Routes>

    <GIAchat />
  </>
);

export default App;
