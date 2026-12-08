
import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import AppointmentCard from "../components/AppointmentCard";

const API = import.meta.env.VITE_API_URL;

function MyAppointmentsPage() {
  const { token, logout } = useAuth();
  const navigate = useNavigate();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [status, setStatus] = useState("All");
  const [type, setType] = useState("All");

  useEffect(() => {
    const fetchAppointments = async () => {
      try {
        const res = await axios.get(
          `${API}/appointments/my`,
          {
            headers: {
              Authorization: `Bearer ${token}`
            }
          }
        );

        setAppointments(res.data.appointments);
      } catch (err) {
        if (err.response?.status === 401) {
          logout();
          navigate("/");
        } else {
          setError(
            "Unable to load your appointments. Please try again."
          );
        }
      } finally {
        setLoading(false);
      }
    };

    fetchAppointments();
  }, [token]);

  const handleCancel = async (appointmentNo) => {
    const appointment = appointments.find(
      a => a.appointmentNo === appointmentNo
    );

    if (!appointment) return;

    try {
      const res = await axios.patch(
        `${API}/appointments/${appointment._id}/cancel`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      setAppointments(old =>
        old.map(a =>
          a._id === appointment._id
            ? { ...a, ...res.data.appointment }
            : a
        )
      );
    } catch (err) {
      setError(
        err.response?.data?.message || "Cancellation failed"
      );
    }
  };

  const filteredAppointments = appointments.filter(
    a =>
      (status === "All" || a.status === status) &&
      (type === "All" || a.visitType === type)
  );

  if (loading) return <p>Loading appointments...</p>;

  if (error && appointments.length === 0) {
    return <p>{error}</p>;
  }

  return (
    <div className="container">
      <h1>My Appointments</h1>

      {error && <p className="error">{error}</p>}

      <label>Status</label>
      <select
        value={status}
        onChange={e => setStatus(e.target.value)}
      >
        {[
          "All", "booked", "checked-in",
          "in-consultation", "completed", "cancelled"
        ].map(s => <option key={s}>{s}</option>)}
      </select>

      <label>Visit Type</label>
      <select
        value={type}
        onChange={e => setType(e.target.value)}
      >
        <option>All</option>
        <option value="in-person">in-person</option>
        <option value="video">video</option>
      </select>

      {filteredAppointments.length === 0
        ? <p>No appointments found.</p>
        : filteredAppointments.map(a => (
          <AppointmentCard
            key={a._id}
            appointmentNo={a.appointmentNo}
            doctorName={a.doctorId?.name || "Doctor"}
            date={a.date}
            timeSlot={a.timeSlot}
            visitType={a.visitType}
            status={a.status}
            fee={a.fee}
            onCancel={handleCancel}
          />
        ))
      }
    </div>
  );
}

export default MyAppointmentsPage;
