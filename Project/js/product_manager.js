// logout event
const avatar = document.querySelector('.avatar-toggle');
const dropdown = document.getElementById('userDropdown');

avatar?.addEventListener('click', (e) => {
    e.stopPropagation();
    dropdown.classList.toggle('show');
});

window.addEventListener('click', () => dropdown?.classList.remove('show'));

document.getElementById('logoutBtn')?.addEventListener('click', () => {
    alert("Đăng xuất thành công!");
    window.location.href = "login.html";
});

//toast
function showToast(message, type = "success") {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `<i class="fas fa-check-circle"></i> <span>${message}</span>`;
    container.appendChild(toast);
    setTimeout(() => toast.remove(), 3000);
}

let products = JSON.parse(localStorage.getItem('products')) || [
    { id: 1, product_code: "SP001", product_name: "Táo Mỹ", stock: 100, price: 50000, discount: 5, status: "ACTIVE", image: "apple.jpg" },
    { id: 2, product_code: "SP002", product_name: "Cà chua Hà Lan", stock: 50, price: 30000, discount: 0, status: "INACTIVE", image: "tomato.jpg" }
];

let filteredProducts = [...products];
let currentPage = 1;
const itemsPerPage = 5;


//render
function renderProduct(data = filteredProducts) {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const pageData = data.slice(startIndex, startIndex + itemsPerPage);
    let str = "";

    pageData.forEach(item => {
        const statusClass = item.status === "ACTIVE" ? "status-active" : "status-inactive";
        str += `
            <tr>
                <td>${item.product_code}</td>
                <td style="font-weight: 600;">${item.product_name}</td>
                <td>${Number(item.price).toLocaleString('vi-VN')} đ</td>
                <td>${item.stock}</td>
                <td>${item.discount}%</td>
                <td><span class="${statusClass}">● ${item.status === 'ACTIVE' ? 'Đang hoạt động' : 'Ngừng hoạt động'}</span></td>
                <td class="actions">
            <div class="actions-container">
                <i class="fas fa-trash-alt remove" style="color: #ff4d4f;" onclick="deleteProduct(${item.id})"></i>
                <i class="fas fa-pencil-alt edit" style="color: #ffad14;" onclick="openModalEditProduct(${item.id})"></i>
            </div>
        </td>
            </tr>`;
    });

    document.getElementById("tbody").innerHTML = str || '<tr><td colspan="7">Không tìm thấy sản phẩm nào</td></tr>';
    renderPagination(data.length);
}

// phan trang
function renderPagination(totalItems) {
    const totalPages = Math.ceil(totalItems / itemsPerPage) || 1;
    let html = `<button onclick="changePage(${currentPage - 1})" ${currentPage === 1 ? 'disabled' : ''}>&larr;</button>`;
    for (let i = 1; i <= totalPages; i++) {
        html += `<button class="${i === currentPage ? 'page-active' : ''}" onclick="changePage(${i})">${i}</button>`;
    }
    html += `<button onclick="changePage(${currentPage + 1})" ${currentPage === totalPages ? 'disabled' : ''}>&rarr;</button>`;
    document.getElementById("pagination").innerHTML = html;
}

function changePage(page) {
    currentPage = page;
    renderProduct();
}


// tim kiem
function handleSearch() {
    const val = document.getElementById("searchInput").value.toLowerCase();
    filteredProducts = products.filter(p => p.product_name.toLowerCase().includes(val));
    currentPage = 1;
    renderProduct();
}

document.getElementById("status-select").addEventListener("change", function () {
    const val = this.value;
    filteredProducts = val === "all" ? [...products] : products.filter(p => p.status === val);
    currentPage = 1;
    renderProduct();
});


// them san pham
function handleAddProduct() {
    const code = document.getElementById("add-product-code").value.trim();
    const name = document.getElementById("add-product-name").value.trim();
    const price = Number(document.getElementById("add-product-price").value);
    const stock = Number(document.getElementById("add-product-stock").value);
    const image = document.getElementById("add-product-image").value.trim();
    const status = document.querySelector('input[name="status-prod"]:checked').value;

    // Validation
    if (!code) return alert("Mã sản phẩm không được để trống!");
    if (products.some(p => p.product_code === code)) return alert("Mã sản phẩm đã tồn tại!");
    if (!name) return alert("Tên sản phẩm không được để trống!");
    if (products.some(p => p.product_name === name)) return alert("Tên sản phẩm đã tồn tại!");
    if (price <= 0) return alert("Giá phải lớn hơn 0!");
    if (stock < 0) return alert("Số lượng không được âm!");
    if (!/\.(jpg|jpeg|png|webp)$/i.test(image)) return alert("Hình ảnh phải đúng định dạng (JPG, PNG, WebP)!");

    const newProduct = {
        id: Date.now(),
        product_code: code,
        product_name: name,
        price,
        stock,
        discount: document.getElementById("add-product-discount").value || 0,
        image,
        status,
        created_at: new Date().toISOString()
    };

    products.push(newProduct);
    localStorage.setItem('products', JSON.stringify(products));
    filteredProducts = [...products];
    renderProduct();
    closeModalAdd();
    showToast("Thêm sản phẩm thành công!");
}

// xoa san pham
function deleteProduct(id) {
    if (confirm("Bạn có chắc chắn muốn xóa?")) {
        products = products.filter(p => p.id !== id);
        localStorage.setItem('products', JSON.stringify(products));
        filteredProducts = [...products];
        renderProduct();
        showToast("Xóa thành công!");
    }
}

function openModalAdd() { document.getElementById("modal-add-overlay").style.display = "flex"; }
function closeModalAdd() { document.getElementById("modal-add-overlay").style.display = "none"; }

// Khởi chạy
renderProduct();