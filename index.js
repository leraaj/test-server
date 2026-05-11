import express from "express";
import dotenv from "dotenv";
import mongoose from "mongoose";
import cors from "cors";
import oauthRoutes from "./routes/oauth.js";
import driveRoutes from "./routes/GoogleRoutes.js";
import { loadTokens } from "./google/tokenStore.js";
import { setTokens } from "./google/googleOAuth.js";

dotenv.config({ quiet: true });

const app = express();
app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
  })
);

app.use(express.json());

// Routes
app.use("/api/oauth", oauthRoutes);
app.use("/api/drive", driveRoutes);

// Restore tokens on server start
const tokens = loadTokens();
if (tokens) setTokens(tokens);

mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("MongoDB connection error:", err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
