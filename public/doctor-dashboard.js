// Redirect to login if not logged in as doctor
if (localStorage.getItem("loggedIn") !== "true" || localStorage.getItem("staffRole") !== "doctor") {
    window.location.href = "/login.html";
}

const doctorId = localStorage.getItem("doctorId");
const doctorName = localStorage.getItem("staffName");

document.getElementById("welcomeName").textContent = "Welcome, Dr. " + doctorName;

window.onload = () => {
    loadDoctorAppointments();
};

async function loadDoctorAppointments() {

    const res = await fetch(`/doctorAppointments/${doctorId}`);
    const appts = await res.json();

    const list = document.getElementById("doctorAppointmentsList");
    list.innerHTML = "";

    if (appts.length === 0) {
        list.innerHTML = "<li>No appointments scheduled.</li>";
        return;
    }

    appts.forEach(a => {
        const formattedDate = new Date(a.date).toLocaleDateString("en-GB");
        list.innerHTML += `<li>${a.patient} — ${formattedDate}</li>`;
    });
}

function logout() {
    localStorage.clear();
    window.location.href = "/login.html";
}