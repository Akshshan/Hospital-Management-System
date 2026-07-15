// Redirect to login if not logged in as patient
if (localStorage.getItem("loggedIn") !== "true" || localStorage.getItem("staffRole") !== "patient") {
    window.location.href = "/login.html";
}

const patientId = localStorage.getItem("patientId");
const patientName = localStorage.getItem("staffName");

document.getElementById("welcomeName").textContent = "Welcome, " + patientName;

window.onload = () => {
    loadMyAppointments();
    loadDoctorsForBooking();
};

async function loadMyAppointments() {

    const res = await fetch(`/myAppointments/${patientId}`);
    const appts = await res.json();

    const list = document.getElementById("myAppointmentsList");
    list.innerHTML = "";

    if (appts.length === 0) {
        list.innerHTML = "<li>No appointments booked yet.</li>";
        return;
    }

    appts.forEach(a => {
        const formattedDate = new Date(a.date).toLocaleDateString("en-GB");
        list.innerHTML += `<li>Dr. ${a.doctor} on ${formattedDate}</li>`;
    });
}

async function loadDoctorsForBooking() {

    const res = await fetch("/doctors");
    const doctors = await res.json();

    const select = document.getElementById("doctorSelect");
    select.innerHTML = `<option value="" disabled selected>-- Select Doctor --</option>`;

    doctors.forEach(d => {
        select.innerHTML += `<option value="${d.id}">${d.name} (${d.specialization})</option>`;
    });
}
async function bookMyAppointment() {

    const doctor_id = document.getElementById("doctorSelect").value;
    const date = document.getElementById("apptDate").value;
    const msgBox = document.getElementById("bookMsg");

    if (!doctor_id || !date) {
        msgBox.style.color = "red";
        msgBox.textContent = "Please select a doctor and date.";
        return;
    }

    const res = await fetch("/addAppointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient_id: patientId, doctor_id, date })
    });

    const text = await res.text();

    if (text === "Booked") {
        msgBox.style.color = "green";
        msgBox.textContent = "Appointment booked successfully!";
        loadMyAppointments();
    } else {
        msgBox.style.color = "red";
        msgBox.textContent = "Something went wrong.";
    }
}

function logout() {
    localStorage.clear();
    window.location.href = "/login.html";
}