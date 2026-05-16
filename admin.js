// Auth State
// --- AUTHENTICATION LOGIC ---

let currentMode = 'user'; // 'user' or 'admin'
let generatedOtp = null;

// Ensure admin exists in storage if not present
if (!localStorage.getItem('adminCreds')) {
    localStorage.setItem('adminCreds', JSON.stringify({ username: 'admin', password: 'admin123' }));
}

function switchLogin(mode) {
    currentMode = mode;
    document.querySelectorAll('.login-tab').forEach(btn => btn.classList.remove('active'));

    if (mode === 'admin') {
        document.getElementById('tabAdmin').classList.add('active');
        document.getElementById('signupPrompt').style.display = 'none'; // Hide signup for admin
    } else {
        document.getElementById('tabUser').classList.add('active');
        document.getElementById('signupPrompt').style.display = 'block';
    }
}

// UI Toggles
function showLogin() {
    document.getElementById('loginSection').classList.remove('hidden');
    document.getElementById('signupSection').classList.add('hidden');
    document.getElementById('forgotSection').classList.add('hidden');
    // Reset steps
    document.getElementById('forgotStep1').classList.remove('hidden');
    document.getElementById('forgotStep2').classList.add('hidden');
}

function showSignup() {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('signupSection').classList.remove('hidden');
}

function showForgotPassword() {
    document.getElementById('loginSection').classList.add('hidden');
    document.getElementById('forgotSection').classList.remove('hidden');
}

// REGISTER USER
function handleRegister() {
    const user = document.getElementById('regUsername').value.trim();
    const phone = document.getElementById('regPhone').value.trim();
    const pass = document.getElementById('regPassword').value;

    if (!user || !phone || !pass) {
        alert('Please fill all fields');
        return;
    }

    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];

    // Check if user exists
    if (users.find(u => u.username === user)) {
        alert('Username already exists!');
        return;
    }

    users.push({ username: user, phone: phone, password: pass });
    localStorage.setItem('registeredUsers', JSON.stringify(users));

    // Also Initialize Profile
    const profile = { username: user, phone: phone, email: '', address: '' };
    localStorage.setItem('userProfile_' + user, JSON.stringify(profile));

    alert('Registration Successful! Please Login.');
    showLogin();
}

// LOGIN LOGIC
function handleLogin() {
    const userIn = document.getElementById('username').value.trim();
    const passIn = document.getElementById('password').value;

    if (!userIn || !passIn) {
        alert('Please enter username and password');
        return;
    }

    if (currentMode === 'admin') {
        const adminCreds = JSON.parse(localStorage.getItem('adminCreds'));
        if (userIn === adminCreds.username && passIn === adminCreds.password) {
            localStorage.setItem('currentUser', 'admin'); // Simplified for this demo
            // alert('Welcome Admin!');
            window.location.href = 'admin.html';
        } else {
            alert('Invalid Admin Credentials!');
        }
    } else {
        // User Mode
        let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
        
        // Ensure default demo user exists regardless of users.length
        if (!users.find(u => u.username.toLowerCase() === 'rahul')) {
            users.push({ username: 'Rahul', password: '1234', phone: '9999999999' });
            localStorage.setItem('registeredUsers', JSON.stringify(users));
        }

        const validUser = users.find(u => u.username.toLowerCase() === userIn.toLowerCase() && u.password === passIn);

        if (validUser) {
            localStorage.setItem('currentUser', validUser.username);
            // alert('Login Successful!');
            window.location.href = 'index.html';
        } else {
            alert('Invalid Username or Password');
        }
    }
}

// FORGOT PASSWORD
function sendOtp() {
    const phone = document.getElementById('resetPhone').value.trim();
    if (!phone) {
        alert('Please enter phone number');
        return;
    }

    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    const validUser = users.find(u => u.phone === phone);

    if (!validUser) {
        alert('Phone number not registered!');
        return;
    }

    // Generate 4 digit OTP
    generatedOtp = Math.floor(1000 + Math.random() * 9000);

    // Simulate SMS
    alert(`Your OTP is: ${generatedOtp}`);

    // Show in UI for demo convenience
    document.getElementById('simulatedOtp').textContent = `OTP sent to ${phone}: ${generatedOtp}`;

    document.getElementById('forgotStep1').classList.add('hidden');
    document.getElementById('forgotStep2').classList.remove('hidden');
}

function resetPassword() {
    const otpIn = document.getElementById('otpInput').value;
    const newPass = document.getElementById('newPassword').value;

    if (otpIn != generatedOtp) {
        alert('Invalid OTP!');
        return;
    }

    if (!newPass) {
        alert('Enter new password');
        return;
    }

    // Update Password
    const phone = document.getElementById('resetPhone').value.trim();
    let users = JSON.parse(localStorage.getItem('registeredUsers')) || [];
    const userIndex = users.findIndex(u => u.phone === phone);

    if (userIndex !== -1) {
        users[userIndex].password = newPass;
        localStorage.setItem('registeredUsers', JSON.stringify(users));
        alert('Password Reset Successfully! Please Login.');
        showLogin();
    }
}
function logout() {
    if (confirm('Are you sure you want to logout?')) {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    }
}

// Admin Dashboard Logic
function switchTab(tabName) {
    const ordersSection = document.getElementById('orders-section');
    const addItemSection = document.getElementById('add-item-section');
    const settingsSection = document.getElementById('settings-section');
    const menuItems = document.querySelectorAll('.sidebar-menu li');

    menuItems.forEach(item => item.classList.remove('active'));

    ordersSection.style.display = 'none';
    addItemSection.style.display = 'none';
    settingsSection.style.display = 'none';

    if (tabName === 'orders' || tabName === 'dashboard') {
        ordersSection.style.display = 'block';
        menuItems[0].classList.add('active'); // Highlight Dashboard
        renderOrders();
    } else if (tabName === 'add-item') {
        addItemSection.style.display = 'block';
        menuItems[2].classList.add('active'); // Highlight Add Item
    } else if (tabName === 'settings') {
        settingsSection.style.display = 'block';
        menuItems[3].classList.add('active'); // Highlight Settings
    }
}

const mockOrders = [
    { id: '#ORD001', customer: 'Rahul Kumar', items: 'Masala Dosa x2', total: 338, status: 'Pending' },
    { id: '#ORD002', customer: 'Priya Singh', items: 'Plain Dosa x1, Coke x1', total: 140, status: 'Completed' },
    { id: '#ORD003', customer: 'Amit Sharma', items: 'Rava Dosa x3', total: 420, status: 'Delivered' }
];

function renderOrders() {
    const tbody = document.getElementById('orders-list');
    if (!tbody) return;

    const orders = JSON.parse(localStorage.getItem('orders')) || [];

    tbody.innerHTML = '';
    if (orders.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No orders found.</td></tr>';
        return;
    }

    // Sort by newest first
    orders.reverse().forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.time || 'N/A'}</td>
            <td>${order.customer}</td>
            <td>${order.phone || 'N/A'}</td>
            <td>${order.items}</td>
            <td>${order.address || 'N/A'}</td>
            <td>₹${order.total}</td>
            <td><span class="status ${order.status ? order.status.toLowerCase() : 'pending'}">${order.status || 'Pending'}</span></td>
            <td>
                ${order.status !== 'Delivered' ?
                `<button class="action-btn" onclick="updateStatus('${order.id}', 'Delivered')">Mark Delivered</button>` :
                'Completed'}
            </td>
        `;
        tbody.appendChild(row);
    });
}

function updateStatus(orderId, newStatus) {
    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    const order = orders.find(o => o.id === orderId);
    if (order) {
        order.status = newStatus;
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
    }
}

function addNewItem() {
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    const image = document.getElementById('itemImage').value; // Added image capture
    const desc = document.getElementById('itemDesc').value; // Added desc capture

    if (name && price) {
        const newItem = {
            name,
            price,
            image: image || './images/product-01.png', // Default image
            desc: desc || 'Delicious Dosas',
            id: Date.now() // Simple ID generation
        };

        let menuItems = JSON.parse(localStorage.getItem('menuItems')) || [];
        menuItems.push(newItem);
        localStorage.setItem('menuItems', JSON.stringify(menuItems));

        alert(`Item "${name}" added successfully!`);

        // Clear form
        document.getElementById('itemName').value = '';
        document.getElementById('itemPrice').value = '';
        document.getElementById('itemImage').value = '';
        document.getElementById('itemDesc').value = '';
    } else {
        alert('Please enter Item Name and Price');
    }
}

// Initial Admin Password from localStorage
let adminPassword = JSON.parse(localStorage.getItem('adminCreds'))?.password || 'admin123';

function changePassword() {
    const current = document.getElementById('currentPass').value;
    const newPass = document.getElementById('newPass').value;
    const confirmPass = document.getElementById('confirmPass').value;

    if (!current || !newPass || !confirmPass) {
        alert('Please fill in all fields');
        return;
    }

    if (current !== adminPassword) {
        alert('Incorrect Current Password!');
        return;
    }

    if (newPass !== confirmPass) {
        alert('New Passwords do not match!');
        return;
    }

    // Update global variable
    adminPassword = newPass;

    // Update localStorage adminCreds
    const adminCreds = JSON.parse(localStorage.getItem('adminCreds')) || { username: 'admin' };
    adminCreds.password = newPass;
    localStorage.setItem('adminCreds', JSON.stringify(adminCreds));

    alert('Password updated successfully!');

    // Clear form
    document.getElementById('currentPass').value = '';
    document.getElementById('newPass').value = '';
    document.getElementById('confirmPass').value = '';
}

// Initial Render if on Admin Page
document.addEventListener('DOMContentLoaded', () => {
    if (window.location.href.includes('admin.html')) {
        renderOrders();
    }
});
