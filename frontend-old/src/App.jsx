import { useEffect, useState } from "react";

function App() {
  const [posts, setPosts] = useState([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    // connect to websocket server (same port as server.js)
    const ws = new WebSocket("ws://localhost:4000");

    ws.onopen = () => {
      console.log("✅ Connected to WebSocket");
      setConnected(true);
    };

    ws.onmessage = (event) => {
      const msg = JSON.parse(event.data);

      if (msg.type === "init") {
        setPosts(msg.items);
      } else if (msg.type === "new_post") {
        setPosts((prev) => [msg.post, ...prev]);
      }
    };

    ws.onclose = () => {
      console.log("❌ Disconnected from WebSocket");
      setConnected(false);
    };

    return () => ws.close();
  }, []);

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>📖 The EYE - Blog</h1>
      <p>Status: {connected ? "🟢 Connected" : "🔴 Disconnected"}</p>

      {posts.map((post) => (
        <div key={post.id} style={{ marginBottom: "1.5rem" }}>
          <h2>{post.title}</h2>
          <p><i>{new Date(post.publishedAt).toLocaleString()}</i></p>
          <p>{post.summary}</p>
          <p>{post.content}</p>
          <hr />
        </div>
      ))}
    </div>
  );
}

export default App;
