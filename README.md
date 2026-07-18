# HS Aquatics E-Commerce Backend Service

Welcome to the production-grade, highly scalable backend engine for **HS Aquatics**, a premium aquarium livestock e-commerce platform. This service is designed to manage users, livestock catalogs, orders, and payment integrations with top-tier security, speed, and reliability.

---

## Folder Structure Tree Diagram

```text
├── config/
│   └── db.js                 # MongoDB database connection configuration via Mongoose
├── controllers/
│   ├── authController.js     # User registration and authentication handlers
│   ├── checkoutController.js # Razorpay order creation & payment signature verification
│   └── productController.js  # Product retrieval, search, filter, and admin CRUD
├── middleware/
│   ├── adminMiddleware.js    # Restricts routes to administrators only
│   ├── authMiddleware.js     # Extracts, decodes, and validates bearer JWTs
│   └── errorMiddleware.js    # Global 404 router and centralized error formatter
├── models/
│   ├── Order.js              # Order schema tracking purchased items, total, and status
│   ├── Product.js            # Livestock/Equipment schema with pre-save inventory checks
│   └── User.js               # Hashed-credential user schema with default-hidden passwords
├── routes/
│   ├── authRoutes.js         # Routes for sign up and sign in
│   ├── checkoutRoutes.js     # Secure checkout and payment verification routes
│   └── productRoutes.js      # Public browse and private administrative product routes
├── .env.example              # Template containing all environment variable keys
├── package.json              # App dependencies, engines, and execution scripts
├── server.js                 # Main server boots Express & integrates Vite dev-server
└── README.md                 # Service installation, execution, and architectural guide
```

---

## Prerequisites

Ensure you have the following environments installed on your machine:
- **Node.js** (v18.0.0 or higher)
- **npm** (v9.0.0 or higher) or Yarn / pnpm
- **MongoDB** running locally or a remote MongoDB Atlas connection URI

---

## Installation & Setup

1. **Install Dependencies:**
   Install all the package requirements for development and production:
   ```bash
   npm install express mongoose jsonwebtoken bcryptjs razorpay cors helmet express-async-handler dotenv
   ```

   Install development tools like `nodemon`:
   ```bash
   npm install -D nodemon
   ```

2. **Configure Environment Variables:**
   Create a `.env` file in the root folder of the project and populate it with your credentials matching the `.env.example`:
   ```env
   PORT=3000
   MONGO_URI=mongodb://localhost:27017/hs_aquatics
   JWT_SECRET=your_super_secure_jwt_secret_key_here
   JWT_EXPIRES_IN=7d
   RAZORPAY_KEY_ID=rzp_test_yourkeyidhere
   RAZORPAY_KEY_SECRET=yourkeysecrethere
   ```

---

## Running the Server Locally

To start the full-stack development environment featuring automatic hot-reloads of server code, execute:

```bash
npm run dev
```

The server automatically starts and listens on `http://localhost:3000`. It mounts the frontend Vite bundler as a development middleware, giving you a unified, high-performance workspace.

---

## Production Deployment

To run this application in a production-ready container or hosting environment:

1. **Build the client bundle:**
   ```bash
   npm run build
   ```
2. **Start the server in production mode:**
   ```bash
   NODE_ENV=production npm start
   ```

In production mode, the server stops mounting the Vite bundler dynamically and serves pre-built static client files from the `dist/` folder for maximum performance and minimum cold-start times.

---

## Architectural Highlights

### 🛡️ Secure Payment Verification
Our Razorpay payment verifier uses a cryptographically secure, timing-safe equality check (`crypto.timingSafeEqual`) to verify signatures. This shields the backend from timing side-channel attacks designed to crack verification secrets.

### 💵 Locked Pricing Snapshots
To prevent price manipulation attacks, order items store a physical price snapshot fetched directly from MongoDB at the exact second the checkout is initiated. Frontend prices are never trusted.

### ⏱️ Automated Claim Window Expiration
Since livestock transport involves fragile live animals, our Order database dynamically handles delivery times and calculates a strict `liveArrivalGuaranteeExpiresAt` timestamp set to exactly `deliveredAt + 24 hours` once an order is marked as "Delivered".

### 📦 Clean Dependency Initialization
SDKs (such as Razorpay) are initialized lazily inside active handlers instead of global module imports. This prevents your server from crashing on startup if credentials are temporarily missing or unconfigured.
