// Hàm tìm kiếm sách
function searchBooks() {
    const searchInput = document.getElementById('search-input');
    const searchTerm = searchInput.value.toLowerCase().trim();
    const bookCards = document.querySelectorAll('.book-card');
    let foundBooks = false;

    // Kiểm tra xem có phải tìm theo tác giả không (bắt đầu bằng "tg:" hoặc "author:")
    const isAuthorSearch = searchTerm.startsWith('tg:') || searchTerm.startsWith('author:');
    const searchValue = isAuthorSearch ? searchTerm.split(':')[1].trim() : searchTerm;

    bookCards.forEach(card => {
        const title = card.querySelector('h3').textContent.toLowerCase();
        const author = card.querySelector('.author').textContent.toLowerCase();
        
        if (isAuthorSearch) {
            // Nếu tìm theo tác giả, chỉ so sánh với tên tác giả
            if (author.includes(searchValue)) {
                card.style.display = 'block';
                foundBooks = true;
            } else {
                card.style.display = 'none';
            }
        } else {
            // Tìm kiếm bình thường (cả tiêu đề và tác giả)
            if (title.includes(searchValue) || author.includes(searchValue)) {
                card.style.display = 'block';
                foundBooks = true;
            } else {
                card.style.display = 'none';
            }
        }
    });

    // Xử lý thông báo không tìm thấy kết quả
    const noResultsMsg = document.getElementById('no-results-message');
    
    if (!foundBooks && searchValue !== '') {
        if (!noResultsMsg) {
            const message = document.createElement('p');
            message.id = 'no-results-message';
            message.className = 'no-results';
            message.textContent = isAuthorSearch ? 
                'Không tìm thấy sách của tác giả này' : 
                'Không tìm thấy sách phù hợp';
            document.querySelector('.book-grid').appendChild(message);
        }
    } else if (noResultsMsg) {
        noResultsMsg.remove();
    }
}

// Thêm sự kiện cho nút tìm kiếm
const searchButton = document.getElementById('search-button');
if (searchButton) {
    searchButton.addEventListener('click', searchBooks);
}

// Thêm sự kiện tìm kiếm khi nhập
const searchInput = document.getElementById('search-input');
if (searchInput) {
    searchInput.addEventListener('keyup', function(event) {
        if (event.key === 'Enter') {
            searchBooks();
        }
    });
}

// Xử lý thêm vào giỏ hàng
document.querySelectorAll('.add-to-cart').forEach(button => {
    button.addEventListener('click', function() {
        const card = this.closest('.book-card');
        const bookInfo = {
            title: card.querySelector('h3').textContent,
            author: card.querySelector('.author').textContent,
            price: card.querySelector('.price').textContent,
            image: card.querySelector('img').src,
            quantity: 1
        };
        addToCart(bookInfo);
    });
});

function addToCart(bookInfo) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    
    // Kiểm tra xem sách đã có trong giỏ hàng chưa
    const existingBookIndex = cart.findIndex(item => item.title === bookInfo.title);
    
    if (existingBookIndex !== -1) {
        cart[existingBookIndex].quantity += 1;
    } else {
        cart.push(bookInfo);
    }
    
    localStorage.setItem('cart', JSON.stringify(cart));
    
    // Hiển thị modal thông báo
    const addToCartModal = document.getElementById('add-to-cart-modal');
    addToCartModal.style.display = "block";
    
    // Xử lý nút tiếp tục mua sắm
    document.getElementById('continue-shopping').onclick = function() {
        addToCartModal.style.display = "none";
    };
    
    // Đóng modal khi click bên ngoài
    window.onclick = function(event) {
        if (event.target == addToCartModal) {
            addToCartModal.style.display = "none";
        }
    };
}

// Hiển thị giỏ hàng
function displayCart() {
    const cartContainer = document.querySelector('.cart-items');
    if (!cartContainer) return;

    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    cartContainer.innerHTML = '';

    cart.forEach((item, index) => {
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <img src="${item.image}" alt="${item.title}">
            <div class="item-details">
                <h3>${item.title}</h3>
                <p class="author">${item.author}</p>
                <p class="price">${item.price}</p>
            </div>
            <div class="quantity">
                <button class="decrease" onclick="updateQuantity(${index}, -1)">-</button>
                <input type="number" value="${item.quantity}" min="1" onchange="updateQuantityInput(${index}, this.value)">
                <button class="increase" onclick="updateQuantity(${index}, 1)">+</button>
            </div>
            <button class="remove-item" onclick="removeItem(${index})"><i class="fas fa-trash"></i></button>
        `;
        cartContainer.appendChild(cartItem);
    });
    updateTotal();
}

function updateQuantity(index, change) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    if (cart[index].quantity + change >= 1) {
        cart[index].quantity += change;
        localStorage.setItem('cart', JSON.stringify(cart));
        displayCart();
    }
}

function updateQuantityInput(index, value) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart[index].quantity = parseInt(value) || 1;
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCart();
}

function removeItem(index) {
    let cart = JSON.parse(localStorage.getItem('cart')) || [];
    cart.splice(index, 1);
    localStorage.setItem('cart', JSON.stringify(cart));
    displayCart();
}

function updateTotal() {
    const cart = JSON.parse(localStorage.getItem('cart')) || [];
    const total = cart.reduce((sum, item) => {
        const price = parseInt(item.price.replace(/\D/g,''));
        return sum + (price * item.quantity);
    }, 0);
    
    const totalElement = document.querySelector('.total');
    if (totalElement) {
        totalElement.textContent = total.toLocaleString() + 'đ';
    }
}

// Khởi tạo giỏ hàng khi trang được tải
if (document.querySelector('.cart-page')) {
    displayCart();
}

// Xử lý modal thanh toán
const modal = document.getElementById('checkout-modal');
const checkoutButton = document.querySelector('.checkout');
const closeBtn = document.querySelector('.close');
const checkoutForm = document.getElementById('checkout-form');
const paymentSelect = document.querySelector('select[name="payment"]');
const bankInfo = document.getElementById('bank-info');

if (checkoutButton) {
    checkoutButton.addEventListener('click', function() {
        modal.style.display = "block";
    });
}

if (closeBtn) {
    closeBtn.addEventListener('click', function() {
        modal.style.display = "none";
    });
}

// Đóng modal khi click bên ngoài
window.addEventListener('click', function(event) {
    if (event.target == modal) {
        modal.style.display = "none";
    }
});

// Hiển thị thông tin chuyển khoản khi chọn phương thức thanh toán
if (paymentSelect) {
    paymentSelect.addEventListener('change', function() {
        if (this.value === 'transfer') {
            bankInfo.style.display = 'block';
        } else {
            bankInfo.style.display = 'none';
        }
    });
}

// Tạo mã đơn hàng ngẫu nhiên
function generateOrderId() {
    return 'ORD' + Date.now().toString(36).toUpperCase();
}

// Lưu thông tin đơn hàng khi checkout
if (checkoutForm) {
    checkoutForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const formData = new FormData(this);
        const orderId = generateOrderId();
        const orderInfo = {
            id: orderId,
            date: new Date().toLocaleDateString(),
            status: 'pending',
            customer: {
                name: formData.get('fullname'),
                phone: formData.get('phone'),
                email: formData.get('email'),
                address: formData.get('address')
            },
            paymentMethod: formData.get('payment'),
            items: JSON.parse(localStorage.getItem('cart')),
            total: document.querySelector('.total').textContent
        };
        
        // Lưu đơn hàng vào localStorage
        let orders = JSON.parse(localStorage.getItem('orders')) || [];
        orders.push(orderInfo);
        localStorage.setItem('orders', JSON.stringify(orders));
        
        // Hiển thị mã đơn hàng trong modal thành công
        const successModal = document.getElementById('success-modal');
        successModal.querySelector('.modal-content').innerHTML = `
            <h2>Đặt hàng thành công! <i class="fas fa-check-circle"></i></h2>
            <p>Cảm ơn bạn đã mua hàng.</p>
            <p>Mã đơn hàng của bạn là: <strong>${orderId}</strong></p>
            <p>Bạn có thể dùng mã này để theo dõi đơn hàng.</p>
            <button id="ok-button">OK</button>
        `;
        successModal.style.display = "block";
        
        // Xử lý nút OK
        document.getElementById('ok-button').onclick = function() {
            successModal.style.display = "none";
            localStorage.removeItem('cart');
            window.location.href = 'index.html';
        };
    });
}

// Xử lý theo dõi đơn hàng
const trackOrderBtn = document.getElementById('track-order');
if (trackOrderBtn) {
    trackOrderBtn.addEventListener('click', function() {
        const orderId = document.getElementById('order-id').value.trim();
        const orders = JSON.parse(localStorage.getItem('orders')) || [];
        const order = orders.find(o => o.id === orderId);
        
        const orderDetails = document.getElementById('order-details');
        if (order) {
            orderDetails.innerHTML = `
                <div class="order-status">
                    <h3>Thông tin đơn hàng #${order.id}</h3>
                    <p>Ngày đặt: ${order.date}</p>
                    <p>Trạng thái: ${getStatusText(order.status)}</p>
                    <p>Người nhận: ${order.customer.name}</p>
                    <p>Địa chỉ: ${order.customer.address}</p>
                    <p>Tổng tiền: ${order.total}</p>
                    <div class="status-steps">
                        ${renderStatusSteps(order.status)}
                    </div>
                    <div class="order-items">
                        <h4>Các sản phẩm đã đặt:</h4>
                        ${renderOrderItems(order.items)}
                    </div>
                </div>
            `;
        } else {
            orderDetails.innerHTML = '<p class="no-results">Không tìm thấy đơn hàng với mã này</p>';
        }
    });
}

function getStatusText(status) {
    const statusMap = {
        'pending': 'Chờ xác nhận',
        'confirmed': 'Đã xác nhận',
        'shipping': 'Đang giao hàng',
        'delivered': 'Đã giao hàng'
    };
    return statusMap[status] || status;
}

function renderStatusSteps(currentStatus) {
    const steps = [
        {status: 'pending', icon: 'fa-clock', text: 'Chờ xác nhận'},
        {status: 'confirmed', icon: 'fa-check', text: 'Đã xác nhận'},
        {status: 'shipping', icon: 'fa-truck', text: 'Đang giao hàng'},
        {status: 'delivered', icon: 'fa-box', text: 'Đã giao hàng'}
    ];
    
    return steps.map(step => `
        <div class="status-step ${step.status === currentStatus ? 'active' : ''}">
            <div class="step-icon">
                <i class="fas ${step.icon}"></i>
            </div>
            <div class="step-text">${step.text}</div>
        </div>
    `).join('');
}

function renderOrderItems(items) {
    return items.map(item => `
        <div class="order-item">
            <img src="${item.image}" alt="${item.title}" style="width: 50px;">
            <span>${item.title} x ${item.quantity}</span>
            <span>${item.price}</span>
        </div>
    `).join('');
}

// Add to script.js
document.querySelector('select[name="payment"]').addEventListener('change', function() {
    const bankInfo = document.getElementById('bank-info');
    if (this.value === 'transfer') {
        bankInfo.style.display = 'block';
        // Make fields required when showing
        document.getElementById('bank_name').required = true;
        document.getElementById('bank_account').required = true;
        document.getElementById('account_holder').required = true;
    } else {
        bankInfo.style.display = 'none';
        // Remove required when hiding
        document.getElementById('bank_name').required = false;
        document.getElementById('bank_account').required = false;
        document.getElementById('account_holder').required = false;
    }
});
