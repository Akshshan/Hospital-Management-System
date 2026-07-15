/* ================= LOGIN PROTECTION ================= */
if (window.location.pathname === "/" || window.location.pathname.includes("index.html")) {
    if (localStorage.getItem("loggedIn") !== "true") {
        window.location.href = "/login.html";
    }
}
/* =====================================================
   ROLE-BASED UI VISIBILITY
===================================================== */
const currentRole = localStorage.getItem("staffRole");

if (currentRole === "admin") {
    document.getElementById("staffNavItem").style.display = "inline";
    loadStaff();
} else {
    document.getElementById("doctorsNavItem").style.display = "none";
    document.getElementById("doctorsFeatureCard").style.display = "none";
}
/* ================= PROFILE ================= */
if (document.getElementById("profileName")) {
    document.getElementById("profileName").innerText =
        localStorage.getItem("staffName") || "";
    document.getElementById("profileId").innerText =
        localStorage.getItem("staffId") || "";
    document.getElementById("profileRole").innerText =
        localStorage.getItem("staffRole") || "";
}

const profileBtn = document.getElementById("profileBtn");
const profileBox = document.getElementById("profileBox");

if (profileBtn) {
    profileBtn.addEventListener("click", () => {
        profileBox.style.display =
            profileBox.style.display === "block" ? "none" : "block";
    });
}

document.addEventListener("click", (e) => {
    if (
        profileBtn &&
        !profileBtn.contains(e.target) &&
        !profileBox.contains(e.target)
    ) {
        profileBox.style.display = "none";
    }
});

function logout() {
    localStorage.clear();
    window.location.href = "/login.html";
}

/* ================= MODAL ================= */
function openModal(id) {

    document.getElementById(id).style.display = "flex";

    if (id === "patientModal") {
        resetPatientForm();
        loadPatients();
    }

    if (id === "doctorModal") {
        resetDoctorForm();
        loadDoctors();
    }

    if (id === "apptModal") {
        loadAppointments();
        populateDropdowns();

        // Block past dates
        const today = new Date().toISOString().split("T")[0];
        document.getElementById("apptDate").setAttribute("min", today);
    }
}

function closeModal(id) {
    document.getElementById(id).style.display = "none";
}

/* ================= RESET FUNCTIONS ================= */
function resetPatientForm() {

    document.getElementById("name").value = "";
    document.getElementById("age").value = "";
    document.getElementById("disease").value = "";

    const btn = document.getElementById("patientBtn");
    btn.textContent = "Submit";
    btn.onclick = addPatient;

    const del = document.getElementById("delPatient");
    if (del) del.remove();
}

function resetDoctorForm() {

    document.getElementById("docName").value = "";
    document.getElementById("specialization").value = "";

    document.getElementById("docName").style.display = "none";
    document.getElementById("specialization").style.display = "none";
    document.getElementById("doctorBtn").style.display = "none";
    document.getElementById("doctorEditHeading").style.display = "none";
    document.getElementById("doctorEditDivider").style.display = "none";

    const del = document.getElementById("delDoctor");
    if (del) del.remove();
}

/* ================= PATIENT ================= */
async function loadPatients() {

    const patients = await (await fetch("/patients")).json();
    const list = document.getElementById("patientList");
    list.innerHTML = "";

    patients.forEach(p => {
        list.innerHTML += `
        <li onclick="editPatient(${p.id})">
            ${p.name || "Unknown"} - ${p.disease || "N/A"}
        </li>`;
    });

    updateStats();
}

async function addPatient() {

    const name = document.getElementById("name").value.trim();
    const age = document.getElementById("age").value.trim();
    const disease = document.getElementById("disease").value.trim();

    if (!name || !age || !disease) {
        alert("All fields are required!");
        return;
    }

    await fetch("/addPatient", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, age, disease })
    });

    resetPatientForm();
    loadPatients();
}

async function editPatient(id) {

    const patients = await (await fetch("/patients")).json();
    const p = patients.find(x => x.id === id);

    document.getElementById("name").value = p.name;
    document.getElementById("age").value = p.age;
    document.getElementById("disease").value = p.disease;

    const btn = document.getElementById("patientBtn");
    btn.textContent = "Update";
    btn.onclick = () => updatePatient(id);

    if (!document.getElementById("delPatient")) {
        const del = document.createElement("button");
        del.id = "delPatient";
        del.innerText = "Delete";
        del.style.marginLeft = "10px";
        del.onclick = () => deletePatient(id);
        btn.after(del);
    }
}

async function updatePatient(id) {

    const name = document.getElementById("name").value.trim();
    const age = document.getElementById("age").value.trim();
    const disease = document.getElementById("disease").value.trim();

    await fetch(`/updatePatient/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, age, disease })
    });

    resetPatientForm();
    loadPatients();
}

async function deletePatient(id) {

    if (!confirm("Are you sure?")) return;

    await fetch(`/deletePatient/${id}`, { method: "DELETE" });

    resetPatientForm();
    loadPatients();
}
/* =====================================================
   STAFF MANAGEMENT (Admin Only)
===================================================== */
async function loadStaff() {

    const res = await fetch("/staff");
    const staffMembers = await res.json();

    const list = document.getElementById("staffList");
    list.innerHTML = "";

    if (staffMembers.length === 0) {
        list.innerHTML = "<li>No staff accounts yet.</li>";
        return;
    }

    staffMembers.forEach(s => {
        list.innerHTML += `
            <li onclick="deleteStaff(${s.id})">
                ${s.name} (${s.username}) — ${s.role}
                <br><small>Click to remove</small>
            </li>
        `;
    });
}

function toggleSpecializationField() {
    const role = document.getElementById("staffRole").value;
    const specField = document.getElementById("staffSpecialization");
    specField.style.display = (role === "doctor") ? "block" : "none";
}

async function addStaff() {

    const name = document.getElementById("staffName").value;
    const username = document.getElementById("staffUsername").value;
    const password = document.getElementById("staffPassword").value;
    const role = document.getElementById("staffRole").value;
    const specialization = document.getElementById("staffSpecialization").value;

    const msgBox = document.getElementById("staffMsg");

    if (!name || !username || !password || !role) {
        msgBox.style.color = "red";
        msgBox.textContent = "Please fill all fields and select a role.";
        return;
    }

    if (role === "doctor" && !specialization) {
        msgBox.style.color = "red";
        msgBox.textContent = "Please enter specialization for doctor.";
        return;
    }

    const res = await fetch("/addStaff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, password, role, specialization })
    });

    const data = await res.json();

    if (data.status === "Success") {
        msgBox.style.color = "green";
        msgBox.textContent = "Staff account created successfully!";
        document.getElementById("staffName").value = "";
        document.getElementById("staffUsername").value = "";
        document.getElementById("staffPassword").value = "";
        document.getElementById("staffRole").value = "";
        document.getElementById("staffSpecialization").value = "";
        document.getElementById("staffSpecialization").style.display = "none";
        loadStaff();
    } else if (data.status === "Exists") {
        msgBox.style.color = "red";
        msgBox.textContent = "Username already taken.";
    } else {
        msgBox.style.color = "red";
        msgBox.textContent = "Something went wrong.";
    }
}

async function deleteStaff(id) {
    if (!confirm("Remove this staff account?")) return;

    await fetch(`/deleteStaff/${id}`, { method: "DELETE" });
    loadStaff();
}
/* ================= DOCTOR ================= */
async function loadDoctors() {

    const doctors = await (await fetch("/doctors")).json();
    const list = document.getElementById("doctorList");
    list.innerHTML = "";

    doctors.forEach(d => {
        list.innerHTML += `
        <li onclick="editDoctor(${d.id})">
            ${d.name || "Unknown"} - ${d.specialization || "N/A"}
        </li>`;
    });

    updateStats();
}

async function editDoctor(id) {

    const doctors = await (await fetch("/doctors")).json();
    const d = doctors.find(x => x.id === id);

    document.getElementById("docName").value = d.name;
    document.getElementById("specialization").value = d.specialization;

    document.getElementById("docName").style.display = "block";
    document.getElementById("specialization").style.display = "block";
    document.getElementById("doctorEditHeading").style.display = "block";
    document.getElementById("doctorEditDivider").style.display = "block";

    const btn = document.getElementById("doctorBtn");
    btn.style.display = "inline-block";
    btn.textContent = "Update";
    btn.onclick = () => updateDoctor(id);

    if (!document.getElementById("delDoctor")) {
        const del = document.createElement("button");
        del.id = "delDoctor";
        del.innerText = "Delete";
        del.style.marginLeft = "10px";
        del.onclick = () => deleteDoctor(id);
        btn.after(del);
    }
}

async function updateDoctor(id) {

    const name = document.getElementById("docName").value.trim();
    const specialization = document.getElementById("specialization").value.trim();

    await fetch(`/updateDoctor/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, specialization })
    });

    resetDoctorForm();
    loadDoctors();
}

async function deleteDoctor(id) {

    if (!confirm("Are you sure?")) return;

    await fetch(`/deleteDoctor/${id}`, { method: "DELETE" });

    resetDoctorForm();
    loadDoctors();
}

async function populateDropdowns() {

    const patients = await (await fetch("/patients")).json();
    const doctors = await (await fetch("/doctors")).json();

    const patientSelect = document.getElementById("patientSelect");
    const doctorSelect = document.getElementById("doctorSelect");

    // Clear
    patientSelect.innerHTML = `<option value="">Select Patient</option>`;
    doctorSelect.innerHTML = `<option value="">Select Doctor</option>`;

    patients.forEach(p => {
        patientSelect.innerHTML += 
            `<option value="${p.id}">${p.name}</option>`;
    });

    doctors.forEach(d => {
        doctorSelect.innerHTML += 
            `<option value="${d.id}">${d.name}</option>`;
    });
}


async function loadAppointments() {

    const appts = await (await fetch("/appointments")).json();
    const list = document.getElementById("appointmentList");
    list.innerHTML = "";

    appts.forEach(a => {

        const formattedDate = new Date(a.date)
            .toLocaleDateString("en-GB");

        list.innerHTML += `
        <li onclick="deleteAppointment(${a.id})">
            ${a.patient} with ${a.doctor} on ${formattedDate}
        </li>`;
    });

    updateStats();
}

async function bookAppointment() {

    const patientSelect = document.getElementById("patientSelect");
    const doctorSelect = document.getElementById("doctorSelect");
    const dateInput = document.getElementById("apptDate");

    const patient_id = patientSelect.value;
    const doctor_id = doctorSelect.value;
    const date = dateInput.value;

    if (!patient_id || !doctor_id || !date) {
        alert("Please select patient, doctor and date!");
        return;
    }

    await fetch("/addAppointment", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ patient_id, doctor_id, date })
    });

    patientSelect.value = "";
    doctorSelect.value = "";
    dateInput.value = "";

    loadAppointments();
}


async function deleteAppointment(id) {

    if (!confirm("Delete this appointment?")) return;

    await fetch(`/deleteAppointment/${id}`, { method: "DELETE" });

    loadAppointments();
}

/* ================= STATS ================= */
async function updateStats() {

    const res = await fetch("/stats");
    if (!res.ok) return;

    const data = await res.json();

    document.getElementById("patientCount").innerText = data.patients;
    document.getElementById("doctorCount").innerText = data.doctors;
    document.getElementById("apptCount").innerText = data.appointments;

    if (localStorage.getItem("staffRole") === "admin") {
        const staffRes = await fetch("/staff");
        const staffList = await staffRes.json();
        document.getElementById("staffCount").innerText = staffList.length;
    }
}
updateStats();