import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;
export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault(); setLoading(true); setError("");
    try {
      const res = await axios.post(`${API}/auth/login`, { email, password });
      login(res.data.user, res.data.token);
      navigate(res.data.user.role === "doctor" ? "/doctor" : "/book");
    } catch (err) {
      setError(err.response?.data?.message || "We couldn't sign you in. Check your details and try again.");
    } finally { setLoading(false); }
  };

  return (
    <div className="auth-layout">
      <section className="auth-visual">
        <div className="visual-brand"><span className="brand-mark">✚</span> MediSlot</div>
        <div className="visual-content">
          <span className="eyebrow light">CARE THAT FITS YOUR LIFE</span>
          <h1>Your health,<br/><em>our priority.</em></h1>
          <p>Connect with trusted healthcare professionals and make time for what matters most.</p>
          <div className="visual-stat-row"><div><strong>Simple</strong><span>appointment booking</span></div><div><strong>Secure</strong><span>patient experience</span></div></div>
        </div>
        <div className="visual-orbit orbit-one"></div><div className="visual-orbit orbit-two"></div>
        <div className="visual-footer">A better way to manage your care.</div>
      </section>
      <section className="auth-panel">
        <div className="auth-card">
          <div className="mobile-brand"><span className="brand-mark">✚</span> MediSlot</div>
          <span className="eyebrow">WELCOME BACK</span>
          <h2>Sign in to your account</h2>
          <p className="muted">Your care journey continues here.</p>
          <form onSubmit={handleLogin} className="modern-form">
            <label htmlFor="email">Email address</label>
            <input id="email" type="email" placeholder="you@example.com" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="username"/>
            <div className="password-label"><label htmlFor="password">Password</label></div>
            <div className="password-wrap"><input id="password" type={showPassword ? "text" : "password"} placeholder="Enter your password" value={password} onChange={e=>setPassword(e.target.value)} required autoComplete="current-password"/><button type="button" className="password-toggle" onClick={()=>setShowPassword(v=>!v)}>{showPassword ? "Hide" : "Show"}</button></div>
            {error && <div className="alert alert-error">{error}</div>}
            <button className="btn btn-primary btn-full btn-tall" disabled={loading}>{loading ? <><span className="spinner"/> Signing in...</> : "Sign in →"}</button>
          </form>
          <div className="secure-note"><span>⌑</span> Your information is protected and secure</div>
        </div>
      </section>
    </div>
  );
}
