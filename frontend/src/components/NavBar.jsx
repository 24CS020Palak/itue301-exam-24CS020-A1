
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function NavBar() {
  const { user, token, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <nav style={{
      padding: "15px",
      background: "#173b67",
      color: "white",
      display: "flex",
      gap: "20px"
    }}>
      <strong>MediSlot</strong>

      {token && (
        <>
          <Link to="/book" style={{color:"white"}}>Book Appointment</Link>
          <Link to="/my-appointments" style={{color:"white"}}>My Appointments</Link>

          {user?.role === "doctor" && (
            <Link to="/doctor" style={{color:"white"}}>Doctor Panel</Link>
          )}

          <button onClick={handleLogout}>Logout</button>
        </>
      )}
    </nav>
  );
}

export default NavBar;
