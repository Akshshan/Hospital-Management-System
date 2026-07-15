async function registerPatient() {

    const name = document.getElementById("regName").value;
    const age = document.getElementById("regAge").value;
    const disease = document.getElementById("regDisease").value;
    const username = document.getElementById("regUsername").value;
    const password = document.getElementById("regPassword").value;

    const messageBox = document.getElementById("regMessage");

    if (!name || !age || !username || !password) {
        messageBox.textContent = "Please fill all required fields.";
        return;
    }

    try {
        const response = await fetch("http://localhost:3000/registerPatient", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, age, disease, username, password })
        });

        const data = await response.json();

        if (data.status === "Success") {
            messageBox.style.color = "green";
            messageBox.textContent = "Registration successful! Redirecting to login...";
            setTimeout(() => {
                window.location.href = "login.html";
            }, 1500);
        } else if (data.status === "Exists") {
            messageBox.style.color = "red";
            messageBox.textContent = "Username already taken. Try another.";
        } else {
            messageBox.style.color = "red";
            messageBox.textContent = "Something went wrong. Please try again.";
        }

    } catch (err) {
        console.log(err);
        messageBox.textContent = "Server error. Please try again.";
    }
}

function toggleRegPassword() {
    const passwordInput = document.getElementById("regPassword");
    passwordInput.type = passwordInput.type === "password" ? "text" : "password";
}