require("dotenv").config();

const express = require("express");
const webpush = require("web-push");
const cors = require("cors");

const app = express();
app.use(cors());
app.use(express.json());

// 🔑 VAPID KEYS (FROM ENV VARIABLES)
const publicKey = process.env.VAPID_PUBLIC_KEY;
const privateKey = process.env.VAPID_PRIVATE_KEY;

if (!publicKey || !privateKey) {
  console.error("❌ VAPID keys missing");
  process.exit(1);
}

webpush.setVapidDetails(
  "mailto:admin@yourdomain.com",
  publicKey,
  privateKey
);

// TEMP STORAGE (replace with DB later)
let subscriptions = [];

// SAVE SUBSCRIPTION
app.post("/subscribe", (req, res) => {
  subscriptions.push(req.body);
  res.status(201).json({ success: true });
});

// SEND PUSH
app.post("/send", async (req, res) => {
  const payload = JSON.stringify({
    title: req.body.title,
    body: req.body.body
  });

  let sent = 0;

  for (const sub of subscriptions) {
    try {
      await webpush.sendNotification(sub, payload);
      sent++;
    } catch (err) {
      console.error("Push failed:", err.message);
    }
  }

  res.json({ sent });
});

// ✅ REQUIRED FOR RENDER / CLOUD
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Push server running on port ${PORT}`);
});
