const statusLabels = {
  booked: "Confirmed", "checked-in": "Checked in",
  "in-consultation": "In consultation", completed: "Completed", cancelled: "Cancelled"
};
export default function AppointmentCard({ appointmentNo, doctorName, date, timeSlot, visitType, status, fee, onCancel }) {
  const formattedDate = new Date(date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" });
  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div className="doctor-avatar">Dr</div>
        <div className="appointment-doctor"><h3>Dr. {doctorName}</h3><p>{appointmentNo}</p></div>
        <span className={`status-pill status-${status}`}>{statusLabels[status] || status}</span>
      </div>
      <div className="appointment-details">
        <div><span className="detail-icon">▦</span><span><small>Date</small><strong>{formattedDate}</strong></span></div>
        <div><span className="detail-icon">◷</span><span><small>Time</small><strong>{timeSlot}</strong></span></div>
        <div><span className="detail-icon">⌁</span><span><small>Consultation</small><strong>{visitType === "video" ? "Video call" : "In-person"}</strong></span></div>
        <div><span className="detail-icon">₹</span><span><small>Fee</small><strong>₹{fee}</strong></span></div>
      </div>
      <div className="appointment-card-bottom">
        {visitType === "video" && <span className="video-tag">● VIDEO VISIT</span>}
        {status === "booked" && <button className="btn btn-danger-outline btn-small" onClick={() => onCancel(appointmentNo)}>Cancel appointment</button>}
      </div>
    </article>
  );
}
