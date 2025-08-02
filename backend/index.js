const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const shortid = require('shortid');
const validUrl = require('valid-url');

const app = express();
const port = 5000;

app.use(cors());
app.use(express.json());

// Connect to MongoDB
mongoose.connect("mongodb://localhost:27017/urlshort", {
  useNewUrlParser: true,
  useUnifiedTopology: true,
})
.then(() => console.log("✅ MongoDB connected"))
.catch((err) => console.log("❌ MongoDB error:", err));

// Schema & Model
const urlSchema = new mongoose.Schema({
  originalUrl: String,
  shortId: String,
});

const Url = mongoose.model('Url', urlSchema);

// POST: Create short URL
app.post("/url", async (req, res) => {
  const { originalUrl } = req.body;

  if (!validUrl.isUri(originalUrl)) {
    return res.status(400).json({ error: "Invalid URL" });
  }

  try {
    const existing = await Url.findOne({ originalUrl });
    if (existing) {
      return res.json({ shortUrl: `localhost:5000/${existing.shortId}` });
    }

    const shortId = shortid.generate();
    await Url.create({ originalUrl, shortId });
    return res.json({ shortUrl: `localhost:5000/${shortId}` });
  } catch (err) {
    res.status(500).json({ error: "Server Error" });
  }
});

// GET: Redirect to original URL
app.get("/:shortId", async (req, res) => {
  const entry = await Url.findOne({ shortId: req.params.shortId });
  if (entry) {
    return res.redirect(entry.originalUrl);
  } else {
    return res.status(404).send("Short URL not found");
  }
});

// Start server
app.listen(port, () => {
  console.log(`🚀 Server running on port ${port}`);
});
