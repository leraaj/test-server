import express from "express";
import { getAuthUrl, setTokens, oauth2Client } from "../google/googleOAuth.js";

const router = express.Router();

// Step 1: Get Google consent URL
router.get("/auth/url", (req, res) => {
  const url = getAuthUrl();
  res.json({ url });
});

// Step 2: OAuth2 callback
router.get("/oauth2callback", async (req, res) => {
  const { code } = req.query;
  if (!code) return res.status(400).send("Missing code");

  try {
    const { tokens } = await oauth2Client.getToken(code);
    setTokens(tokens); // set in memory + save

    res.send("Google Drive authorized! You can now upload files.");
  } catch (err) {
    console.error(err);
    res.status(500).send("Error exchanging code for tokens");
  }
});

export default router;
