# 🏥 HEBE - Hospital Management System

A full-stack **Hospital Management System** built using **Node.js, Express.js, MySQL, HTML, CSS, and JavaScript**. The application provides secure role-based access for **Admin, Receptionist, Doctor, and Patient** users, enabling efficient hospital operations such as patient registration, appointment booking, and staff management.

---

## 🌐 Live Demo

🔗 **Live Application:**  
https://hospital-management-system-l7zs.onrender.com

---

## 🚀 Features

### 👤 Patient
- Register and create an account
- Secure login
- View personal dashboard
- Book appointments with doctors
- View booked appointments

### 👨‍⚕️ Doctor
- Secure login
- View only assigned appointments
- Access personal dashboard

### 🧑‍💼 Receptionist
- Secure login
- Manage patient records
- Schedule and manage appointments

### 🔐 Admin
- Secure login
- Create Doctor accounts
- Create Receptionist accounts
- Manage staff users

### 🔒 Security
- Role-based authentication
- Passwords securely hashed using **bcrypt**
- Separate login tabs for Patient, Staff, and Doctor

---

## 🛠️ Tech Stack

### Frontend
- HTML
- CSS
- JavaScript (Vanilla)

### Backend
- Node.js
- Express.js

### Database
- MySQL (Railway)

### Deployment
- Backend & Frontend: Render
- Database: Railway

### Authentication
- bcrypt

---

## 📂 Project Structure

```text
HEBE-Hospital-Management-System/
│
├── public/
│   ├── doctor-dashboard.html
│   ├── doctor-dashboard.js
│   ├── index.html
│   ├── login.html
│   ├── login.js
│   ├── patient-dashboard.html
│   ├── patient-dashboard.js
│   ├── register.html
│   ├── register.js
│   ├── script.js
│   └── style.css
│
├── db.example.js
├── db.js
├── package.json
├── package-lock.json
├── server.js
└── README.md
```

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/Akshshan/Hospital-Management-System.git
cd Hospital-Management-System
```

---

### 2. Install dependencies

```bash
npm install
```

---

### 3. Create a MySQL database

Create a database named:

```sql
hospital
```

---

### 4. Run the SQL Schema

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    username VARCHAR(100) UNIQUE,
    password VARCHAR(255),
    role VARCHAR(50),
    patient_id INT NULL,
    doctor_id INT NULL
);

CREATE TABLE patients (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    age INT,
    disease VARCHAR(255)
);

CREATE TABLE doctors (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100),
    specialization VARCHAR(100)
);

CREATE TABLE appointments (
    id INT AUTO_INCREMENT PRIMARY KEY,
    patient_id INT,
    doctor_id INT,
    date DATE,
    FOREIGN KEY (patient_id) REFERENCES patients(id),
    FOREIGN KEY (doctor_id) REFERENCES doctors(id)
);
```

---

### 5. Configure Environment Variables

Create a `.env` file:

```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=hospital
DB_PORT=3306
PORT=3000
```

---

### 6. Start the application

```bash
npm start
```

---

### 7. Open the application

```
http://localhost:3000
```

---

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| Admin | Manage doctors and receptionist accounts |
| Receptionist | Manage patients and appointments |
| Doctor | View assigned appointments |
| Patient | Register, login, and book appointments |

---

## 🔐 Authentication

- Secure password hashing using **bcrypt**
- Role-based authorization
- Separate login flows for Patient, Doctor, and Staff
- Session-based access using browser storage

---

## 📸 Screenshots

You can add screenshots of:

- Home Page
- Patient Registration
- Login Page
- Patient Dashboard
- Doctor Dashboard
- Receptionist Dashboard
- Admin Dashboard
- Appointment Management

---

## 🌟 Future Enhancements

- Email notifications
- Online appointment reminders
- Medical records management
- Prescription management
- Search and filter functionality
- Dashboard analytics
- JWT authentication
- Responsive mobile design

---

## 👩‍💻 Author

**Akshitha S**

---

## 📄 License

This project is developed for educational purposes.