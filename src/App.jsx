import { useState } from "react";
import Login from "./Loginn";
import Register from "./Register";
import SeatBooking from "./SeatBooking";

export default function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [page, setPage] = useState("login");

  const handleLogin = (user) => {
    setCurrentUser(user);
    localStorage.setItem("currentUser", JSON.stringify(user));
    setPage("booking");
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("currentUser");
    setPage("login");
  };

  return (
    <div>
      {page === "login" && (
        <Login onLogin={handleLogin} goToRegister={() => setPage("register")} />
      )}

      {page === "register" && (
        <Register goToLogin={() => setPage("login")} />
      )}

      {page === "booking" && (
        <SeatBooking currentUser={currentUser} onLogout={handleLogout} />
      )}
    </div>
  );
}