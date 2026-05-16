// Cart Logic
const cartKey = 'dosaCart';

function getCart() {
    const cart = localStorage.getItem(cartKey);
    return cart ? JSON.parse(cart) : [];
}

function saveCart(cart) {
    localStorage.setItem(cartKey, JSON.stringify(cart));
}

function addToCart(item) {
    const user = localStorage.getItem('currentUser');
    if (!user) {
        if (confirm('Please login to add items to your cart. Go to login page?')) {
            window.location.href = 'login.html';
        }
        return;
    }

    const cart = getCart();
    const existingItem = cart.find(i => i.name === item.name);

    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({ ...item, quantity: 1 });
    }

    saveCart(cart);
    if (confirm(`${item.name} added to cart! Go to Cart now?`)) {
        window.location.href = 'cart.html';
    }
    updateCartCount();
}

function removeFromCart(itemName) {
    let cart = getCart();
    cart = cart.filter(item => item.name !== itemName);
    saveCart(cart);
    renderCart();
    updateCartCount();
}

function updateCartCount() {
    const cart = getCart();
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    // Optional: Update a badge on the cart icon if we add one
    console.log('Cart count:', count);
}

function renderCartItems() {
    const cartContainer = document.getElementById('cart-items');
    const totalContainer = document.getElementById('cart-total');
    if (!cartContainer) return;

    const cart = getCart();
    cartContainer.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartContainer.innerHTML = '<tr><td colspan="4" style="text-align:center;">Your cart is empty.</td></tr>';
        totalContainer.innerText = '0';
        return;
    }

    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;

        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${item.name}</td>
            <td>₹${item.price}</td>
            <td>${item.quantity}</td>
            <td>₹${itemTotal}</td>
            <td><button class="remove-btn" onclick="removeFromCart('${item.name}')">Remove</button></td>
        `;
        cartContainer.appendChild(row);
    });

    totalContainer.innerText = total;
}

// Expose functions globally
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.renderCart = renderCartItems;

document.addEventListener('DOMContentLoaded', () => {
    updateCartCount();
    renderCartItems();
});

function checkout() {
    const cart = getCart();
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    const customerName = prompt('Please enter your name for the order:');
    if (!customerName) return;

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    const newOrder = {
        id: '#ORD' + Date.now().toString().slice(-6),
        customer: customerName,
        items: cart.map(i => `${i.name} x${i.quantity}`).join(', '),
        total: total,
        status: 'Pending',
        date: new Date().toISOString()
    };

    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));

    // Clear Cart
    localStorage.removeItem(cartKey);
    renderCart();
    updateCartCount();

    alert(`Thank you ${customerName}! Your order has been placed.`);
    window.location.href = 'index.html';
}

window.checkout = checkout;
