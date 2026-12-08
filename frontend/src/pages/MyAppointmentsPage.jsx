import { useEffect,useMemo,useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";
const API=import.meta.env.VITE_API_URL;
export default function MyAppointmentsPage(){
 const {token,logout}=useAuth(); const navigate=useNavigate();
 const [appointments,setAppointments]=useState([]); const [loading,setLoading]=useState(true); const [error,setError]=useState("");
 const [status,setStatus]=useState("All"); const [type,setType]=useState("All");
 useEffect(()=>{let active=true;(async()=>{try{const r=await axios.get(`${API}/appointments/my`,{headers:{Authorization:`Bearer ${token}`}});if(active)setAppointments(r.data.appointments||[]);}catch(e){if(e.response?.status===401){logout();navigate("/");}else if(active)setError("Unable to load appointments. Please try again.");}finally{if(active)setLoading(false);}})();return()=>{active=false;};},[token,logout,navigate]);
 const filtered=useMemo(()=>appointments.filter(a=>(status==="All"||a.status===status)&&(type==="All"||a.visitType===type)),[appointments,status,type]);
 async function cancel(no){const a=appointments.find(x=>x.appointmentNo===no);if(!a||!window.confirm(`Cancel appointment ${no}?`))return;try{const r=await axios.patch(`${API}/appointments/${a._id}/cancel`,{},{headers:{Authorization:`Bearer ${token}`}});setAppointments(old=>old.map(x=>x._id===a._id?{...x,...r.data.appointment}:x));}catch(e){setError(e.response?.data?.message||"Cancellation failed.");}}
 const counts={total:appointments.length,booked:appointments.filter(a=>a.status==="booked").length,completed:appointments.filter(a=>a.status==="completed").length};
 return <div className="page-wrap">
  <div className="page-heading"><div><span className="eyebrow">YOUR HEALTH AT A GLANCE</span><h1>My appointments</h1><p className="muted">Keep track of your upcoming and previous consultations.</p></div><a className="btn btn-primary" href="/book">+ Book appointment</a></div>
  <div className="stats-grid"><div className="stat-card"><span>Total appointments</span><strong>{counts.total}</strong><small>Across all visits</small></div><div className="stat-card"><span>Upcoming</span><strong>{counts.booked}</strong><small>Confirmed bookings</small></div><div className="stat-card"><span>Completed</span><strong>{counts.completed}</strong><small>Visits completed</small></div></div>
  <section className="surface appointments-section"><div className="list-heading"><div><h2>Appointment history</h2><p>View and manage your consultations</p></div><div className="filter-row"><select aria-label="Filter by status" value={status} onChange={e=>setStatus(e.target.value)}><option>All</option>{["booked","checked-in","in-consultation","completed","cancelled"].map(x=><option key={x} value={x}>{x}</option>)}</select><select aria-label="Filter by visit type" value={type} onChange={e=>setType(e.target.value)}><option>All</option><option value="in-person">In-person</option><option value="video">Video</option></select></div></div>
  {error&&<div className="alert alert-error">{error}</div>}
  {loading?<div className="skeleton large"/>:filtered.length===0?<div className="empty-state"><span>▤</span><h3>No appointments found</h3><p>Try changing your filters or book a new consultation.</p><a href="/book" className="btn btn-primary">Find a doctor</a></div>:<div className="appointment-list">{filtered.map(a=><AppointmentCard key={a._id} appointmentNo={a.appointmentNo} doctorName={a.doctorId?.name||"Doctor"} date={a.date} timeSlot={a.timeSlot} visitType={a.visitType} status={a.status} fee={a.fee} onCancel={cancel}/>)}</div>}
  </section>
 </div>;
}
