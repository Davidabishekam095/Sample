// Default menu items with open source images from Unsplash, Pexels, and Wikimedia Commons
const defaultMenuItems = [
    { id: 1, name: "Chicken Biriyani", price: 180, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 2, name: "Mutton Biryani", price: 220, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 3, name: "Veg Biriyani", price: 120, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 4, name: "Meals", price: 100, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 5, name: "Chicken Gravy", price: 150, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 6, name: "Mutton Gravy", price: 180, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 7, name: "Chicken Fried Rice", price: 140, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 8, name: "Parotta", price: 30, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" },
    { id: 9, name: "Chappathi", price: 25, image: "https://images.unsplash.com/photo-1631452180519-c014fe762bc9?w=400&h=300&fit=crop&q=80" }
];

// Initialize application
let menu = [];
let cart = [];
let editingItemId = null;

// Load data from localStorage on page load
document.addEventListener('DOMContentLoaded', function() {
    loadMenu();
    loadCart();
    renderMenu();
    updateCart();
});

// ==================== MENU MANAGEMENT (CRUD) ====================

function loadMenu() {
    const savedMenu = localStorage.getItem('restaurantMenu');
    if (savedMenu) {
        menu = JSON.parse(savedMenu);
    } else {
        menu = [...defaultMenuItems];
        saveMenu();
    }
}

function saveMenu() {
    localStorage.setItem('restaurantMenu', JSON.stringify(menu));
}

function renderMenu() {
    const menuGrid = document.getElementById('menu-grid');
    menuGrid.innerHTML = '';
    
    menu.forEach(item => {
        const menuItem = document.createElement('div');
        menuItem.className = 'menu-item';
        menuItem.onclick = () => addToCart(item.id);
        
        menuItem.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="menu-item-image" onerror="this.src='https://via.placeholder.com/200x150?text=${encodeURIComponent(item.name)}'">
            <div class="menu-item-name">${item.name}</div>
            <div class="menu-item-price">₹${item.price}</div>
        `;
        
        menuGrid.appendChild(menuItem);
    });
}

function openManageMenu() {
    document.getElementById('manage-menu-modal').style.display = 'block';
    renderManageMenu();
}

function closeManageMenu() {
    document.getElementById('manage-menu-modal').style.display = 'none';
}

function renderManageMenu() {
    const menuList = document.getElementById('menu-list');
    menuList.innerHTML = '';
    
    menu.forEach(item => {
        const menuItemDiv = document.createElement('div');
        menuItemDiv.className = 'manage-menu-item';
        
        menuItemDiv.innerHTML = `
            <div class="manage-menu-item-info">
                <div class="manage-menu-item-name">${item.name}</div>
                <div class="manage-menu-item-price">₹${item.price}</div>
            </div>
            <div class="manage-menu-item-actions">
                <button class="btn btn-secondary btn-small" onclick="editMenuItem(${item.id})">Edit</button>
                <button class="btn btn-danger btn-small" onclick="deleteMenuItem(${item.id})">Delete</button>
            </div>
        `;
        
        menuList.appendChild(menuItemDiv);
    });
}

function openAddMenuItem() {
    editingItemId = null;
    document.getElementById('menu-item-modal-title').textContent = 'Add Menu Item';
    document.getElementById('menu-item-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('menu-item-modal').style.display = 'block';
}

function editMenuItem(id) {
    const item = menu.find(m => m.id === id);
    if (!item) return;
    
    editingItemId = id;
    document.getElementById('menu-item-modal-title').textContent = 'Edit Menu Item';
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-image').value = item.image || '';
    document.getElementById('menu-item-modal').style.display = 'block';
}

function closeMenuItemModal() {
    document.getElementById('menu-item-modal').style.display = 'none';
    editingItemId = null;
}

function saveMenuItem(event) {
    event.preventDefault();
    
    const name = document.getElementById('item-name').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const image = document.getElementById('item-image').value || `https://via.placeholder.com/200x150?text=${encodeURIComponent(name)}`;
    const id = document.getElementById('item-id').value;
    
    if (editingItemId) {
        // Update existing item
        const index = menu.findIndex(m => m.id === editingItemId);
        if (index !== -1) {
            menu[index] = { ...menu[index], name, price, image };
            saveMenu();
            renderMenu();
            renderManageMenu();
        }
    } else {
        // Add new item
        const newId = menu.length > 0 ? Math.max(...menu.map(m => m.id)) + 1 : 1;
        menu.push({ id: newId, name, price, image });
        saveMenu();
        renderMenu();
        renderManageMenu();
    }
    
    closeMenuItemModal();
}

function deleteMenuItem(id) {
    if (confirm('Are you sure you want to delete this menu item?')) {
        menu = menu.filter(m => m.id !== id);
        saveMenu();
        renderMenu();
        renderManageMenu();
        
        // Remove from cart if present
        cart = cart.filter(c => c.itemId !== id);
        saveCart();
        updateCart();
    }
}

// ==================== CART FUNCTIONALITY ====================

function loadCart() {
    const savedCart = localStorage.getItem('restaurantCart');
    if (savedCart) {
        cart = JSON.parse(savedCart);
    }
}

function saveCart() {
    localStorage.setItem('restaurantCart', JSON.stringify(cart));
}

function addToCart(itemId) {
    const menuItem = menu.find(m => m.id === itemId);
    if (!menuItem) return;
    
    const existingItem = cart.find(c => c.itemId === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            itemId: menuItem.id,
            name: menuItem.name,
            price: menuItem.price,
            quantity: 1
        });
    }
    
    saveCart();
    updateCart();
}

function updateCart() {
    const cartItems = document.getElementById('cart-items');
    const cartTotal = document.getElementById('cart-total');
    
    if (cart.length === 0) {
        cartItems.innerHTML = '<p class="empty-cart">Your cart is empty</p>';
        cartTotal.textContent = '0';
        return;
    }
    
    cartItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        
        cartItem.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price} × ${item.quantity} = ₹${itemTotal}</div>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="decreaseQuantity(${item.itemId})">-</button>
                <span class="quantity-display">${item.quantity}</span>
                <button class="quantity-btn" onclick="increaseQuantity(${item.itemId})">+</button>
                <button class="remove-item" onclick="removeFromCart(${item.itemId})">Remove</button>
            </div>
        `;
        
        cartItems.appendChild(cartItem);
    });
    
    cartTotal.textContent = total.toFixed(2);
}

function increaseQuantity(itemId) {
    const item = cart.find(c => c.itemId === itemId);
    if (item) {
        item.quantity += 1;
        saveCart();
        updateCart();
    }
}

function decreaseQuantity(itemId) {
    const item = cart.find(c => c.itemId === itemId);
    if (item) {
        item.quantity -= 1;
        if (item.quantity <= 0) {
            removeFromCart(itemId);
        } else {
            saveCart();
            updateCart();
        }
    }
}

function removeFromCart(itemId) {
    cart = cart.filter(c => c.itemId !== itemId);
    saveCart();
    updateCart();
}

function clearCart() {
    if (cart.length === 0) return;
    
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        updateCart();
    }
}

// ==================== BILLING FEATURES ====================

function printBill() {
    if (cart.length === 0) {
        alert('Cart is empty. Add items to generate a bill.');
        return;
    }
    
    const printBillDiv = document.getElementById('print-bill');
    const billItems = document.getElementById('bill-items');
    const billTotalAmount = document.getElementById('bill-total-amount');
    const billDate = document.getElementById('bill-date');
    
    // Set date
    const now = new Date();
    billDate.textContent = `Date: ${now.toLocaleDateString()} ${now.toLocaleTimeString()}`;
    
    // Generate bill items
    billItems.innerHTML = '';
    let total = 0;
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        const billItem = document.createElement('div');
        billItem.className = 'bill-item';
        billItem.innerHTML = `
            <div>
                <strong>${item.name}</strong> × ${item.quantity}
            </div>
            <div>₹${itemTotal.toFixed(2)}</div>
        `;
        billItems.appendChild(billItem);
    });
    
    billTotalAmount.textContent = total.toFixed(2);
    
    // Show print dialog
    printBillDiv.style.display = 'block';
    window.print();
    printBillDiv.style.display = 'none';
}

function generateInvoice() {
    if (cart.length === 0) {
        alert('Cart is empty. Add items to generate an invoice.');
        return;
    }
    
    const now = new Date();
    const invoiceDate = now.toLocaleDateString();
    const invoiceTime = now.toLocaleTimeString();
    const invoiceNumber = 'INV-' + Date.now();
    
    let total = 0;
    let itemsHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        total += itemTotal;
        
        itemsHTML += `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${index + 1}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${item.name}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${item.quantity}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${item.price.toFixed(2)}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${itemTotal.toFixed(2)}</td>
            </tr>
        `;
    });
    
    const invoiceHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice - ${invoiceNumber}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            background: #f5f5f5;
            color: #333;
        }
        .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            background: white;
            padding: 40px;
            box-shadow: 0 0 20px rgba(0,0,0,0.1);
        }
        .invoice-header {
            text-align: center;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .invoice-header h1 {
            color: #667eea;
            font-size: 2.5rem;
            margin-bottom: 10px;
        }
        .invoice-header h2 {
            color: #666;
            font-size: 1.2rem;
            font-weight: normal;
        }
        .invoice-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            flex-wrap: wrap;
        }
        .info-section {
            flex: 1;
            min-width: 200px;
        }
        .info-section h3 {
            color: #667eea;
            margin-bottom: 10px;
            font-size: 1rem;
        }
        .info-section p {
            color: #666;
            line-height: 1.6;
        }
        .invoice-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .invoice-table thead {
            background: #667eea;
            color: white;
        }
        .invoice-table th {
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }
        .invoice-table th:first-child {
            text-align: center;
        }
        .invoice-table th:nth-child(3),
        .invoice-table th:nth-child(4),
        .invoice-table th:nth-child(5) {
            text-align: right;
        }
        .invoice-table tbody tr:hover {
            background: #f8f9fa;
        }
        .invoice-total {
            text-align: right;
            margin-top: 20px;
        }
        .total-row {
            display: flex;
            justify-content: flex-end;
            padding: 15px 0;
            border-top: 2px solid #667eea;
        }
        .total-label {
            font-size: 1.3rem;
            font-weight: 600;
            color: #333;
            margin-right: 20px;
            min-width: 150px;
        }
        .total-amount {
            font-size: 1.5rem;
            font-weight: 700;
            color: #4CAF50;
            min-width: 150px;
            text-align: right;
        }
        .invoice-footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            text-align: center;
            color: #666;
        }
        .invoice-footer p {
            margin: 5px 0;
        }
        @media print {
            body {
                background: white;
                padding: 0;
            }
            .invoice-container {
                box-shadow: none;
                padding: 20px;
            }
        }
    </style>
</head>
<body>
    <div class="invoice-container">
        <div class="invoice-header">
            <h1>RESTAURANT BILLING SYSTEM</h1>
            <h2>INVOICE</h2>
        </div>
        
        <div class="invoice-info">
            <div class="info-section">
                <h3>Invoice Details</h3>
                <p><strong>Invoice Number:</strong> ${invoiceNumber}</p>
                <p><strong>Date:</strong> ${invoiceDate}</p>
                <p><strong>Time:</strong> ${invoiceTime}</p>
            </div>
            <div class="info-section">
                <h3>Restaurant Information</h3>
                <p>Restaurant Billing System</p>
                <p>Thank you for your visit!</p>
            </div>
        </div>
        
        <table class="invoice-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Item Name</th>
                    <th>Quantity</th>
                    <th>Unit Price</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${itemsHTML}
            </tbody>
        </table>
        
        <div class="invoice-total">
            <div class="total-row">
                <div class="total-label">Grand Total:</div>
                <div class="total-amount">₹${total.toFixed(2)}</div>
            </div>
        </div>
        
        <div class="invoice-footer">
            <p><strong>Thank you for your business!</strong></p>
            <p>This is a computer-generated invoice.</p>
            <p>Generated on ${invoiceDate} at ${invoiceTime}</p>
        </div>
    </div>
</body>
</html>
    `;
    
    // Create a blob and download
    const blob = new Blob([invoiceHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Invoice_${invoiceNumber}_${invoiceDate.replace(/\//g, '-')}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Also open in new window for preview
    const newWindow = window.open();
    newWindow.document.write(invoiceHTML);
    newWindow.document.close();
}

function showPaymentQR() {
    if (cart.length === 0) {
        alert('Cart is empty. Add items before payment.');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const upiId = '9840538844@ybl';
    const payeeName = 'Restaurant Payment';
    const transactionNote = `Restaurant Bill - ₹${total.toFixed(2)}`;
    
    // Generate UPI payment string
    const upiPaymentString = `upi://pay?pa=${upiId}&pn=${encodeURIComponent(payeeName)}&am=${total.toFixed(2)}&cu=INR&tn=${encodeURIComponent(transactionNote)}`;
    
    document.getElementById('payment-modal').style.display = 'block';
    generateQRCode(upiPaymentString, total, upiId);
}

function generateQRCode(upiData, amount, upiId) {
    const qrCodeDiv = document.getElementById('qr-code');
    qrCodeDiv.innerHTML = '';
    
    // Create PhonePe styled QR code container
    const qrContainer = document.createElement('div');
    qrContainer.style.background = 'linear-gradient(135deg, #5F259F 0%, #3D1A78 100%)';
    qrContainer.style.padding = '25px';
    qrContainer.style.borderRadius = '15px';
    qrContainer.style.boxShadow = '0 8px 20px rgba(95, 37, 159, 0.3)';
    qrContainer.style.textAlign = 'center';
    
    // PhonePe logo/branding area
    const branding = document.createElement('div');
    branding.style.marginBottom = '15px';
    branding.innerHTML = `
        <div style="color: white; font-size: 1.3rem; font-weight: 700; margin-bottom: 5px;">PhonePe</div>
        <div style="color: rgba(255,255,255,0.9); font-size: 0.9rem;">Scan & Pay</div>
    `;
    qrContainer.appendChild(branding);
    
    // QR Code wrapper with white background
    const qrWrapper = document.createElement('div');
    qrWrapper.style.background = 'white';
    qrWrapper.style.padding = '20px';
    qrWrapper.style.borderRadius = '10px';
    qrWrapper.style.display = 'inline-block';
    qrWrapper.style.marginBottom = '15px';
    
    // Use QRCode.js library if available, otherwise fallback to API
    if (typeof QRCode !== 'undefined') {
        const canvas = document.createElement('canvas');
        QRCode.toCanvas(canvas, upiData, {
            width: 280,
            height: 280,
            margin: 3,
            color: {
                dark: '#000000',
                light: '#FFFFFF'
            },
            errorCorrectionLevel: 'M'
        }, function (error) {
            if (error) {
                console.error(error);
                // Fallback to API
                const img = document.createElement('img');
                img.src = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(upiData)}&ecc=M`;
                img.alt = 'PhonePe Payment QR Code';
                img.style.width = '280px';
                img.style.height = '280px';
                img.style.display = 'block';
                qrWrapper.appendChild(img);
            } else {
                canvas.style.display = 'block';
                canvas.style.margin = '0 auto';
                qrWrapper.appendChild(canvas);
            }
            qrContainer.appendChild(qrWrapper);
            
            // Payment details
            const paymentDetails = document.createElement('div');
            paymentDetails.style.color = 'white';
            paymentDetails.style.marginTop = '15px';
            paymentDetails.innerHTML = `
                <div style="font-size: 1.5rem; font-weight: 700; margin-bottom: 8px;">₹${amount.toFixed(2)}</div>
                <div style="font-size: 0.85rem; opacity: 0.9; margin-bottom: 5px;">Pay to: ${upiId}</div>
                <div style="font-size: 0.8rem; opacity: 0.8;">Scan with PhonePe app</div>
            `;
            qrContainer.appendChild(paymentDetails);
            
            qrCodeDiv.appendChild(qrContainer);
        });
    } else {
        // Fallback to QR code API
        const img = document.createElement('img');
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=280x280&data=${encodeURIComponent(upiData)}&ecc=M`;
        img.alt = 'PhonePe Payment QR Code';
        img.style.width = '280px';
        img.style.height = '280px';
        img.style.display = 'block';
        qrWrapper.appendChild(img);
        qrContainer.appendChild(qrWrapper);
        
        // Payment details
        const paymentDetails = document.createElement('div');
        paymentDetails.style.color = 'white';
        paymentDetails.style.marginTop = '15px';
        paymentDetails.innerHTML = `
            <div style="font-size: 1.5rem; font-weight: 700; margin-bottom: 8px;">₹${amount.toFixed(2)}</div>
            <div style="font-size: 0.85rem; opacity: 0.9; margin-bottom: 5px;">Pay to: ${upiId}</div>
            <div style="font-size: 0.8rem; opacity: 0.8;">Scan with PhonePe app</div>
        `;
        qrContainer.appendChild(paymentDetails);
        
        qrCodeDiv.appendChild(qrContainer);
    }
}

function closePaymentModal() {
    document.getElementById('payment-modal').style.display = 'none';
}

function processPayment() {
    if (cart.length === 0) {
        alert('Cart is empty.');
        return;
    }
    
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    
    // Save transaction
    const transaction = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: [...cart],
        total: total
    };
    
    let transactions = [];
    const savedTransactions = localStorage.getItem('restaurantTransactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    }
    
    transactions.push(transaction);
    localStorage.setItem('restaurantTransactions', JSON.stringify(transactions));
    
    // Clear cart
    cart = [];
    saveCart();
    updateCart();
    
    // Close modal
    closePaymentModal();
    
    alert('Payment processed successfully!');
}

// ==================== SALES REPORT ====================

let currentReportData = null;

function openSalesReport() {
    document.getElementById('sales-report-modal').style.display = 'block';
    
    // Set current month as default
    const now = new Date();
    const monthString = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    document.getElementById('report-month').value = monthString;
    
    generateSalesReport();
}

function closeSalesReport() {
    document.getElementById('sales-report-modal').style.display = 'none';
}

function showTodayReport() {
    const today = new Date();
    const todayString = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
    
    let transactions = [];
    const savedTransactions = localStorage.getItem('restaurantTransactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    }
    
    // Filter transactions for today
    const filteredTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);
        const transactionDateString = `${transactionDate.getFullYear()}-${String(transactionDate.getMonth() + 1).padStart(2, '0')}-${String(transactionDate.getDate()).padStart(2, '0')}`;
        return transactionDateString === todayString;
    });
    
    displaySalesReport(filteredTransactions, 'Today');
}

function generateSalesReport() {
    const monthInput = document.getElementById('report-month').value;
    if (!monthInput) return;
    
    const [year, month] = monthInput.split('-').map(Number);
    
    let transactions = [];
    const savedTransactions = localStorage.getItem('restaurantTransactions');
    if (savedTransactions) {
        transactions = JSON.parse(savedTransactions);
    }
    
    // Filter transactions for selected month
    const filteredTransactions = transactions.filter(transaction => {
        const transactionDate = new Date(transaction.date);
        return transactionDate.getFullYear() === year && 
               transactionDate.getMonth() + 1 === month;
    });
    
    const monthName = new Date(year, month - 1).toLocaleString('default', { month: 'long', year: 'numeric' });
    displaySalesReport(filteredTransactions, monthName);
}

function displaySalesReport(filteredTransactions, periodName) {
    // Store current report data for PDF export
    currentReportData = {
        transactions: filteredTransactions,
        period: periodName
    };
    
    // Calculate statistics
    const totalSales = filteredTransactions.reduce((sum, t) => sum + t.total, 0);
    const numberOfOrders = filteredTransactions.length;
    const averageOrderValue = numberOfOrders > 0 ? totalSales / numberOfOrders : 0;
    
    // Display report
    const reportContent = document.getElementById('sales-report-content');
    
    reportContent.innerHTML = `
        <div class="report-summary">
            <div class="report-stat">
                <div class="report-stat-label">Period</div>
                <div class="report-stat-value" style="font-size: 1rem;">${periodName}</div>
            </div>
            <div class="report-stat">
                <div class="report-stat-label">Total Sales</div>
                <div class="report-stat-value">₹${totalSales.toFixed(2)}</div>
            </div>
            <div class="report-stat">
                <div class="report-stat-label">Number of Orders</div>
                <div class="report-stat-value">${numberOfOrders}</div>
            </div>
            <div class="report-stat">
                <div class="report-stat-label">Average Order Value</div>
                <div class="report-stat-value">₹${averageOrderValue.toFixed(2)}</div>
            </div>
        </div>
        <div class="transactions-list">
            <h3>Transactions</h3>
            ${filteredTransactions.length === 0 ? 
                `<p>No transactions found for ${periodName}.</p>` :
                filteredTransactions.map(transaction => {
                    const date = new Date(transaction.date);
                    const itemsList = transaction.items.map(item => 
                        `${item.name} (${item.quantity}x)`
                    ).join(', ');
                    
                    return `
                        <div class="transaction-item">
                            <div class="transaction-header">
                                <span class="transaction-date">${date.toLocaleString()}</span>
                                <span class="transaction-total">₹${transaction.total.toFixed(2)}</span>
                            </div>
                            <div class="transaction-items">${itemsList}</div>
                        </div>
                    `;
                }).join('')
            }
        </div>
    `;
}

function exportSalesReportPDF() {
    if (!currentReportData || currentReportData.transactions.length === 0) {
        alert('No report data available to export.');
        return;
    }
    
    const { transactions, period } = currentReportData;
    const totalSales = transactions.reduce((sum, t) => sum + t.total, 0);
    const numberOfOrders = transactions.length;
    const averageOrderValue = numberOfOrders > 0 ? totalSales / numberOfOrders : 0;
    const now = new Date();
    const exportDate = now.toLocaleDateString();
    const exportTime = now.toLocaleTimeString();
    
    let transactionsHTML = '';
    transactions.forEach((transaction, index) => {
        const date = new Date(transaction.date);
        const itemsList = transaction.items.map(item => 
            `${item.name} (${item.quantity}x)`
        ).join(', ');
        
        transactionsHTML += `
            <tr>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: center;">${index + 1}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${date.toLocaleString()}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee;">${itemsList}</td>
                <td style="padding: 10px; border-bottom: 1px solid #eee; text-align: right;">₹${transaction.total.toFixed(2)}</td>
            </tr>
        `;
    });
    
    const pdfHTML = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Sales Report - ${period}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            padding: 40px;
            background: white;
            color: #333;
        }
        .report-container {
            max-width: 900px;
            margin: 0 auto;
        }
        .report-header {
            text-align: center;
            border-bottom: 3px solid #667eea;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }
        .report-header h1 {
            color: #667eea;
            font-size: 2.5rem;
            margin-bottom: 10px;
        }
        .report-header h2 {
            color: #666;
            font-size: 1.2rem;
            font-weight: normal;
        }
        .report-info {
            display: flex;
            justify-content: space-between;
            margin-bottom: 30px;
            flex-wrap: wrap;
        }
        .info-section {
            flex: 1;
            min-width: 200px;
        }
        .info-section h3 {
            color: #667eea;
            margin-bottom: 10px;
            font-size: 1rem;
        }
        .info-section p {
            color: #666;
            line-height: 1.6;
        }
        .summary-grid {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 20px;
            margin-bottom: 30px;
        }
        .summary-card {
            background: #f8f9fa;
            padding: 20px;
            border-radius: 8px;
            text-align: center;
        }
        .summary-label {
            font-size: 0.9rem;
            color: #666;
            margin-bottom: 10px;
        }
        .summary-value {
            font-size: 1.8rem;
            font-weight: 700;
            color: #4CAF50;
        }
        .report-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }
        .report-table thead {
            background: #667eea;
            color: white;
        }
        .report-table th {
            padding: 15px;
            text-align: left;
            font-weight: 600;
        }
        .report-table th:first-child {
            text-align: center;
        }
        .report-table th:last-child {
            text-align: right;
        }
        .report-table tbody tr:hover {
            background: #f8f9fa;
        }
        .report-footer {
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            text-align: center;
            color: #666;
        }
        @media print {
            body {
                padding: 0;
            }
        }
    </style>
</head>
<body>
    <div class="report-container">
        <div class="report-header">
            <h1>SALES REPORT</h1>
            <h2>Restaurant Billing System</h2>
        </div>
        
        <div class="report-info">
            <div class="info-section">
                <h3>Report Period</h3>
                <p><strong>${period}</strong></p>
                <p>Generated: ${exportDate} at ${exportTime}</p>
            </div>
            <div class="info-section">
                <h3>Summary</h3>
                <p>Total Transactions: ${numberOfOrders}</p>
                <p>Total Sales: ₹${totalSales.toFixed(2)}</p>
            </div>
        </div>
        
        <div class="summary-grid">
            <div class="summary-card">
                <div class="summary-label">Total Sales</div>
                <div class="summary-value">₹${totalSales.toFixed(2)}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Number of Orders</div>
                <div class="summary-value">${numberOfOrders}</div>
            </div>
            <div class="summary-card">
                <div class="summary-label">Average Order Value</div>
                <div class="summary-value">₹${averageOrderValue.toFixed(2)}</div>
            </div>
        </div>
        
        <table class="report-table">
            <thead>
                <tr>
                    <th>#</th>
                    <th>Date & Time</th>
                    <th>Items</th>
                    <th>Total</th>
                </tr>
            </thead>
            <tbody>
                ${transactionsHTML}
            </tbody>
        </table>
        
        <div class="report-footer">
            <p><strong>This is a computer-generated sales report.</strong></p>
            <p>Generated on ${exportDate} at ${exportTime}</p>
        </div>
    </div>
</body>
</html>
    `;
    
    // Create a blob and download
    const blob = new Blob([pdfHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    const fileName = `SalesReport_${period.replace(/\s+/g, '_')}_${exportDate.replace(/\//g, '-')}.html`;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    
    // Open in new window for preview/print
    const newWindow = window.open();
    newWindow.document.write(pdfHTML);
    newWindow.document.close();
    
    // Trigger print dialog after a short delay
    setTimeout(() => {
        newWindow.print();
    }, 500);
}

// Close modals when clicking outside
window.onclick = function(event) {
    const modals = ['manage-menu-modal', 'menu-item-modal', 'payment-modal', 'sales-report-modal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

