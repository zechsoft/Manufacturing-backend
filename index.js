import express from "express";
import dotenv from "dotenv";
dotenv.config();
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
// import {v2 as cloudinary} from "cloudinary"
import { connectDB } from "./db/connectDB.js";
import uploadRoutes from "./uploads/routes/upload.routes.js";


const app = express();
const PORT = process.env.PORT || 5000;
const __dirname = path.resolve();

// CORS configuration for cookie-based authentication
const corsOptions = {
  origin: function (origin, callback) {
    console.log('CORS Origin check:', origin);
    
    // Allow requests with no origin (like mobile apps, curl, or same-origin)
    if (!origin) return callback(null, true);
    
    // Allowed origins for cookie-based auth
    const allowedOrigins = [
      'https://manufacturing-frontend-rose.vercel.app',
      'https://m-frontend-umber.vercel.app',
      'https://mfrontend.onrender.com',
      'http://localhost:3000',
      'http://localhost:5173',
    ];
    
    if (allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      console.error('CORS blocked origin:', origin);
      callback(new Error(`Origin ${origin} not allowed by CORS`));
    }
  },
  credentials: true, // CRITICAL for cookies
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: [
    'Origin',
    'X-Requested-With',
    'Content-Type',
    'Accept',
    'Authorization',
    'Cache-Control',
    'X-Access-Token',
    'Cookie'
  ],
  exposedHeaders: ['Set-Cookie'],
  optionsSuccessStatus: 200
};

app.use(cors(corsOptions));

// Cookie parser should come AFTER CORS
app.use(express.json()); 
app.use(cookieParser());

// Additional cookie configuration middleware
app.use((req, res, next) => {
  // Set secure cookie headers for production
  if (process.env.NODE_ENV === 'production') {
    res.cookie('SameSite', 'None');
    res.cookie('Secure', true);
  }
  next();
}); 

 // Ensure this is the correct path to your material route
// app.use("/api/upload", uploadRoutes);
//app.use("/api/planning", planningRoutes); // Serve static files for planning

// if (process.env.NODE_ENV === "production") {
// 	app.use(express.static(path.join(__dirname, "/frontend/dist")));

// 	app.get("*", (req, res) => {
// 		res.sendFile(path.resolve(__dirname, "frontend", "dist", "index.html"));
// 	});
// }

const startServer = async () => {
  try {
    await connectDB();

    // ✅ Now import routes
    const authRoutes = (await import("./routes/auth.route.js")).default;
    const customerRoutes = (await import("./routes/customer.route.js")).default;
    const engineerRoutes = (await import("./routes/engineer.route.js")).default;
    const materialRoutes = (await import("./routes/material.route.js")).default;
    const planningRoutes = (await import("./routes/planning.route.js")).default;
    const productionRoutes = (await import("./routes/production.route.js")).default;
    
    // ✅ Now register routes
    app.use("/api/auth", authRoutes);
    app.use("/api/customers", customerRoutes);
    app.use("/api/engineer", engineerRoutes);
    app.use("/api/materials", materialRoutes);
    app.use("/api/production", productionRoutes);
    app.use("/api/planning", planningRoutes);
    app.use("/api/engineer/documents", uploadRoutes);
    


    app.listen(PORT, () => {
      console.log("Server is running on port:", PORT);
    });
  } catch (error) {
    console.error("Failed to connect to database:", error);
    if (process.env.NODE_ENV !== 'production') {
      process.exit(1);
    }
  }
};


startServer();
export default app;