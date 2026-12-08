
const appointmentEvents = require("../events/appointmentEvents");

appointmentEvents.on("appointment-booked", async (data) => {
  try {
    const start = new Date().toISOString();

    console.log(
      `[REMINDER] start ${start} | Appointment: ${data.appointmentNo}`
    );

    // Simulate SMS processing for 2 seconds
    await new Promise(resolve => setTimeout(resolve, 2000));

    console.log(
      `[REMINDER] done ${new Date().toISOString()} | Appointment: ${data.appointmentNo}`
    );

  } catch (error) {
    console.error("[REMINDER ERROR]", error.message);
  }
});

console.log("[EVENT] Reminder listener registered");
