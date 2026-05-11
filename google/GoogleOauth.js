import { google } from "googleapis";
import { loadTokens, saveTokens } from "./tokenStore.js";
import dotenv from "dotenv";
const SCOPES = ["https://www.googleapis.com/auth/drive.file"];
dotenv.config({ quiet: true });

export const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  process.env.GOOGLE_REDIRECT_URI
);

// Load tokens on server start
const tokens = loadTokens();
if (tokens) oauth2Client.setCredentials(tokens);

// Generate consent URL
export const getAuthUrl = () =>
  oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: SCOPES,
    prompt: "consent",
  });

// Set tokens in memory and save to file
export const setTokens = (tokens) => {
  oauth2Client.setCredentials(tokens);
  saveTokens(tokens);
};

// Get Drive client dynamically (after tokens are set)
export const getDriveClient = () => {
  if (
    !oauth2Client.credentials ||
    Object.keys(oauth2Client.credentials).length === 0
  ) {
    throw new Error(
      "No OAuth tokens set. Authorize first at /api/oauth/auth/url"
    );
  }
  return google.drive({ version: "v3", auth: oauth2Client });
};
