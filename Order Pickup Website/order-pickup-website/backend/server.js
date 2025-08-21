const express = require("express");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cors = require("cors");
const path = require("path");
const multer = require("multer");
const fs = require("fs");
require("dotenv").config();

// Initialize express app
const app = express();

// Core middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));

// CORS configuration for production

app.use(
  cors({
    origin: function (origin, callback) {
      if (!origin) return callback(null, true);

      if (process.env.NODE_ENV !== "production") {
        return callback(null, true);
      }

      // Netlify domain and Local host
      const allowedOrigins = [
        "https://getit-orders.netlify.app",
        "http://localhost:3000",
      ];

      // Check if the origin is allowed
      if (allowedOrigins.indexOf(origin) !== -1) {
        callback(null, true);
      } else {
        console.error(`CORS blocked: ${origin} not allowed`);
        callback(new Error("Not allowed by CORS"));
      }
    },
    methods: "GET,HEAD,PUT,PATCH,POST,DELETE,OPTIONS",
    credentials: true,
    preflightContinue: false,
    optionsSuccessStatus: 204,
    allowedHeaders: [
      "Content-Type",
      "Authorization",
      "x-auth-token",
      "X-Debug-Info",
    ],
  })
);

// Request logging middleware
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  if (req.method === "POST" || req.method === "PUT") {
    console.log("Request body:", req.body);
  }
  console.log(
    "Request headers:",
    req.headers["x-auth-token"] ? "Token present" : "No token"
  );
  next();
});

// Serve static files from the uploads directory
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// MongoDB Connection
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log("MongoDB Connected...");
  } catch (err) {
    console.error("MongoDB connection error:", err.message);
    process.exit(1);
  }
};

// Connect to database
connectDB();

// User Model Schema
const UserSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
  },
  password: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    default: "",
  },
  phone: {
    type: String,
    default: "",
  },
  address: {
    type: String,
    default: "",
  },
  profileImage: {
    type: String,
    default: null,
  },
  role: {
    type: String,
    enum: ["customer", "delivery_partner", "admin"],
    default: "customer",
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Create the User model
const User = mongoose.model("User", UserSchema);

// Cart Model Schema
const CartItemSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  productId: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  quantity: {
    type: String,
    required: true,
  },
  unit: {
    type: String,
    required: true,
  },
  cartQuantity: {
    type: Number,
    required: true,
    default: 1,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

const CartItem = mongoose.model("CartItem", CartItemSchema);

// Wishlist Model Schema
const WishlistItemSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  productId: {
    type: Number,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
  },
  image: {
    type: String,
    required: true,
  },
  category: {
    type: String,
    required: true,
  },
  quantity: {
    type: String,
    required: true,
  },
  unit: {
    type: String,
    required: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

WishlistItemSchema.index({ user: 1, productId: 1 }, { unique: true });

const WishlistItem = mongoose.model("WishlistItem", WishlistItemSchema);

// Order Model Schema
const OrderSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },
  orderId: {
    type: String,
    required: true,
    unique: true,
  },
  items: [
    {
      productId: Number,
      name: String,
      price: Number,
      category: String,
      quantity: String,
      unit: String,
      cartQuantity: Number,
      image: String,
    },
  ],
  subtotal: {
    type: Number,
    required: true,
  },
  tax: {
    type: Number,
    required: true,
  },
  shipping: {
    type: Number,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
  shippingInfo: {
    fullName: String,
    address: String,
    city: String,
    postalCode: String,
    phone: String,
  },
  paymentInfo: {
    method: {
      type: String,
      enum: ["card", "paypal", "upi"],
      required: true,
    },
    cardNumber: String,
    cardholderName: String,
    lastFour: String,
  },
  deliveryPartner: {
    id: Number,
    name: String,
    rating: Number,
    image: String,
  },
  estimatedDeliveryTime: Number,
  status: {
    type: String,
    enum: ["pending", "confirmed", "on the way", "delivered", "cancelled"],
    default: "pending",
  },
  orderDate: {
    type: Date,
    default: Date.now,
  },
  deliveryDate: {
    type: Date,
    default: null,
  },
});

const Order = mongoose.model("Order", OrderSchema);

// Set up multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = "./uploads/profile";
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    //  unique filename with timestamp
    const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
    const fileExt = path.extname(file.originalname);
    cb(null, "user-" + req.user.id + "-" + uniqueSuffix + fileExt);
  },
});

// File filter for images
const fileFilter = (req, file, cb) => {
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  } else {
    cb(new Error("Only image files are allowed!"), false);
  }
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
});

// JWT auth middleware
const auth = async (req, res, next) => {
  // Get token from header
  const token = req.header("x-auth-token");

  // Check if no token
  if (!token) {
    return res.status(401).json({ msg: "No token, authorization denied" });
  }

  // Verify token
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || "mysecrettoken"
    );

    try {
      const currentUser = await User.findById(decoded.user.id).select(
        "-password"
      );
      if (!currentUser) {
        return res.status(401).json({ msg: "User not found" });
      }

      req.user = {
        id: currentUser._id,
        role: currentUser.role,
      };
      next();
    } catch (dbErr) {
      console.error("Database error in auth middleware:", dbErr);
      res.status(500).json({ msg: "Server error" });
    }
  } catch (err) {
    console.error("Token verification error:", err);
    res.status(401).json({ msg: "Token is not valid" });
  }
};

// API Routes

app.get("/", (req, res) => {
  res.send("API Running");
});

app.get("/api/test", (req, res) => {
  res.json({ message: "API is working!" });
});

// @route   POST api/users
// @desc    Register new user
// @access  Public
app.post("/api/users", async (req, res) => {
  const { email, password, role } = req.body;

  try {
    // Check if user exists
    let user = await User.findOne({ email });

    if (user) {
      return res.status(400).json({ msg: "User already exists" });
    }

    // Create new user
    user = new User({
      email,
      password,
      role: role || "customer",
    });

    // Encrypt password
    const salt = await bcrypt.genSalt(10);
    user.password = await bcrypt.hash(password, salt);

    // Save user to database
    await user.save();

    // Create JWT Payload
    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    // Sign token
    jwt.sign(
      payload,
      process.env.JWT_SECRET || "mysecrettoken",
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error("Error in POST /api/users:", err.message);
    res.status(500).send("Server error");
  }
});

// @route   POST api/auth
// @desc    Authenticate user & get token (Login)
// @access  Public
app.post("/api/auth", async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if user exists
    let user = await User.findOne({ email });

    if (!user) {
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    // Check password
    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({ msg: "Invalid Credentials" });
    }

    // Create JWT Payload
    const payload = {
      user: {
        id: user.id,
        role: user.role,
      },
    };

    // Sign token
    jwt.sign(
      payload,
      process.env.JWT_SECRET || "mysecrettoken",
      { expiresIn: "5h" },
      (err, token) => {
        if (err) throw err;
        res.json({ token });
      }
    );
  } catch (err) {
    console.error("Error in POST /api/auth:", err.message);
    res.status(500).send("Server error");
  }
});

// @route   GET api/auth/user
// @desc    Get user data
// @access  Private
app.get("/api/auth/user", auth, async (req, res) => {
  try {
    // Get user without password
    const user = await User.findById(req.user.id).select("-password");
    res.json(user);
  } catch (err) {
    console.error("Error in GET /api/auth/user:", err.message);
    res.status(500).send("Server Error");
  }
});

// @route   PUT api/users/profile
// @desc    Update user profile
// @access  Private
app.put(
  "/api/users/profile",
  auth,
  (req, res, next) => {
    console.log("Initial request body:", req.body);

    upload.single("profileImage")(req, res, (err) => {
      if (err) {
        return next(err);
      }
      console.log("After multer middleware - Request body:", req.body);
      next();
    });
  },
  async (req, res) => {
    try {
      console.log("Profile update request received");
      console.log("Request body:", req.body);
      console.log("File:", req.file);

      // Extract fields from request body
      const { name, email, phone, address, role } = req.body;
      console.log("Extracted fields for update:", {
        name,
        email,
        phone,
        address,
        role,
      });

      // Check if email already exists with a different user
      if (email) {
        const existingUser = await User.findOne({ email });
        if (
          existingUser &&
          existingUser._id.toString() !== req.user.id.toString()
        ) {
          return res.status(400).json({ msg: "Email already in use" });
        }
      }

      const updateData = {};
      if (name !== undefined) updateData.name = name;
      if (email !== undefined) updateData.email = email;
      if (phone !== undefined) updateData.phone = phone;
      if (address !== undefined) updateData.address = address;

      if (
        role !== undefined &&
        ["customer", "delivery_partner", "admin"].includes(role)
      ) {
        updateData.role = role;
      }

      // Handle profile image
      if (req.file) {
        // Get the current user to check for existing profile image
        const currentUser = await User.findById(req.user.id);

        // Delete previous profile image if exists
        if (currentUser && currentUser.profileImage) {
          try {
            const imagePath = currentUser.profileImage.replace(/^\//, "");
            const oldImagePath = path.join(__dirname, imagePath);

            if (fs.existsSync(oldImagePath)) {
              fs.unlinkSync(oldImagePath);
            }
          } catch (err) {
            console.error("Error deleting old image:", err);
          }
        }

        // Add new profile image path to update data
        updateData.profileImage = `/uploads/profile/${req.file.filename}`;
      }

      console.log("Update data to be applied:", updateData);

      const updatedUser = await User.findByIdAndUpdate(
        req.user.id,
        updateData,
        {
          new: true,
          runValidators: true,
        }
      ).select("-password");

      if (!updatedUser) {
        return res.status(404).json({ msg: "User not found" });
      }

      console.log("User updated successfully:", updatedUser);
      res.json(updatedUser);
    } catch (err) {
      console.error("Error in PUT /api/users/profile:", err.message);
      res.status(500).json({ msg: "Server Error", error: err.message });
    }
  }
);

// Cart Routes
// ==============================

// @route   GET api/cart
// @desc    Get user's cart
// @access  Private
app.get("/api/cart", auth, async (req, res) => {
  try {
    console.log("GET /api/cart - User ID:", req.user.id);
    const cartItems = await CartItem.find({ user: req.user.id });
    console.log(`Found ${cartItems.length} cart items`);
    res.json(cartItems);
  } catch (err) {
    console.error("Error in GET /api/cart:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// @route   POST api/cart
// @desc    Add item to cart
// @access  Private
app.post("/api/cart", auth, async (req, res) => {
  try {
    console.log("POST /api/cart - User ID:", req.user.id);
    console.log("Request body:", req.body);

    const productId = req.body.productId || req.body.id;
    const { name, price, image, category, quantity, unit } = req.body;

    if (!productId) {
      return res.status(400).json({ msg: "Product ID is required" });
    }

    const cartData = {
      user: req.user.id,
      productId: productId,
      name: name || "Product",
      price: price || 0,
      image: image || "placeholder.jpg",
      category: category || "General",
      quantity: quantity || "1",
      unit: unit || "pc",
      cartQuantity: 1,
    };

    // Find user's cart item
    let cartItem = await CartItem.findOne({
      user: req.user.id,
      productId: productId,
    });

    if (cartItem) {
      // Update quantity if item exists
      cartItem.cartQuantity += 1;
      await cartItem.save();
      console.log(
        "Updated existing cart item quantity to:",
        cartItem.cartQuantity
      );
    } else {
      // Create new cart item
      cartItem = new CartItem(cartData);
      await cartItem.save();
      console.log("Created new cart item:", cartItem);
    }

    // Return all cart items
    const cartItems = await CartItem.find({ user: req.user.id });
    console.log(`Returning ${cartItems.length} cart items`);
    res.json(cartItems);
  } catch (err) {
    console.error("Error in POST /api/cart:", err);
    console.error(err.stack);
    res.status(500).json({
      msg: "Server Error",
      error: err.message,
      stack: err.stack,
    });
  }
});

// @route   DELETE api/cart/:id
// @desc    Remove item from cart
// @access  Private
app.delete("/api/cart/:id", auth, async (req, res) => {
  try {
    console.log(`DELETE /api/cart/${req.params.id} - User ID:`, req.user.id);

    const result = await CartItem.findOneAndDelete({
      user: req.user.id,
      productId: req.params.id,
    });

    console.log("Delete result:", result);

    if (!result) {
      return res.status(404).json({ msg: "Cart item not found" });
    }

    // Return updated cart
    const cartItems = await CartItem.find({ user: req.user.id });
    console.log(`Returning ${cartItems.length} cart items after deletion`);
    res.json(cartItems);
  } catch (err) {
    console.error("Error in DELETE /api/cart:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// @route   PUT api/cart/:id
// @desc    Update cart item quantity
// @access  Private
app.put("/api/cart/:id", auth, async (req, res) => {
  try {
    console.log(`PUT /api/cart/${req.params.id} - User ID:`, req.user.id);
    console.log("Request body:", req.body);

    const { cartQuantity } = req.body;

    if (cartQuantity === undefined) {
      return res.status(400).json({ msg: "Cart quantity is required" });
    }

    // Find and update cart item
    const cartItem = await CartItem.findOneAndUpdate(
      { user: req.user.id, productId: req.params.id },
      { $set: { cartQuantity: cartQuantity } },
      { new: true }
    );

    if (!cartItem) {
      return res.status(404).json({ msg: "Cart item not found" });
    }

    console.log("Updated cart item:", cartItem);

    // Return updated cart
    const cartItems = await CartItem.find({ user: req.user.id });
    console.log(`Returning ${cartItems.length} cart items after update`);
    res.json(cartItems);
  } catch (err) {
    console.error("Error in PUT /api/cart:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// Wishlist Routes
// ==============================

// @route   GET api/wishlist
// @desc    Get user's wishlist
// @access  Private
app.get("/api/wishlist", auth, async (req, res) => {
  try {
    console.log("GET /api/wishlist - User ID:", req.user.id);
    const wishlistItems = await WishlistItem.find({ user: req.user.id });
    console.log(`Found ${wishlistItems.length} wishlist items`);
    res.json(wishlistItems);
  } catch (err) {
    console.error("Error in GET /api/wishlist:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// @route   POST api/wishlist
// @desc    Add item to wishlist
// @access  Private
app.post("/api/wishlist", auth, async (req, res) => {
  try {
    console.log("POST /api/wishlist - User ID:", req.user.id);
    console.log("Request body:", req.body);

    const productId = req.body.productId || req.body.id;
    const { name, price, image, category, quantity, unit } = req.body;

    if (!productId) {
      return res.status(400).json({ msg: "Product ID is required" });
    }

    // Check if already in wishlist
    const existingItem = await WishlistItem.findOne({
      user: req.user.id,
      productId: productId,
    });

    if (existingItem) {
      return res.status(400).json({ msg: "Item already in wishlist" });
    }

    const wishlistData = {
      user: req.user.id,
      productId: productId,
      name: name || "Product",
      price: price || 0,
      image: image || "placeholder.jpg",
      category: category || "General",
      quantity: quantity || "1",
      unit: unit || "pc",
    };

    // Create new wishlist item
    const wishlistItem = new WishlistItem(wishlistData);
    await wishlistItem.save();
    console.log("Created new wishlist item:", wishlistItem);

    // Return all wishlist items
    const wishlistItems = await WishlistItem.find({ user: req.user.id });
    console.log(`Returning ${wishlistItems.length} wishlist items`);
    res.json(wishlistItems);
  } catch (err) {
    console.error("Error in POST /api/wishlist:", err);
    console.error(err.stack);

    if (err.code === 11000) {
      return res.status(400).json({
        msg: "This item is already in your wishlist",
        error: "Duplicate item",
      });
    }

    res.status(500).json({
      msg: "Server Error",
      error: err.message,
      stack: err.stack,
    });
  }
});

// @route   DELETE api/wishlist/:id
// @desc    Remove item from wishlist
// @access  Private
app.delete("/api/wishlist/:id", auth, async (req, res) => {
  try {
    console.log(
      `DELETE /api/wishlist/${req.params.id} - User ID:`,
      req.user.id
    );

    const result = await WishlistItem.findOneAndDelete({
      user: req.user.id,
      productId: req.params.id,
    });

    console.log("Delete result:", result);

    if (!result) {
      return res.status(404).json({ msg: "Wishlist item not found" });
    }

    // Return updated wishlist
    const wishlistItems = await WishlistItem.find({ user: req.user.id });
    console.log(
      `Returning ${wishlistItems.length} wishlist items after deletion`
    );
    res.json(wishlistItems);
  } catch (err) {
    console.error("Error in DELETE /api/wishlist:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// Debugging endpoints
app.get("/api/wishlist-debug", (req, res) => {
  // Get all registered routes
  const routes = [];
  app._router.stack.forEach((middleware) => {
    if (middleware.route) {
      routes.push({
        path: middleware.route.path,
        methods: Object.keys(middleware.route.methods),
      });
    }
  });

  res.json({
    message: "Wishlist debug endpoint",
    routes: routes.filter((route) => route.path.includes("wishlist")),
  });
});

// Test endpoint to check if the server is responding
app.get("/api/wishlist-test", (req, res) => {
  res.json({ message: "Wishlist API is working!" });
});

// @route   POST api/orders
// @desc    Create a new order
// @access  Private
app.post("/api/orders", auth, async (req, res) => {
  try {
    console.log("POST /api/orders - User ID:", req.user.id);
    console.log("Request body:", req.body);

    const {
      orderId,
      items,
      subtotal,
      tax,
      shipping,
      total,
      shippingInfo,
      paymentInfo,
      deliveryPartner,
      estimatedDeliveryTime,
      status,
    } = req.body;

    let securePaymentInfo = {
      method: paymentInfo.method,
    };

    if (paymentInfo.method === "card" && paymentInfo.cardNumber) {
      const cardNum = paymentInfo.cardNumber.replace(/\s/g, "");
      securePaymentInfo.lastFour = cardNum.slice(-4);
      securePaymentInfo.cardholderName = paymentInfo.cardholderName;
    }

    // Create new order
    const newOrder = new Order({
      user: req.user.id,
      orderId,
      items,
      subtotal,
      tax,
      shipping,
      total,
      shippingInfo,
      paymentInfo: securePaymentInfo,
      deliveryPartner,
      estimatedDeliveryTime,
      status: status || "confirmed",
    });

    const savedOrder = await newOrder.save();
    console.log("Created new order:", savedOrder.orderId);

    // If order is successful, clear the user's cart
    if (savedOrder) {
      await CartItem.deleteMany({ user: req.user.id });
    }

    res.json(savedOrder);
  } catch (err) {
    console.error("Error in POST /api/orders:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// @route   GET api/orders
// @desc    Get user's orders
// @access  Private
app.get("/api/orders", auth, async (req, res) => {
  try {
    console.log("GET /api/orders - User ID:", req.user.id);
    const orders = await Order.find({ user: req.user.id }).sort({
      orderDate: -1,
    });
    console.log(`Found ${orders.length} orders`);
    res.json(orders);
  } catch (err) {
    console.error("Error in GET /api/orders:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// @route   GET api/orders/:id
// @desc    Get order by ID
// @access  Private
app.get("/api/orders/:id", auth, async (req, res) => {
  try {
    console.log(`GET /api/orders/${req.params.id} - User ID:`, req.user.id);

    const order = await Order.findOne({
      orderId: req.params.id,
      user: req.user.id,
    });

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    res.json(order);
  } catch (err) {
    console.error("Error in GET /api/orders/:id:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// @route   PUT api/orders/:id
// @desc    Update order status
// @access  Private
app.put("/api/orders/:id", auth, async (req, res) => {
  try {
    console.log(`PUT /api/orders/${req.params.id} - User ID:`, req.user.id);
    console.log("Update data:", req.body);

    const { status, deliveryPartner } = req.body;

    const updateData = {};
    if (status) updateData.status = status;
    if (status === "delivered") updateData.deliveryDate = new Date();
    if (deliveryPartner) updateData.deliveryPartner = deliveryPartner;

    const order = await Order.findOneAndUpdate(
      { orderId: req.params.id, user: req.user.id },
      { $set: updateData },
      { new: true }
    );

    if (!order) {
      return res.status(404).json({ msg: "Order not found" });
    }

    res.json(order);
  } catch (err) {
    console.error("Error in PUT /api/orders/:id:", err);
    res.status(500).json({ msg: "Server Error", error: err.message });
  }
});

// Error handling middleware
const errorHandler = (err, req, res, next) => {
  console.error("Error:", err);

  // Handle Multer errors
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res
        .status(400)
        .json({ msg: "File size too large. Maximum size is 5MB." });
    }
    return res.status(400).json({ msg: `Upload error: ${err.message}` });
  }

  // Handle other errors
  res.status(500).json({ msg: "Server error", error: err.message });
};

app.use((req, res) => {
  if (req.method === "OPTIONS") {
    return res.status(204).end();
  }

  console.log(`404 Not Found: ${req.method} ${req.originalUrl}`);
  res.status(404).json({
    msg: `Cannot ${req.method} ${req.originalUrl}`,
    note: "This route does not exist",
  });
});

app.use(errorHandler);

// Define PORT
const PORT = process.env.PORT || 5000;

// Log all registered routes for debugging
console.log("Registered routes:");
// app._router.stack.forEach((r) => {
//   if (r.route && r.route.path) {
//     Object.keys(r.route.methods).forEach((method) => {
//       console.log(`${method.toUpperCase()} ${r.route.path}`);
//     });
//   }
// });

// Start server
app.listen(PORT, () =>
  console.log(
    `Server running in ${
      process.env.NODE_ENV || "development"
    } mode on port ${PORT}`
  )
);

module.exports = app;
