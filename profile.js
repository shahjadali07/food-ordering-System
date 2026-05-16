
// Profile Redesign Logic

document.addEventListener('DOMContentLoaded', () => {
    checkLogin();
    loadProfileData();
    renderUserOrders();
    renderCartPreview();
});

function checkLogin() {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        window.location.href = 'login.html';
        return;
    }
    document.getElementById('displayName').textContent = user;
}

// Tab Switching Logic
function switchTab(tabId) {
    // Hide all tabs
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });

    // Deactivate all sidebar items
    document.querySelectorAll('.sidebar-nav li').forEach(item => {
        item.classList.remove('active');
    });

    // Show selected tab
    document.getElementById(tabId).classList.add('active');

    // Activate sidebar item
    const navItems = document.querySelectorAll('.sidebar-nav li');
    if (tabId === 'orders') navItems[0].classList.add('active');
    if (tabId === 'cart') navItems[1].classList.add('active');
    if (tabId === 'address') navItems[2].classList.add('active');
    if (tabId === 'update') navItems[3].classList.add('active');
    if (tabId === 'support') navItems[4].classList.add('active');
}

function loadProfileData() {
    const user = localStorage.getItem('currentUser');
    if (!user) return;

    const savedProfile = localStorage.getItem('userProfile_' + user);
    if (savedProfile) {
        const profile = JSON.parse(savedProfile);
        // Address Tab
        document.getElementById('profileAddress').value = profile.address || '';
        document.getElementById('profileLandmark').value = profile.landmark || '';

        // Update Tab
        document.getElementById('profileEmail').value = profile.email || '';
        document.getElementById('profilePhone').value = profile.phone || '';
    }
}

function saveAddress() {
    updateProfileData({
        address: document.getElementById('profileAddress').value,
        landmark: document.getElementById('profileLandmark').value
    });
}

function updateDetails() {
    updateProfileData({
        email: document.getElementById('profileEmail').value,
        phone: document.getElementById('profilePhone').value
    });
}

function updateProfileData(newData) {
    const user = localStorage.getItem('currentUser');
    if (!user) return;

    let currentData = JSON.parse(localStorage.getItem('userProfile_' + user)) || {};
    const updatedData = { ...currentData, ...newData, username: user };

    localStorage.setItem('userProfile_' + user, JSON.stringify(updatedData));
    alert('Details updated successfully!');
}

function changeUserPassword() {
    const currentPass = document.getElementById('currentPassword').value;
    const newPass = document.getElementById('newPassword').value;
    const confirmPass = document.getElementById('confirmPassword').value;

    if (!currentPass || !newPass || !confirmPass) {
        alert('Please fill in all fields');
        return;
    }

    if (newPass !== confirmPass) {
        alert('New passwords do not match!');
        return;
    }

    const username = localStorage.getItem('currentUser');
    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    const userIndex = users.findIndex(u => u.username === username);

    if (userIndex === -1) {
        alert('User not found!');
        return;
    }

    if (users[userIndex].password !== currentPass) {
        alert('Incorrect current password!');
        return;
    }

    // Update password
    users[userIndex].password = newPass;
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    alert('Password updated successfully!');

    // Clear form
    document.getElementById('currentPassword').value = '';
    document.getElementById('newPassword').value = '';
    document.getElementById('confirmPassword').value = '';
}

function renderUserOrders() {
    const container = document.getElementById('orders-list-container');
    const user = localStorage.getItem('currentUser');

    // Mock functionality - in real app, filter orders by user ID or name
    const allOrders = JSON.parse(localStorage.getItem('orders')) || [];
    // Assuming we filter by customer name matching username for this demo
    // In a real app we'd use User IDs. 
    // Since mock data uses names like "Michelle", let's show all for demo if name matches, else show empty
    // For better demo experience, I will show orders that match the name or if I just created one

    const userOrders = allOrders.filter(o => o.customer.toLowerCase().includes(user.toLowerCase()) || o.customer === user);

    if (userOrders.length === 0) {
        container.innerHTML = `
            <div style="text-align:center; padding: 40px;">
                <i class="ri-shopping-bag-line" style="font-size: 3rem; color: #333;"></i>
                <h3 style="margin-top: 10px; color: #fff;">No Orders Yet</h3>
                <p style="color: #888;">Go ahead and order some delicious food!</p>
                <button class="btn-action" style="margin-top: 20px;" onclick="window.location.href='menu.html'">Browse Menu</button>
            </div>
        `;
        return;
    }

    container.innerHTML = '';
    userOrders.reverse().forEach(order => {
        const statusColor = getStatusColor(order.status);
        const html = `
            <div class="order-card">
                <div class="order-header">
                    <span class="order-id">${order.id}</span>
                </div>
                <div class="order-items">${order.items}</div>
                <div class="order-footer">
                    <span class="order-status" style="background: ${statusColor.bg}; color: ${statusColor.text};">
                        ${order.status || 'Pending'}
                    </span>
                    <span class="order-total">₹${order.total}</span>
                </div>
            </div>
        `;
        container.innerHTML += html;
    });
}

function getStatusColor(status) {
    status = (status || 'pending').toLowerCase();
    if (status === 'delivered') return { bg: '#cff4fc', text: '#055160' };
    if (status === 'completed') return { bg: '#d1e7dd', text: '#0f5132' };
    return { bg: '#fff3cd', text: '#856404' };
}

function renderCartPreview() {
    // We can reuse getCart from cart.js if loaded, or read directly
    let cart = [];
    try {
        cart = JSON.parse(localStorage.getItem('dosaCart')) || [];
    } catch (e) { cart = []; }

    const container = document.getElementById('cart-preview');

    if (cart.length === 0) {
        container.innerHTML = '<p style="color: #888;">Your cart is empty.</p>';
        return;
    }

    let total = 0;
    let html = '';
    cart.forEach(item => {
        total += item.price * item.quantity;
        html += `
            <div class="cart-mini-item">
                <span>${item.name} <small style="color: #888;">x${item.quantity}</small></span>
                <span>₹${item.price * item.quantity}</span>
            </div>
        `;
    });

    html += `<div class="cart-mini-total">Total: ₹${total}</div>`;
    container.innerHTML = html;
}
