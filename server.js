require("dotenv").config();
const express = require("express");
const bodyParser = require("body-parser");
const cors = require("cors");
const bcrypt = require("bcrypt");
const db = require("./db");

const app = express();

app.use(cors());
app.use(bodyParser.json());
app.get("/", (req, res) => {
    res.sendFile(__dirname + "/public/register.html");
});
app.use(express.static("public"));
/* =====================================================
   PATIENT REGISTRATION API
===================================================== */
app.post("/registerPatient", (req, res) => {

    const { name, age, disease, username, password } = req.body;

    if (!name || !age || !username || !password) {
        return res.json({ status: "Error", message: "All fields are required" });
    }

    // Step 1: check if username already exists
    const checkSql = `SELECT id FROM users WHERE username = ?`;

    db.query(checkSql, [username], (err, result) => {
        if (err) {
            console.log(err);
            return res.json({ status: "Error" });
        }

        if (result.length > 0) {
            return res.json({ status: "Exists", message: "Username already taken" });
        }

        // Step 2: create the patient record first
        const insertPatientSql = `
            INSERT INTO patients (name, age, disease)
            VALUES (?, ?, ?)
        `;

        db.query(insertPatientSql, [name, age, disease || ""], async (err, patientResult) => {
            if (err) {
                console.log(err);
                return res.json({ status: "Error" });
            }

            const newPatientId = patientResult.insertId;

            // Hash the password before saving
            const hashedPassword = await bcrypt.hash(password, 10);

            // Step 3: create the login account, linked to that patient record
            const insertUserSql = `
                INSERT INTO users (name, username, password, role, patient_id)
                VALUES (?, ?, ?, 'patient', ?)
            `;

            db.query(insertUserSql, [name, username, hashedPassword, newPatientId], (err) => {
                if (err) {
                    console.log(err);
                    return res.json({ status: "Error" });
                }

                res.json({ status: "Success" });
            });
        });
    });
});
/* =====================================================
   LOGIN API
===================================================== */
app.post("/login", (req, res) => {

    const { username, password } = req.body;

    const sql = `
        SELECT id, name, role, patient_id, doctor_id, password
        FROM users
        WHERE username = ?
    `;

    db.query(sql, [username], async (err, result) => {

        if (err) {
            console.log(err);
            return res.json({ status: "Error" });
        }

        if (result.length === 0) {
            return res.json({ status: "Invalid" });
        }

        const user = result[0];

        try {
            const match = await bcrypt.compare(password, user.password);

            if (match) {
                res.json({
                    status: "Success",
                    id: user.id,
                    name: user.name,
                    role: user.role,
                    patient_id: user.patient_id,
                    doctor_id: user.doctor_id
                });
            } else {
                res.json({ status: "Invalid" });
            }
        } catch (compareErr) {
            console.log(compareErr);
            res.json({ status: "Error" });
        }

    });
});
/* =====================================================
   STAFF MANAGEMENT APIs (Admin only)
===================================================== */
app.post("/addStaff", async (req, res) => {

    const { name, username, password, role, specialization } = req.body;

    if (!name || !username || !password || !role) {
        return res.json({ status: "Error", message: "All fields are required" });
    }

    if (role !== "receptionist" && role !== "doctor") {
        return res.json({ status: "Error", message: "Invalid role" });
    }

    if (role === "doctor" && !specialization) {
        return res.json({ status: "Error", message: "Specialization is required for doctors" });
    }

    const checkSql = `SELECT id FROM users WHERE username = ?`;

    db.query(checkSql, [username], (err, result) => {
        if (err) {
            console.log(err);
            return res.json({ status: "Error" });
        }

        if (result.length > 0) {
            return res.json({ status: "Exists", message: "Username already taken" });
        }

        if (role === "doctor") {

            // Step 1: create the doctor record first
            const insertDoctorSql = `
                INSERT INTO doctors (name, specialization)
                VALUES (?, ?)
            `;

            db.query(insertDoctorSql, [name, specialization], async (err, doctorResult) => {
                if (err) {
                    console.log(err);
                    return res.json({ status: "Error" });
                }

                const newDoctorId = doctorResult.insertId;

                // Hash the password before saving
                const hashedPassword = await bcrypt.hash(password, 10);

                // Step 2: create the login account, linked to that doctor record
                const insertUserSql = `
                    INSERT INTO users (name, username, password, role, doctor_id)
                    VALUES (?, ?, ?, 'doctor', ?)
                `;

                db.query(insertUserSql, [name, username, hashedPassword, newDoctorId], (err) => {
                    if (err) {
                        console.log(err);
                        return res.json({ status: "Error" });
                    }
                    res.json({ status: "Success" });
                });
            });

        } else {

            // Receptionist — no linked table needed
            (async () => {
                const hashedPassword = await bcrypt.hash(password, 10);

                const insertUserSql = `
                    INSERT INTO users (name, username, password, role)
                    VALUES (?, ?, ?, ?)
                `;

                db.query(insertUserSql, [name, username, hashedPassword, role], (err) => {
                    if (err) {
                        console.log(err);
                        return res.json({ status: "Error" });
                    }
                    res.json({ status: "Success" });
                });
            })();
        }
    });
});

app.get("/staff", (req, res) => {

    const sql = `
        SELECT id, name, username, role
        FROM users
        WHERE role IN ('receptionist', 'doctor')
    `;

    db.query(sql, (err, result) => {
        if (err) return res.send("Error fetching staff");
        res.json(result);
    });
});

app.delete("/deleteStaff/:id", (req, res) => {

    db.query(
        "DELETE FROM users WHERE id=? AND role IN ('receptionist','doctor')",
        [req.params.id],
        (err) => {
            if (err) return res.send("Error deleting staff");
            res.send("Deleted");
        }
    );
});

/* =====================================================
   PATIENT APIs
===================================================== */
app.post("/addPatient", (req, res) => {

    const { name, age, disease } = req.body;

    db.query(
        "INSERT INTO patients (name, age, disease) VALUES (?, ?, ?)",
        [name, age, disease],
        (err) => {
            if (err) return res.send("Error inserting patient");
            res.send("Patient Added");
        }
    );
});

app.get("/patients", (req, res) => {
    db.query("SELECT * FROM patients", (err, result) => {
        if (err) return res.send("Error fetching patients");
        res.json(result);
    });
});

app.put("/updatePatient/:id", (req, res) => {

    const { name, age, disease } = req.body;

    db.query(
        "UPDATE patients SET name=?, age=?, disease=? WHERE id=?",
        [name, age, disease, req.params.id],
        (err) => {
            if (err) return res.send("Error updating");
            res.send("Updated");
        }
    );
});

app.delete("/deletePatient/:id", (req, res) => {

    db.query(
        "DELETE FROM patients WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) return res.send("Error deleting");
            res.send("Deleted");
        }
    );
});


/* =====================================================
   DOCTOR APIs
===================================================== */
app.post("/addDoctor", (req, res) => {

    const { name, specialization } = req.body;

    db.query(
        "INSERT INTO doctors (name, specialization) VALUES (?, ?)",
        [name, specialization],
        (err) => {
            if (err) return res.send("Error inserting doctor");
            res.send("Doctor Added");
        }
    );
});

app.get("/doctors", (req, res) => {
    db.query("SELECT * FROM doctors", (err, result) => {
        if (err) return res.send("Error fetching doctors");
        res.json(result);
    });
});

app.put("/updateDoctor/:id", (req, res) => {

    const { name, specialization } = req.body;

    db.query(
        "UPDATE doctors SET name=?, specialization=? WHERE id=?",
        [name, specialization, req.params.id],
        (err) => {
            if (err) return res.send("Error updating doctor");
            res.send("Updated");
        }
    );
});

app.delete("/deleteDoctor/:id", (req, res) => {

    db.query(
        "DELETE FROM doctors WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) return res.send("Error deleting doctor");
            res.send("Deleted");
        }
    );
});


/* =====================================================
   APPOINTMENT APIs
===================================================== */
app.post("/addAppointment", (req, res) => {

    const { patient_id, doctor_id, date } = req.body;

    db.query(
        "INSERT INTO appointments (patient_id, doctor_id, date) VALUES (?, ?, ?)",
        [patient_id, doctor_id, date],
        (err) => {
            if (err) return res.send("Error booking appointment");
            res.send("Booked");
        }
    );
});

app.get("/appointments", (req, res) => {

    const sql = `
        SELECT a.id,
               p.name AS patient,
               d.name AS doctor,
               a.date
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        JOIN doctors d ON a.doctor_id = d.id
    `;

    db.query(sql, (err, result) => {
        if (err) return res.send("Error fetching appointments");
        res.json(result);
    });
});
app.get("/myAppointments/:patientId", (req, res) => {

    const sql = `
        SELECT a.id,
               d.name AS doctor,
               a.date
        FROM appointments a
        JOIN doctors d ON a.doctor_id = d.id
        WHERE a.patient_id = ?
    `;

    db.query(sql, [req.params.patientId], (err, result) => {
        if (err) return res.send("Error fetching your appointments");
        res.json(result);
    });
});
app.get("/doctorAppointments/:doctorId", (req, res) => {

    const sql = `
        SELECT a.id,
               p.name AS patient,
               a.date
        FROM appointments a
        JOIN patients p ON a.patient_id = p.id
        WHERE a.doctor_id = ?
        ORDER BY a.date ASC
    `;

    db.query(sql, [req.params.doctorId], (err, result) => {
        if (err) return res.send("Error fetching doctor appointments");
        res.json(result);
    });
});
app.delete("/deleteAppointment/:id", (req, res) => {

    db.query(
        "DELETE FROM appointments WHERE id=?",
        [req.params.id],
        (err) => {
            if (err) return res.send("Error deleting appointment");
            res.send("Deleted");
        }
    );
});


/* =====================================================
   STATS API (For Dashboard Counters)
===================================================== */
app.get("/stats", (req, res) => {

    const sql = `
        SELECT
        (SELECT COUNT(*) FROM patients) AS patients,
        (SELECT COUNT(*) FROM doctors) AS doctors,
        (SELECT COUNT(*) FROM appointments) AS appointments
    `;

    db.query(sql, (err, result) => {

        if (err) {
            console.log(err);
            return res.send("Error fetching stats");
        }

        res.json(result[0]);
    });
});


/* =====================================================
   SERVER START
===================================================== */
const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`🚀 Hospital Server running on port ${PORT}`);
});