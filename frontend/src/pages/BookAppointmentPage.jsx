import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;
const slots = ["09:00","09:30","10:00","10:30","11:00","11:30","12:00","12:30"];
export default function BookAppointmentPage() {
  const { token } = useAuth();
  const [doctors,setDoctors] = useState([]);
  const [doctorId,setDoctorId] = useState("");
  const [date,setDate] = useState("");
  const [timeSlot,setTimeSlot] = useState("09:00");
  const [visitType,setVisitType] = useState("in-person");
  const [message,setMessage] = useState("");
  const [loading,setLoading] = useState(false);
  const [doctorLoading,setDoctorLoading] = useState(true);
  useEffect(()=>{ axios.get(`${API}/doctors`).then(r=>setDoctors(r.data.doctors || [])).catch(()=>setMessage("Unable to load doctors. Please refresh the page.")).finally(()=>setDoctorLoading(false)); },[]);
  const availableDoctors = doctors.filter(d=>d.isAvailable);
  const selectedDoctor = doctors.find(d=>d._id===doctorId);
  const fee = selectedDoctor ? (visitType==="video" ? Math.round(selectedDoctor.consultationFee*0.8) : selectedDoctor.consultationFee) : 0;
  async function handleBooking(e) {
    e.preventDefault(); setLoading(true); setMessage("");
    try {
      const res=await axios.post(`${API}/appointments`,{doctorId,date,timeSlot,visitType},{headers:{Authorization:`Bearer ${token}`}});
      setMessage(`Success! Your appointment number is ${res.data.appointment.appointmentNo}`);
      setDate("");
    } catch(err) { setMessage(err.response?.data?.message || "Booking failed. Please try another slot."); }
    finally { setLoading(false); }
  }
  return <div className="page-wrap">
    <div className="page-heading"><div><span className="eyebrow">YOUR CARE, MADE SIMPLE</span><h1>Book an appointment</h1><p className="muted">Find the right specialist and reserve a time that works for you.</p></div><div className="heading-icon">✚</div></div>
    <div className="booking-layout">
      <section className="surface booking-form-card">
        <div className="section-heading"><span className="step-number">01</span><div><h2>Choose your doctor</h2><p>Select a specialist for your consultation</p></div></div>
        {doctorLoading ? <div className="skeleton"/> : <div className="doctor-grid">
          {availableDoctors.map(d=><button type="button" key={d._id} className={`doctor-option ${doctorId===d._id?"selected":""}`} onClick={()=>setDoctorId(d._id)}>
            <span className="doctor-avatar large">{(d.name||"Dr").split(" ").map(x=>x[0]).slice(0,2).join("")}</span><span className="doctor-info"><strong>Dr. {d.name}</strong><small>{d.specialization}</small><b>₹{d.consultationFee}</b></span><span className="select-indicator">{doctorId===d._id?"✓":"+"}</span>
          </button>)}
        </div>}
        <div className="form-divider"/>
        <div className="section-heading"><span className="step-number">02</span><div><h2>Date & time</h2><p>Choose a convenient appointment slot</p></div></div>
        <form onSubmit={handleBooking} className="modern-form">
          <label htmlFor="date">Appointment date</label>
          <input id="date" type="date" value={date} min={new Date().toISOString().slice(0,10)} onChange={e=>setDate(e.target.value)} required/>
          <label>Available time slots</label>
          <div className="slot-grid">{slots.map(s=><button type="button" key={s} className={`slot-button ${timeSlot===s?"active":""}`} onClick={()=>setTimeSlot(s)}>{s}</button>)}</div>
          <div className="form-divider"/>
          <div className="section-heading"><span className="step-number">03</span><div><h2>Consultation type</h2><p>Choose how you'd like to meet</p></div></div>
          <div className="visit-toggle">
            <button type="button" className={visitType==="in-person"?"active":""} onClick={()=>setVisitType("in-person")}><span>⌂</span><b>In-person</b><small>Visit the clinic</small></button>
            <button type="button" className={visitType==="video"?"active":""} onClick={()=>setVisitType("video")}><span>▣</span><b>Video visit</b><small>Consult online · 20% off</small></button>
          </div>
          {message && <div className={`alert ${message.startsWith("Success!")?"alert-success":"alert-error"}`}>{message}</div>}
          <button className="btn btn-primary btn-full btn-tall" disabled={loading || !doctorId}>{loading?<><span className="spinner"/> Confirming...</>:"Confirm appointment →"}</button>
        </form>
      </section>
      <aside className="booking-aside">
        <div className="surface summary-card"><span className="eyebrow">BOOKING SUMMARY</span><h2>Your consultation</h2>
          <div className="summary-doctor">{selectedDoctor?<><span className="doctor-avatar">{selectedDoctor.name.split(" ").map(x=>x[0]).slice(0,2).join("")}</span><div><strong>Dr. {selectedDoctor.name}</strong><small>{selectedDoctor.specialization}</small></div></>:<p className="muted">Select a doctor to see details.</p>}</div>
          <div className="summary-line"><span>Date</span><strong>{date ? new Date(`${date}T00:00:00`).toLocaleDateString("en-GB") : "Not selected"}</strong></div>
          <div className="summary-line"><span>Time</span><strong>{timeSlot}</strong></div>
          <div className="summary-line"><span>Type</span><strong>{visitType==="video"?"Video visit":"In-person"}</strong></div>
          <div className="summary-total"><span>Total payable</span><strong>₹{fee}</strong></div>
          {visitType==="video" && <p className="discount-note">✓ Video consultation discount applied</p>}
        </div>
        <div className="help-card"><span className="help-icon">♡</span><div><strong>Need help booking?</strong><p>Choose a doctor and slot. Your appointment details will appear after confirmation.</p></div></div>
      </aside>
    </div>
  </div>;
}
