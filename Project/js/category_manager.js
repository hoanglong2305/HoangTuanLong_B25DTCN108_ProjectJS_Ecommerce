// logout event
const avatar = document.querySelector('.avatar-toggle');
const dropdown = document.getElementById('userDropdown');

avatar.addEventListener('click', function (e) {
    e.stopPropagation();
    dropdown.classList.toggle('show');
});

window.addEventListener('click', function () {
    if (dropdown.classList.contains('show')) {
        dropdown.classList.remove('show');
    }
});

const logoutBtn = document.getElementById('logoutBtn');

logoutBtn.addEventListener('click', function () {

    showToast("Đăng xuất thành công")
    setTimeout(() => {
        window.location.href = "login.html";
    }, 1500);
});

//toast
function showToast(type, message = "") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');

    toast.className = `toast ${type}`;

    const statusConfig = {
        success: {
            icon: 'fa-check-circle',
            color: '#2ecc71',
            defaultMsg: 'Thành công!'
        },
        error: {
            icon: 'fa-exclamation-circle',
            color: '#e74c3c',
            defaultMsg: 'Đã có lỗi xảy ra!'
        }
    };

    const config = statusConfig[type] || statusConfig.success;

    toast.innerHTML = `
        <i class="fas ${config.icon}" style="color: ${config.color};"></i>
        <span>${message || config.defaultMsg}</span>
    `;

    container.appendChild(toast);

    setTimeout(() => {
        toast.style.animation = "fadeOut 0.5s ease forwards";
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// du lieu
let categories = JSON.parse(localStorage.getItem('categories')) || [
    {
        id: 1,
        category_code: "DM001",
        category_name: "Hoa quả",
        status: "ACTIVE",
        created_at: "2021-01-01T00:00:00Z"
    },
    {
        id: 2,
        category_code: "DM002",
        category_name: "Rau củ",
        status: "INACTIVE",
        created_at: "2021-01-01T00:00:00Z"
    }
];

let products = JSON.parse(localStorage.getItem('products')) || [
    { id: 101, product_name: "Táo Mỹ", category_id: 1 },
];

let deleteIndex = null;
let editIndex = null;
let currentPage = 1;
const itemsPerPage = 5;
let filteredData = [...categories];

// tien ich
function saveToStorage() {
    localStorage.setItem('categories', JSON.stringify(categories));
}

// validate
function validateCategory(code, name, currentId = null) {
    let isValid = true;

    // Kiểm tra Mã danh mục
    if (!code) {
        showErrorID("Mã danh mục không được để trống", "block");
        isValid = false;
    } else if (categories.some(c => c.category_code === code && c.id !== currentId)) {
        showErrorID("Mã danh mục đã tồn tại", "block");
        isValid = false;
    } else {
        showErrorID("", "none");
    }

    // Kiểm tra Tên danh mục
    if (!name) {
        showErrorName("Tên danh mục không được để trống", "block");
        isValid = false;
    } else if (categories.some(c => c.category_name.toLowerCase() === name.toLowerCase() && c.id !== currentId)) {
        showErrorName("Tên danh mục đã tồn tại", "block");
        isValid = false;
    } else {
        showErrorName("", "none");
    }

    return isValid;
}
// hien thi phan trang
function renderCategory(data = filteredData) {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const pageData = data.slice(startIndex, startIndex + itemsPerPage);

    if (pageData.length === 0 && currentPage > 1) {
        currentPage--;
        renderCategory(data);
        return;
    }

    let str = "";
    pageData.forEach((item) => {
        const actualIndex = categories.findIndex(c => c.id === item.id);
        const statusText = item.status === "ACTIVE" ? "● Đang hoạt động" : "● Ngừng hoạt động";
        const statusClass = item.status === "ACTIVE" ? "status-active" : "status-inactive";

        str += `<tr>
                    <td>${item.category_code}</td>
                    <td>${item.category_name}</td>
                    <td><span class="${statusClass}">${statusText}</span></td>
                    <td class="actions">
                        <div class="actions-container">
                            <img src="../assets/Icon/32px/remove.png" class="remove" onclick="deleteCategory(${actualIndex})">
                            <img src="../assets/Icon/32px/edit.png" class="edit" onclick="openModalEdit(${actualIndex})">
                        </div>
                    </td>
                </tr>`;
    });

    document.getElementById("tbody").innerHTML = str || '<tr><td colspan="4" style="text-align:center">Không có dữ liệu</td></tr>';
    renderPagination(data.length);
}

function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
    let html = `<button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>&larr;</button>`;
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="${i === currentPage ? 'page-active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }
    html += `<button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>&rarr;</button>`;
    document.querySelector(".pagination").innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    renderCategory(filteredData);
}

// them
function handleAddCategory() {
    const code = document.getElementById("add-category-code").value.trim();
    const name = document.getElementById("add-category-name").value.trim();
    const status = document.querySelector('input[name="add-status"]:checked').value;

    if (!validateCategory(code, name)) {
        return;
    }

    categories.push({
        id: Date.now(),
        category_code: code,
        category_name: name,
        status: status,
        created_at: new Date().toISOString()
    });

    saveToStorage();
    filteredData = [...categories];
    renderCategory(filteredData);
    closeModalAdd();
    showToast("success", "Thêm danh mục thành công!");
}

// cap nhat
function openModalEdit(index) {
    editIndex = index;
    const item = categories[index];
    document.getElementById("edit-category-code").value = item.category_code;
    document.getElementById("edit-category-name").value = item.category_name;
    document.querySelectorAll(`input[name="edit-status"]`).forEach(radio => {
        radio.checked = (radio.value === item.status);
    });
    document.getElementById("modal-edit").style.display = "flex";
}

function handleUpdateCategory() {
    const code = document.getElementById("edit-category-code").value.trim();
    const name = document.getElementById("edit-category-name").value.trim();
    const status = document.querySelector('input[name="edit-status"]:checked').value;
    const currentId = categories[editIndex].id;

    if (!validateCategory(code, name, currentId)) return;

    categories[editIndex] = { ...categories[editIndex], category_code: code, category_name: name, status: status };
    saveToStorage();
    filteredData = [...categories];
    renderCategory(filteredData);
    closeModalEdit();
    showToast("success", "Cập nhật thành công!");
}

// xoa
function deleteCategory(index) {
    deleteIndex = index;
    document.getElementById("modal-confirm-delete").style.display = "flex";
}

document.getElementById("confirmDeleteBtn").addEventListener("click", function () {
    if (deleteIndex !== null) {
        const cat = categories[deleteIndex];
        const hasPro = products.some(p => p.category_id === cat.id);

        if (hasPro) {
            showToast("error", `Không thể xóa! Danh mục "${cat.category_name}" đang có sản phẩm.`);
        } else {
            categories.splice(deleteIndex, 1);
            saveToStorage();
            filteredData = [...categories];
            renderCategory(filteredData);
            showToast("success", "Xóa thành công!");
        }
        closeModalDelete();
    }
});

// tim kiem / loc
function searchCategory() {
    const val = document.getElementById("searchInput").value.toLowerCase().trim();
    filteredData = categories.filter(c => c.category_name.toLowerCase().includes(val));
    currentPage = 1;
    renderCategory(filteredData);
}

document.getElementById("status-select").addEventListener("change", function () {
    const val = this.value;
    filteredData = val === "all" ? [...categories] : categories.filter(c => c.status === val);
    currentPage = 1;
    renderCategory(filteredData);
});

// dong mo modal
function openModalAdd() {
    document.getElementById("modal-add").style.display = "flex";
}
function closeModalAdd() {
    document.getElementById("modal-add").style.display = "none";
    document.getElementById("add-category-code").value = "";
    document.getElementById("add-category-name").value = "";
}
function closeModalEdit() {
    document.getElementById("modal-edit").style.display = "none";
    editIndex = null;
}
function closeModalDelete() {
    document.getElementById("modal-confirm-delete").style.display = "none";
    deleteIndex = null;
}

renderCategory();

// sap xep
let sortStatus = {
    key: null,
    direction: 'asc'
};

function handleSort(key) {
    if (sortStatus.key === key) {
        sortStatus.direction = sortStatus.direction === 'asc' ? 'desc' : 'asc';
    } else {
        sortStatus.key = key;
        sortStatus.direction = 'asc';
    }

    filteredData.sort((a, b) => {
        let valA = a[key].toString().toLowerCase();
        let valB = b[key].toString().toLowerCase();
        return sortStatus.direction === 'asc'
            ? valA.localeCompare(valB)
            : valB.localeCompare(valA);
    });

    const allIcons = document.querySelectorAll('.data-table th i');
    allIcons.forEach(icon => icon.classList.remove('rotate-180'));

    if (sortStatus.direction === 'desc') {
        const currentIcon = event.currentTarget.querySelector('i') || event.target;
        currentIcon.classList.add('rotate-180');
    }

    currentPage = 1;
    renderCategory(filteredData);
}


function showErrorID(errorId, display) {
    document.querySelector(".error-id").textContent = errorId;
    document.querySelector(".error-id").style.display = display;
}

function showErrorName(errorName, display) {
    document.querySelector(".error-name").textContent = errorName;
    document.querySelector(".error-name").style.display = display;
}