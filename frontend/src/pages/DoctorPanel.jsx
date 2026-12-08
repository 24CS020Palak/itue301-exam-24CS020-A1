
import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api/v1";

const nextStatus = {
  booked: "checked-in",
  "checked-in": "in-consultation",
  "in-consultation": "completed"
};

const statusColors = {
  booked: "status-booked",
  "checked-in": "status-checked-in",
  "in-consultation": "status-in-consultation",
  completed: "status-completed",
  cancelled: "status-cancelled"
};

export default function DoctorPanel() {
  const { token, logout } = useAuth();

  const [appointments, setAppointments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const fetchAppointments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(
        `${API_URL}/appointments/doctor`,
        {
          headers: {
            Authorization: `Bearer ${token}`
          }
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        logout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to load appointments");
      }

      setAppointments(data.appointments || []);

    } catch (err) {
      setError(err.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }, [token, logout]);

  useEffect(() => {
    fetchAppointments();
  }, [fetchAppointments]);

  const updateStatus = async (appointment) => {
    const newStatus = nextStatus[appointment.status];

    if (!newStatus) return;

    try {
      setUpdatingId(appointment._id);
      setError("");

      const response = await fetch(
        `${API_URL}/appointments/${appointment._id}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ status: newStatus })
        }
      );

      const data = await response.json();

      if (response.status === 401) {
        logout();
        return;
      }

      if (!response.ok) {
        throw new Error(data.message || "Unable to update status");
      }

      setAppointments((previous) =>
        previous.map((item) =>
          item._id === appointment._id
            ? { ...item, status: data.appointment.status }
            : item
        )
      );

    } catch (err) {
      setError(err.message || "Status update failed");
    } finally {
      setUpdatingId(null);
    }
  };

  const today = new Date().toISOString().slice(0, 10);

  const todayAppointments = appointments.filter(
    (item) =>
      new Date(item.date).toISOString().slice(0, 10) === today &&
      item.status !== "cancelled"
  );

  const pendingCheckins = appointments.filter(
    (item) => item.status === "booked"
  );

  const formatDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      timeZone: "UTC"
    });

  return (
    <div className="page-wrap">

      <div className="page-heading">
        <div>
          <span className="eyebrow">MEDISLOT FOR PROVIDERS</span>
          <h1>Doctor dashboard</h1>
          <p className="muted">
            Manage your appointments and patient visits.
          </p>
        </div>

        <div className="doctor-dashboard-icon">✚</div>
      </div>

      {/* Dashboard statistics */}
      <div className="stats-grid">

        <div className="stat-card">
          <span>Today's appointments</span>
          <strong>{loading ? "—" : todayAppointments.length}</strong>
          <small>Scheduled for today</small>
        </div>

        <div className="stat-card">
          <span>Pending check-ins</span>
          <strong>{loading ? "—" : pendingCheckins.length}</strong>
          <small>Awaiting patient check-in</small>
        </div>

        <div className="stat-card">
          <span>Total appointments</span>
          <strong>{loading ? "—" : appointments.length}</strong>
          <small>Assigned to your profile</small>
        </div>

      </div>

      {/* Appointment list */}
      <section className="surface doctor-welcome">

        <div className="doctor-section-heading">
          <div>
            <span className="eyebrow">PATIENT MANAGEMENT</span>
            <h2>Your appointments</h2>
            <p className="muted">
              View patient bookings and update visit progress.
            </p>
          </div>

          <button
            className="secondary-button"
            onClick={fetchAppointments}
            disabled={loading}
          >
            {loading ? "Loading..." : "Refresh"}
          </button>
        </div>

        {error && (
          <div className="error-message">
            {error}
          </div>
        )}

        {loading ? (
          <p className="muted">Loading patient appointments...</p>
        ) : appointments.length === 0 ? (
          <div className="empty-state">
            <h3>No appointments yet</h3>
            <p className="muted">
              Patient bookings for your doctor profile will appear here.
            </p>
          </div>
        ) : (
          <div className="doctor-appointments">

            {appointments.map((appointment) => {
              const patient = appointment.patientId;
              const doctor = appointment.doctorId;
              const next = nextStatus[appointment.status];

              return (
                <article
                  className="doctor-appointment-card"
                  key={appointment._id}
                >

                  <div className="doctor-appointment-top">
                    <div>
                      <h3>{patient?.name || "Patient"}</h3>
                      <p className="muted">
                        {patient?.email || "No email available"}
                      </p>
                    </div>

                    <span
                      className={`status-badge ${
                        statusColors[appointment.status] || ""
                      }`}
                    >
                      {appointment.status}
                    </span>
                  </div>

                  <div className="doctor-appointment-details">

                    <div>
                      <small>Appointment number</small>
                      <strong>{appointment.appointmentNo}</strong>
                    </div>

                    <div>
                      <small>Date</small>
                      <strong>{formatDate(appointment.date)}</strong>
                    </div>

                    <div>
                      <small>Time</small>
                      <strong>{appointment.timeSlot}</strong>
                    </div>

                    <div>
                      <small>Visit type</small>
                      <strong>{appointment.visitType}</strong>
                    </div>

                    <div>
                      <small>Consultation fee</small>
                      <strong>₹{appointment.fee}</strong>
                    </div>

                    <div>
                      <small>Doctor</small>
                      <strong>{doctor?.name || "Assigned doctor"}</strong>
                    </div>

                  </div>

                  {patient?.phone && (
                    <p className="muted">
                      Patient phone: {patient.phone}
                    </p>
                  )}

                  {next && (
                    <button
                      className="primary-button"
                      onClick={() => updateStatus(appointment)}
                      disabled={updatingId === appointment._id}
                    >
                      {updatingId === appointment._id
                        ? "Updating..."
                        : `Move to ${next}`}
                    </button>
                  )}

                </article>
              );
            })}

          </div>
        )}

      </section>
    </div>
  );
}
