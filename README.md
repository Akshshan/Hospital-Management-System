# 🏥 HEBE - Hospital Management System

A full-stack **Hospital Management System** built using **Node.js, Express.js, MySQL, HTML, CSS, and JavaScript**. The application provides secure role-based access for **Admin, Receptionist, Doctor, and Patient** users, enabling efficient hospital operations such as patient registration, appointment booking, and staff management.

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
- MySQL

### Authentication
- bcrypt

---

## 📂 Project Structure

```
HEBE-Hospital-Management-System/
│
├── public/
│   ├── css/
│   ├── js/
│   └── images/
│
├── routes/
├── views/
├── db.js
├── db.example.js
├── server.js
├── package.json
└── README.md
```

---

## ⚙️ Installation

### 1. Clone the repository

```bash
git clone https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
cd YOUR-REPOSITORY
```

---

### 2. Install dependencies

```bash
npm install
```

---

### 3. Create the database

Create a MySQL database named:

```sql
hospital
```

---

### 4. Run the SQL schema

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

### 5. Configure the database

Copy the example configuration file:

```bash
cp db.example.js db.js
```

Update `db.js` with your MySQL credentials.

Example:

```javascript
module.exports = {
    host: "localhost",
    user: "root",
    password: "YOUR_PASSWORD",
    database: "hospital"
};
```

---

### 6. Start the application

```bash
npm start
```

---

### 7. Open the application

Visit:

```
http://localhost:3000
```

---

## 👥 User Roles

| Role | Permissions |
|------|-------------|
| Admin | Manage Doctor and Receptionist accounts |
| Receptionist | Manage patients and appointments |
| Doctor | View assigned appointments |
| Patient | Register, login, and book appointments |

---

## 🔐 Authentication

- Password hashing using **bcrypt**
- Role-based authorization
- Secure login system
- Separate login tabs for different user roles

---

## 📸 Screenshots

You can add screenshots of:

- Home Page
- Login Page
- Patient Dashboard
- Doctor Dashboard
- Receptionist Dashboard
- Admin Dashboard
- Appointment Booking Page

---

## 🌟 Future Enhancements

- Email notifications
- Online payment integration
- Medical records management
- Prescription management
- Search and filter functionality
- Dashboard analytics
- JWT authentication
- Responsive mobile design

---

## 👩‍💻 Author

**Akshitha S**

Computer Science Engineering Student

---

## 📄 License

This project is developed for educational purposes.