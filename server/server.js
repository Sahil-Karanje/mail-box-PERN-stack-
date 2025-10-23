import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import authRoutes from "./routes/authRoutes.js";
import models from "./models/index.js";
import mailRoutes from "./routes/mailRoutes.js";
import "./middlewares/scheduler.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware

app.use(express.json());
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true, 
  })
);
app.use(express.urlencoded({ extended: true }));
app.use("/uploads", express.static("uploads"));

// Routes
app.use("/api/auth", authRoutes);
app.use("/api/mails", mailRoutes);

// Database Connection and Server Start
const startServer = async () => {
  try {
    await models.sequelize.authenticate();
    console.log("✅ PostgreSQL connected via Sequelize");

    await models.sequelize.sync(); // optional: sync models to DB
    console.log("✅ Models synchronized");

    app.listen(PORT, () => {
      console.log(`🚀 Server is running at http://localhost:${PORT}`);
    });
  } catch (err) {
    console.error("❌ Database connection failed:", err);
    process.exit(1); // exit if DB fails
  }
};

startServer();
