import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function NavBar() {
  const { user, role, logout } = useAuth();
  const navigate = useNavigate();
  const name = user?.name || (role === "doctor" ? "Doctor" : "Patient");
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <NavLink to={role === "doctor" ? "/doctor" : "/book"} className="brand">
          <span className="brand-mark">✚</span><span>Medi<span>Slot</span></span>
        </NavLink>
        <nav className="main-nav">
          {role === "patient" && <>
            <NavLink to="/book">Find a doctor</NavLink>
            <NavLink to="/my-appointments">My appointments</NavLink>
          </>}
          {role === "doctor" && <NavLink to="/doctor">Dashboard</NavLink>}
        </nav>
        <div className="topbar-actions">
          <div className="user-chip"><span className="avatar">{name.charAt(0).toUpperCase()}</span><span className="user-name">{name}</span></div>
          <button className="btn btn-ghost btn-small" onClick={() => { logout(); navigate("/"); }}>Log out</button>
        </div>
      </div>
    </header>
  );
}
