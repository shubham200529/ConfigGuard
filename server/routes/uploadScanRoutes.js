
const express = require("express");
const multer = require("multer");
const dotenv = require("dotenv");

const {
  runSecurityScan,
  calculateScore
} = require("../services/scanService");

const router = express.Router();

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 1024 * 1024
  },
  fileFilter: (req, file, callback) => {
    const filename = file.originalname.toLowerCase();

    const allowed =
      filename === ".env" ||
      filename.endsWith(".env") ||
      filename === ".env.example";

    if (!allowed) {
      return callback(
        new Error("Only .env files are allowed.")
      );
    }

    callback(null, true);
  }
});

router.post("/", (req, res) => {
  upload.single("envFile")(req, res, error => {
    if (error) {
      return res.status(400).json({
        success: false,
        message: error.message
      });
    }

    try {
      if (!req.file) {
        return res.status(400).json({
          success: false,
          message: "Please upload a .env file."
        });
      }

      const content = req.file.buffer.toString("utf8");

      if (content.includes("\0")) {
        return res.status(400).json({
          success: false,
          message: "Invalid environment file."
        });
      }

      const keyCounts = {};

      content.split(/\r?\n/).forEach(line => {
        const match = line.match(
          /^\s*(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=/
        );

        if (match) {
          const key = match[1].toUpperCase();
          keyCounts[key] = (keyCounts[key] || 0) + 1;
        }
      });

      const parsed = dotenv.parse(content);

      const allowedEnvironments = [
        "Production",
        "Development",
        "Staging"
      ];

      const environment = allowedEnvironments.includes(
        req.body.environment
      )
        ? req.body.environment
        : "Development";

      const result = runSecurityScan(
        parsed,
        environment,
        []
      );

      const duplicateIssues = [];

      Object.entries(keyCounts).forEach(([key, count]) => {
        if (count > 1) {
          duplicateIssues.push({
            type: "DUPLICATE_KEY",
            severity: "Medium",
            key,
            message: `${key} appears ${count} times in the uploaded file.`,
            recommendation: "Remove duplicate environment variable entries."
          });
        }
      });

      const finalResult = calculateScore([
        ...result.issues,
        ...duplicateIssues
      ]);

      return res.status(200).json({
        success: true,
        message: "Environment file scanned successfully.",
        data: finalResult
      });

    } catch (scanError) {
      console.error("Environment scan error:", scanError.message);

      return res.status(500).json({
        success: false,
        message: "Unable to scan environment file."
      });
    }
  });
});

module.exports = router;
