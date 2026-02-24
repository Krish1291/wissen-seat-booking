import { useState } from "react";
import "./login.css"; // make sure this is the correct path

export default function Register({ goToLogin }) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");

  const handleRegister = () => {
    if (!username || !password) return alert("Fill all fields");

    const users = JSON.parse(localStorage.getItem("users") || "[]");

    if (users.find(u => u.username === username)) {
      return alert("Username already exists");
    }

    users.push({ username, password });
    localStorage.setItem("users", JSON.stringify(users));
    alert("Registered successfully! Please login.");
    goToLogin();
  };

  return (
    <div className="auth-container">
      <h1>Register</h1>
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
        <button onClick={handleRegister}>Register</button>
      </div>
      <p style={{ marginTop: "15px" }}>
        Already have an account? <span onClick={goToLogin}>Login</span>
      </p>
    </div>
  );
}