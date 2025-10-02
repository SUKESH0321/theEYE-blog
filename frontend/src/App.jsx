import { useEffect, useState } from "react";
import axios from "axios";

function App() {
  const [posts, setPosts] = useState([]);
  const [external, setExternal] = useState([]);

  useEffect(() => {
    // Fetch internal posts from your backend
    axios.get("http://localhost:4000/api/posts")
      .then(res => setPosts(res.data.items))
      .catch(err => console.error(err));

    // Fetch external Osiris posts
    axios.get("http://localhost:4000/api/fetch-osiris")
      .then(res => setExternal(res.data.items || []))
      .catch(err => console.error(err));
  }, []);

  return (
    <div style={{ padding: "2rem", fontFamily: "sans-serif" }}>
      <h1>👁️ Eye Club Blog</h1>

      <h2>Our Posts</h2>
      {posts.map(p => (
        <div key={p.id}>
          <h3>{p.title}</h3>
          <p>{p.summary}</p>
          <hr />
        </div>
      ))}

      <h2>External Osiris Posts</h2>
      {external.map((p, i) => (
        <div key={i}>
          <h3>
            <a href={p.link} target="_blank" rel="noreferrer">{p.title}</a>
          </h3>
          <p>{p.summary}</p>
          <hr />
        </div>
      ))}
    </div>
  );
}

export default App;
