// Prevent logged-in user from coming back to login page
if(localStorage.getItem("loggedIn")==="true"){
    if(localStorage.getItem("staffRole") === "patient"){
        window.location.href="/patient-dashboard.html";
    } else if(localStorage.getItem("staffRole") === "doctor"){
        window.location.href="/doctor-dashboard.html";
    } else {
        window.location.href="/index.html";
    }
}

let selectedRole = "patient";

function selectRole(role){
    selectedRole = role;

    document.querySelectorAll(".role-tab").forEach(tab => {
        tab.classList.remove("active");
    });

    document.querySelector(`.role-tab[data-role="${role}"]`).classList.add("active");
}

function togglePassword() {
    const passwordInput = document.getElementById("password");
    passwordInput.type = passwordInput.type === "password" ? "text" : "password";
}

async function login(){

    const username=document.getElementById("username").value.trim();
    const password=document.getElementById("password").value.trim();
    const msgBox=document.getElementById("msg");

    if(!username || !password){
        msgBox.innerText="Please enter username and password";
        return;
    }

    try{
        const res=await fetch("/login",{
            method:"POST",
            headers:{"Content-Type":"application/json"},
            body:JSON.stringify({username,password})
        });

        const data=await res.json();

        if(data.status==="Success"){

            const actualRole = data.role;
            const isStaffRole = (actualRole === "admin" || actualRole === "receptionist");

            const roleMatches =
                (selectedRole === "patient" && actualRole === "patient") ||
                (selectedRole === "doctor" && actualRole === "doctor") ||
                (selectedRole === "staff" && isStaffRole);

            if(!roleMatches){
                msgBox.innerText = "Please select the correct login type for your account.";
                return;
            }

            localStorage.setItem("loggedIn","true");
            localStorage.setItem("staffName",data.name);
            localStorage.setItem("staffId",data.id);
            localStorage.setItem("staffRole",data.role);
            localStorage.setItem("patientId",data.patient_id);
            localStorage.setItem("doctorId",data.doctor_id);

            if(actualRole === "patient"){
                window.location.href="/patient-dashboard.html";
            } else if(actualRole === "doctor"){
                window.location.href="/doctor-dashboard.html";
            } else {
                window.location.href="/index.html";
            }

        }else{
            msgBox.innerText="Invalid Username or Password";
        }

    }catch(error){
        msgBox.innerText="Server error. Try again.";
    }
}