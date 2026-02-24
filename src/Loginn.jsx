import { useState } from "react";
import "./login.css";
export default function Login({ onLogin, goToRegister }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    if (!username || !password) return alert("Fill all fields");

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(u => u.username === username && u.password === password);

    if (user) {
      onLogin(user);
    } else {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="auth-container">
  <h1>Login</h1>
  <div className="auth-controls">
    <input
      placeholder="Username"
      value={username}
      onChange={e => setUsername(e.target.value)}
    />
    <input
      type="password"
      placeholder="Password"
      value={password}
      onChange={e => setPassword(e.target.value)}
    />
    <button onClick={handleLogin}>Login</button>
  </div>
  <p>
    Don't have an account? <span onClick={goToRegister}>Register</span>
  </p>
</div>
  );
}