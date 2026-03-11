const API = "http://localhost:5000/api";

/* ================= REGISTER ================= */

async function registerUser() {

    const name = document.getElementById("regName").value;
    const userId = document.getElementById("regUserId").value;
    const phone = document.getElementById("regPhone").value;
    const password = document.getElementById("regPassword").value;

    if(!name || !userId || !phone || !password){
        alert("All fields required");
        return;
    }

    const email = phone + "@dds.com";

    const res = await fetch(API + "/register",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body: JSON.stringify({name,email,password})
    });

    const data = await res.json();
    alert(data.msg || "Registered");
}

/* ================= LOGIN ================= */

async function loginUser(){

    const phone = document.getElementById("loginUserId").value;
    const password = document.getElementById("loginPassword").value;

    if(!phone || !password){
        alert("Enter credentials");
        return;
    }

    const email = phone + "@dds.com";

    const res = await fetch(API + "/login",{
        method:"POST",
        headers:{ "Content-Type":"application/json"},
        body: JSON.stringify({email,password})
    });

    const data = await res.json();

    if(data.status){
        localStorage.setItem("token",data.token);
        alert("Login Success");
        window.location.href = "security-monitor.html";
    }else{
        alert(data.msg || "Login failed");
    }
}
