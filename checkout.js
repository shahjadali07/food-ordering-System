
document.addEventListener('DOMContentLoaded', () => {
    loadCheckoutItems();
});

function loadCheckoutItems() {
    const cart = JSON.parse(localStorage.getItem('dosaCart')) || [];
    const container = document.getElementById('checkout-cart-items');

    if (!container) return;

    container.innerHTML = '';
    let itemTotal = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p class="empty-cart-msg">Your cart is empty</p>';
        updateBillDetails(0);
        return;
    }

    cart.forEach(item => {
        const itemPrice = item.price * item.quantity;
        itemTotal += itemPrice;

        const itemDiv = document.createElement('div');
        itemDiv.className = 'checkout-item';
        itemDiv.innerHTML = `
            <div class="item-info">
                <span><i class="ri-checkbox-blank-circle-fill" style="color: ${isVeg(item.name) ? 'green' : 'red'}; font-size: 0.8rem;"></i> ${item.name}</span>
            </div>
            <div class="item-qty-control">
                <button onclick="updateQty('${item.name}', -1)">-</button>
                <span>${item.quantity}</span>
                <button onclick="updateQty('${item.name}', 1)">+</button>
            </div>
            <div class="item-price">
                <span>₹${itemPrice}</span>
            </div>
        `;
        container.appendChild(itemDiv);
    });

    updateBillDetails(itemTotal);
}

function isVeg(name) {
    // Simple mock logic for veg/non-veg indicator
    const nonVegKeywords = ['Chicken', 'Egg', 'Fish', 'Mutton'];
    return !nonVegKeywords.some(keyword => name.includes(keyword));
}

function updateQty(name, change) {
    let cart = JSON.parse(localStorage.getItem('dosaCart')) || [];
    const itemIndex = cart.findIndex(item => item.name === name);

    if (itemIndex > -1) {
        cart[itemIndex].quantity += change;

        if (cart[itemIndex].quantity <= 0) {
            cart.splice(itemIndex, 1);
        }

        localStorage.setItem('dosaCart', JSON.stringify(cart));
        loadCheckoutItems();
    }
}

function updateBillDetails(itemTotal) {
    const deliveryFee = 63;
    const discount = 30;
    // Mock GST calculation (e.g., 5%)
    const gst = (itemTotal * 0.05);

    document.getElementById('bill-item-total').innerText = '₹' + itemTotal;
    document.getElementById('bill-delivery-fee').innerText = '₹' + deliveryFee;
    document.getElementById('bill-discount').innerText = '- ₹' + discount;
    document.getElementById('bill-gst').innerText = '₹' + gst.toFixed(2);

    const toPay = itemTotal + deliveryFee - discount + gst;
    document.getElementById('bill-to-pay').innerText = '₹' + toPay.toFixed(2);
}

let selectedAddressText = '';
let selectedPhone = ''; // To capture contact number
let currentEditingCardId = null;

function selectAddress(elementId, addressText) {
    // Prevent selection if clicking edit
    if (event && event.target.classList.contains('edit-addr-btn')) return;

    // Remove active class from all cards
    document.querySelectorAll('.address__card').forEach(card => {
        card.classList.remove('selected');
    });

    // Add selected class to chosen card
    const selectedCard = document.getElementById(elementId);
    if (selectedCard) {
        selectedCard.classList.add('selected');
    }

    selectedAddressText = addressText;

    // Attempt to find a phone number in the card if it exists (for existing addresses)
    // For now, if it's a default card, we might not have a specific phone
    // In a real app, this would come from the user's saved addresses
}

function toggleAddressForm() {
    const container = document.getElementById('detailed-address-form-container');
    const isHidden = container.style.display === 'none';

    container.style.display = isHidden ? 'block' : 'none';

    if (isHidden) {
        // Reset form for "Add New"
        document.getElementById('form-action-title').innerText = 'ADD NEW ADDRESS';
        currentEditingCardId = null;
        resetForm();
        container.scrollIntoView({ behavior: 'smooth' });
    }
}

function openEditForm(cardId, event) {
    event.stopPropagation(); // Prevent card selection trigger

    const card = document.getElementById(cardId);
    const container = document.getElementById('detailed-address-form-container');

    document.getElementById('form-action-title').innerText = 'EDIT ADDRESS';
    currentEditingCardId = cardId;

    // Mock population - in a real app, we'd pull from a structured object
    // For this demo, let's just populate the Address field with the <p> text
    const addrText = card.querySelector('.addr-text').innerText;
    document.getElementById('form-address').value = addrText;

    container.style.display = 'block';
    container.scrollIntoView({ behavior: 'smooth' });
}

function resetForm() {
    document.getElementById('form-name').value = '';
    document.getElementById('form-phone').value = '';
    document.getElementById('form-pincode').value = '';
    document.getElementById('form-locality').value = '';
    document.getElementById('form-address').value = '';
    document.getElementById('form-city').value = '';
    document.getElementById('form-landmark').value = '';
    document.getElementById('form-alt-phone').value = '';
}

function saveDetailedAddress() {
    const name = document.getElementById('form-name').value.trim();
    const phone = document.getElementById('form-phone').value.trim();
    const address = document.getElementById('form-address').value.trim();
    const type = document.querySelector('input[name="addr-type"]:checked').value;
    const locality = document.getElementById('form-locality').value.trim();
    const city = document.getElementById('form-city').value.trim();
    const state = document.getElementById('form-state').value;

    if (!name || !phone || !address) {
        alert('Please fill in Name, Phone, and Address fields.');
        return;
    }

    selectedPhone = phone;
    const fullAddress = `${address}, ${locality}, ${city}, ${state}`;
    selectedAddressText = fullAddress;

    const grid = document.getElementById('address-list-grid');

    if (currentEditingCardId) {
        // Update existing card: Replace content
        const card = document.getElementById(currentEditingCardId);

        // Match the card structure but with new details
        card.innerHTML = `
            <button class="edit-addr-btn" onclick="openEditForm('${currentEditingCardId}', event)">Edit</button>
            <div class="address__icon"><i class="ri-${type === 'Home' ? 'home-4' : 'briefcase'}-line"></i></div>
            <div class="address__details">
                <h3>${type} (${name})</h3>
                <p class="addr-text">${fullAddress}</p>
                <span class="delivery-time">UPDATED</span>
                <button class="deliver-btn">DELIVER HERE</button>
            </div>
        `;

        // Move to top
        grid.insertBefore(card, grid.firstChild);
        selectAddress(currentEditingCardId, fullAddress);
    } else {
        // Create new address card
        const newId = 'addr-' + Date.now();

        const newCard = document.createElement('div');
        newCard.className = 'address__card';
        newCard.id = newId;
        newCard.onclick = () => selectAddress(newId, fullAddress);
        newCard.innerHTML = `
            <button class="edit-addr-btn" onclick="openEditForm('${newId}', event)">Edit</button>
            <div class="address__icon"><i class="ri-${type === 'Home' ? 'home-4' : 'briefcase'}-line"></i></div>
            <div class="address__details">
                <h3>${type} (${name})</h3>
                <p class="addr-text">${fullAddress}</p>
                <span class="delivery-time">JUST ADDED</span>
                <button class="deliver-btn">DELIVER HERE</button>
            </div>
        `;

        grid.insertBefore(newCard, grid.firstChild);
        selectAddress(newId, fullAddress);
    }

    document.getElementById('detailed-address-form-container').style.display = 'none';
    alert('Address saved and updated!');
}

function reorderAddress(cardId) {
    const grid = document.getElementById('address-list-grid');
    const card = document.getElementById(cardId);
    grid.insertBefore(card, grid.firstChild);
    selectAddress(cardId, card.querySelector('.addr-text').innerText);
}

function placeOrder() {
    const cart = JSON.parse(localStorage.getItem('dosaCart')) || [];
    if (cart.length === 0) {
        alert('Your cart is empty!');
        return;
    }

    if (!selectedAddressText) {
        alert('Please select or add a delivery address');
        return;
    }

    const customerName = prompt('Please confirm your name for the order:', 'Guest');
    if (!customerName) return;

    const total = parseFloat(document.getElementById('bill-to-pay').innerText.replace('₹', ''));

    const now = new Date();
    const timeStr = now.getHours().toString().padStart(2, '0') + ':' + now.getMinutes().toString().padStart(2, '0');

    const newOrder = {
        id: '#ORD' + Date.now().toString().slice(-6),
        customer: customerName,
        phone: selectedPhone || 'N/A', // Using captured phone
        items: cart.map(i => `${i.name} x${i.quantity}`).join(', '),
        total: total,
        status: 'Pending',
        date: now.toISOString(),
        time: timeStr,
        address: selectedAddressText
    };

    let orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(newOrder);
    localStorage.setItem('orders', JSON.stringify(orders));

    localStorage.removeItem('dosaCart');

    alert(`Order placed successfully! Order ID: ${newOrder.id}`);
    window.location.href = 'index.html';
}
