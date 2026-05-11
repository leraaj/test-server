import express from "express";
import multer from "multer";
import fs from "fs";
import { downloadFile, uploadResume } from "../controller/googleDriveApi.js";
const router = express.Router();
const upload = multer({ dest: "uploads/" });

if (!fs.existsSync("uploads")) fs.mkdirSync("uploads");

// router.post("/upload", upload.array("files"), async (req, res) => {
//   try {
//     if (!req.files || req.files.length === 0)
//       return res.status(400).json({ error: "No files uploaded" });

//     const { parentId } = req.body;
//     const drive = getDriveClient();
//     const uploadedFiles = [];

//     for (const file of req.files) {
//       const requestBody = {
//         name: file.originalname,
//         ...(parentId ? { parents: [parentId] } : {}),
//       };

//       const media = {
//         mimeType: file.mimetype,
//         body: fs.createReadStream(file.path),
//       };

//       const result = await drive.files.create({
//         requestBody,
//         media,
//         fields: "id,name,parents",
//         supportsAllDrives: true,
//       });

//       uploadedFiles.push(result.data);

//       // Delete temp file
//       fs.unlink(file.path, () => {});
//     }

//     res.json({ success: true, files: uploadedFiles });
//   } catch (err) {
//     console.error("Upload error:", err.message);
//     res.status(500).json({ success: false, error: err.message });
//   }
// });

router.get("/download/:fileId", downloadFile);
router.post("/upload", upload.array("files"), uploadResume);

export default router;
