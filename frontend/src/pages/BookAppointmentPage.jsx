
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const API = import.meta.env.VITE_API_URL;

function BookAppointmentPage() {
  const { token } = useAuth();

  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState("");
  const [date, setDate] = useState("");
  const [timeSlot, setTimeSlot] = useState("09:00");
  const [visitType, setVisitType] = useState("in-person");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const slots = [
    "09:00", "09:30", "10:00", "10:30",
    "11:00", "11:30", "12:00", "12:30"
  ];

  useEffect(() => {
    axios.get(`${API}/doctors`)
      .then(res => setDoctors(res.data.doctors))
      .catch(() => setMessage("Unable to load doctors"));
  }, []);

  const selectedDoctor = doctors.find(
    doctor => doctor._id === doctorId
  );

  // Fee is derived during render
  const payableFee = selectedDoctor
    ? visitType === "video"
      ? Math.round(selectedDoctor.consultationFee * 0.8)
      : selectedDoctor.consultationFee
    : 0;

  const handleBooking = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const res = await axios.post(
        `${API}/appointments`,
        { doctorId, date, timeSlot, visitType },
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setMessage(
        `Appointment booked! Number: ${res.data.appointment.appointmentNo}`
      );
    } catch (err) {
      setMessage(
        err.response?.data?.message || "Booking failed"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="container">
      <h1>Book Appointment</h1>

      <form onSubmit={handleBooking}>
        <label>Doctor</label>
        <select
          value={doctorId}
          onChange={e => setDoctorId(e.target.value)}
          required
        >
          <option value="">Select Doctor</option>
          {doctors.filter(d => d.isAvailable).map(d => (
            <option key={d._id} value={d._id}>
              {d.name} - {d.specialization} (₹{d.consultationFee})
            </option>
          ))}
        </select>

        <label>Date</label>
        <input
          type="date"
          value={date}
          min={new Date().toISOString().slice(0, 10)}
          onChange={e => setDate(e.target.value)}
          required
        />

        <label>Time Slot</label>
        <select
          value={timeSlot}
          onChange={e => setTimeSlot(e.target.value)}
        >
          {slots.map(slot => (
            <option key={slot}>{slot}</option>
          ))}
        </select>

        <label>Visit Type</label>
        <select
          value={visitType}
          onChange={e => setVisitType(e.target.value)}
        >
          <option value="in-person">In Person</option>
          <option value="video">Video</option>
        </select>

        <h3>Payable fee: ₹{payableFee}</h3>

        <button disabled={loading}>
          {loading ? "Booking..." : "Book Appointment"}
        </button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default BookAppointmentPage;
