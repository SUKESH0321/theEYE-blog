const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const bodyParser = require("body-parser");
const cors = require("cors");
const axios = require("axios");
const cheerio = require("cheerio");


const app = express();

// middlewares
app.use(cors());
app.use(bodyParser.json());

// In-memory posts
let posts = [
  {
    id: 1,
    title: "Welcome to Team C Blog",
    slug: "welcome-team-c",
    summary: "This is your first blog post!",
    content: "Replace this with real content.",
    publishedAt: new Date().toISOString(),
  },
];

// REST API
app.get("/api/posts", (req, res) => {
  const sorted = posts
    .slice()
    .sort((a, b) => new Date(b.publishedAt) - new Date(a.publishedAt));
  res.json({ items: sorted });
});

app.post("/api/posts", (req, res) => {
  const { title, summary, content } = req.body;
  if (!title || !content) {
    return res.status(400).json({ error: "title and content are required" });
  }

  const id = posts.length ? Math.max(...posts.map((p) => p.id)) + 1 : 1;
  const slug = title.toLowerCase().replace(/[^\w ]+/g, "").replace(/\s+/g, "-");

  const newPost = {
    id,
    title,
    slug,
    summary: summary || "",
    content,
    publishedAt: new Date().toISOString(),
  };

  posts.push(newPost);
  broadcast({ type: "new_post", post: newPost });

  res.status(201).json(newPost);
});

app.get("/api/health", (req, res) => res.json({ ok: true }));

// fetch external Osiris blog posts
app.get("/api/fetch-osiris", async (req, res) => {
  try {
    const { data } = await axios.get("https://blog.osiris.cyber.nyu.edu/");
    const $ = cheerio.load(data);

    let posts = [];

    $(".post-preview").each((i, el) => {
      const title = $(el).find("h2").text().trim();
      const link = $(el).find("a").attr("href");
      const summary = $(el).find("p").text().trim();
      posts.push({ title, link, summary });
    });

    res.json({ source: "osiris-blog", items: posts });
  } catch (err) {
    console.error("Error fetching external blog:", err.message);
    res.status(500).json({ error: "Failed to fetch blog" });
  }
});


// WebSocket setup
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

function broadcast(obj) {
  const msg = JSON.stringify(obj);
  wss.clients.forEach((client) => {
    if (client.readyState === WebSocket.OPEN) {
      client.send(msg);
    }
  });
}

wss.on("connection", (ws) => {
  console.log("✅ WebSocket client connected");
  ws.send(JSON.stringify({ type: "init", items: posts }));

  ws.on("message", (data) => {
    try {
      const msg = JSON.parse(data);
      if (msg.type === "ping") ws.send(JSON.stringify({ type: "pong" }));
    } catch {}
  });
});

const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`✅ API running on http://localhost:${PORT}`);
  console.log(`✅ WebSocket on ws://localhost:${PORT}`);
});
