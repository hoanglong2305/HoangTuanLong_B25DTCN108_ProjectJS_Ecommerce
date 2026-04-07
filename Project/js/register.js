let users = JSON.parse(localStorage.getItem("users")) || [];

function register(e) {
    e.preventDefault();

    let isValid = true;

    let first_name = document.getElementById("firstName").value.trim();
    let last_name = document.getElementById("lastName").value.trim();
    let email = document.getElementById("email").value.trim();
    let password = document.getElementById("password").value.trim();
    let confirmPassword = document.getElementById("confirmPassword").value.trim();
    let checkBox = document.getElementById("terms");
    let message = document.getElementById("message");

    // Name
    if (first_name === "" || last_name === "") {
        showErrorName("Họ và tên không được để trống", "block");
        isValid = false;
    } else {
        showErrorName("", "none");
    }

    // Email
    if (email === "") {
        showErrorEmail("Email không được để trống", "block");
        isValid = false;
    } else if (!validateEmail(email)) {
        showErrorEmail("Email không đúng định dạng", "block");
        isValid = false;
    } else if (users.some(u => u.email === email)) {
        showErrorEmail("Email này đã tồn tại", "block");
        isValid = false;
    } else {
        showErrorEmail("", "none");
    }

    if (password === "") {
        showErrorPassword("Mật khẩu không được để trống", "block");
        isValid = false;
    } else if (password.length < 8) {
        showErrorPassword("Mật khẩu phải có tối thiểu 8 kí tự", "block")
        isValid = false;
    } else {
        showErrorPassword("", "none")
    }

    if (confirmPassword === "") {
        showErrorConfirmPassword("Xác nhận mật khẩu không được để trống", "block");
        isValid = false;
    } else if (password !== confirmPassword) {
        showErrorConfirmPassword("Mật khẩu xác nhận phải trùng khớp với mật khẩu đăng kí", "block");
        isValid = false;
    } else {
        showErrorConfirmPassword("", "none");
    }

    // Term
    if (!checkBox.checked) {
        message.innerText = "Vui lòng xác nhận điều khoản";
        isValid = false;
    } else {
        message.innerText = "";
    }

    if (!isValid) return;

    let user = {
        first_name,
        last_name,
        email,
        password
    };

    users.push(user);
    localStorage.setItem("users", JSON.stringify(users));

    showToast("Đăng ký thành công!");
    setTimeout(() => {
        window.location.href = "login.html";
    }, 1500);
}


function showErrorEmail(errorEmail, display) {
    document.querySelector(".error-email").textContent = errorEmail;
    document.querySelector(".error-email").style.display = display;
}

function showErrorPassword(errorPassword, display) {
    document.querySelector(".error-password").textContent = errorPassword;
    document.querySelector(".error-password").style.display = display;
}

function showErrorName(errorName, display) {
    document.querySelector(".error-name").textContent = errorName;
    document.querySelector(".error-name").style.display = display;
}

function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

function showErrorConfirmPassword(errorConfirmPassword, display) {
    document.querySelector(".error-confirm-password").textContent = errorConfirmPassword;
    document.querySelector(".error-confirm-password").style.display = display;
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
    }, 2000);
}