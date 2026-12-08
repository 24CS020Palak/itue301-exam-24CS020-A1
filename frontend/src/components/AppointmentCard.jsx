
const statusColors = {
  "booked": "blue",
  "checked-in": "teal",
  "in-consultation": "orange",
  "completed": "green",
  "cancelled": "grey"
};

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel
}) {
  const formattedDate = new Date(date).toLocaleDateString(
    "en-GB",
    { timeZone: "UTC" }
  );

  return (
    <div style={{
      border: "1px solid #ddd",
      padding: "16px",
      margin: "12px",
      borderRadius: "10px"
    }}>
      <h3>{appointmentNo}</h3>

      <p>Doctor: {doctorName}</p>
      <p>Date: {formattedDate}</p>
      <p>Time: {timeSlot}</p>
      <p>Visit Type: {visitType}</p>
      <p>Fee: ₹{fee}</p>

      {visitType === "video" && (
        <span>VIDEO</span>
      )}

      <p>
        Status:{" "}
        <span style={{
          background: statusColors[status],
          color: "white",
          padding: "5px 10px",
          borderRadius: "15px"
        }}>
          {status}
        </span>
      </p>

      {status === "booked" && (
        <button onClick={() => onCancel(appointmentNo)}>
          Cancel
        </button>
      )}
    </div>
  );
}

export default AppointmentCard;
