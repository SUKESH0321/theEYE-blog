// server2.js
const express = require("express");
const http = require("http");
const WebSocket = require("ws");
const bodyParser = require("body-parser");
const cors = require("cors");

const app = express();

// middlewares
app.use(cors());
app.use(bodyParser.json());

// In-memory posts
let posts = [
  {
    id: 1,
    title: "Content will be received shortly",
    slug: "awaiting-content",
    summary: "Please check back soon for updates from Team C.",
    content: "Our blog data will be updated automatically once available.",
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
