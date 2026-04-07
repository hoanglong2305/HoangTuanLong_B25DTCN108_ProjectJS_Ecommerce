const adminUser = [
    {
        email: "nvnam@gmail.com",
        password: "12345678",
        role: "admin"
    }
];

let users = JSON.parse(localStorage.getItem("users")) || [];

function login(e) {
    e.preventDefault();

    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();
    let isValid = true;

    if (email === "") {
        showErrorEmail("Email không được để trống", "block");
        isValid = false;
    } else {
        showErrorEmail("", "none");
    }

    if (password === "") {
        showErrorPassword("Mật khẩu không được để trống", "block");
        isValid = false;
    } else {
        showErrorPassword("", "none");
    }

    if (!isValid) return;

    let isAdmin = adminUser.find(user => user.email === email && user.password === password);

    if (isAdmin) {
        showToast("Đăng nhập admin thành công!");

        setTimeout(() => {
            window.location.href = "category_manager.html";
        }, 1500);
        return;
    }

    let isUser = users.find(user => user.email === email && user.password === password);

    if (isUser) {
        showToast("Đăng nhập thành công!");

        setTimeout(() => {
            window.location.href = "home.html";
        }, 1500);
    } else {
        showErrorLogin("Email hoặc mật khẩu không đúng", "block");
    }

}

function showErrorEmail(errorEmail, display) {
    document.querySelector(".error-email").textContent = errorEmail;
    document.querySelector(".error-email").style.display = display;
}

function showErrorPassword(errorPassword, display) {
    document.querySelector(".error-password").textContent = errorPassword;
    document.querySelector(".error-password").style.display = display;
}

function showErrorLogin(errorLogin, display) {
    document.querySelector(".error-login").textContent = errorLogin;
    document.querySelector(".error-login").style.display = display;
}


function showToast(message) {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = 'toast success';
    toast.innerHTML = `
        <i class="fas fa-check-circle" style="color: #2ecc71;"></i>
        <span>${message}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.remove();
    }, 3000);
}