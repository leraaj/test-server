import fs from "fs";
import path from "path";
import { getDriveClient } from "../google/googleOAuth.js";

export const uploadResume = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0)
      return res.status(400).json({ error: "No files uploaded" });

    const { parentId } = req.body;
    const service = getDriveClient();
    const uploadedFiles = [];

    for (const file of req.files) {
      const requestBody = {
        name: file.originalname,
        ...(parentId ? { parents: [parentId] } : {}),
      };

      const media = {
        mimeType: file.mimetype,
        body: fs.createReadStream(file.path),
      };

      const result = await service.files.create({
        requestBody,
        media,
        fields: "id,name,parents",
        supportsAllDrives: true,
      });

      uploadedFiles.push(result.data);

      // Delete temp file
      fs.unlink(file.path, () => {});
    }

    res.json({ success: true, files: uploadedFiles });
  } catch (err) {
    console.error("Upload error:", err.message);
    res.status(500).json({ success: false, error: err.message });
  }
};
export const downloadFile = async (req, res) => {
  try {
    const { fileId } = req.params;
    if (!fileId) {
      return res.status(400).json({ error: "Missing fileId" });
    }

    const { filename } = req.query;
    const drive = getDriveClient();

    // Get metadata
    const meta = await drive.files.get({
      fileId,
      fields: "name,mimeType",
      supportsAllDrives: true,
    });

    const mimeType = meta.data.mimeType;
    const originalName = meta.data.name || "downloaded_file";

    // ---- FIX 1: Safe filename resolution ----
    let downloadName = filename || originalName;

    // ---- FIX 2: Ensure proper extension ----
    if (!downloadName.includes(".")) {
      if (mimeType === "application/vnd.google-apps.document") {
        downloadName += ".docx";
      } else if (mimeType === "application/vnd.google-apps.spreadsheet") {
        downloadName += ".xlsx";
      } else if (mimeType === "application/vnd.google-apps.presentation") {
        downloadName += ".pptx";
      } else if (mimeType === "text/plain") {
        downloadName += ".txt";
      } else {
        const ext = mimeType?.split("/")[1] || "bin";
        downloadName += `.${ext}`;
      }
    }

    // Prevent filesystem issues
    const safeName = downloadName.replace(/[/\\?%*:|"<>]/g, "_");

    const destPath = path.join("uploads", safeName);
    const dest = fs.createWriteStream(destPath);

    // Download stream from Drive
    const response = await drive.files.get(
      {
        fileId,
        alt: "media",
        supportsAllDrives: true,
      },
      { responseType: "stream" }
    );
    res.setHeader("Content-Disposition", `attachment; filename="${safeName}"`);
    res.setHeader("Content-Type", mimeType);
    response.data
      .on("end", () => {
        // ---- FIX 3: Force correct filename in response ----
        res.setHeader(
          "Content-Disposition",
          `attachment; filename="${safeName}"`
        );
        res.setHeader("Content-Type", mimeType || "application/octet-stream");

        res.download(destPath, safeName, (err) => {
          fs.unlink(destPath, () => {});
          if (err) console.error("Download error:", err);
        });
      })
      .on("error", (err) => {
        console.error("Download stream error:", err);
        res.status(500).json({ error: err.message });
      })
      .pipe(dest);
  } catch (err) {
    console.error("Download error:", err.message);
    res.status(500).json({ error: err.message });
  }
};
