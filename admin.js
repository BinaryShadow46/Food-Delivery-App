// Admin Panel JavaScript
document.addEventListener('DOMContentLoaded', () => {
    initializeAdmin();
    setupAdminEventListeners();
    loadAdminData();
});

let adminData = {
    orders: JSON.parse(localStorage.getItem('orders')) || [],
    menuItems: JSON.parse(localStorage.getItem('menuItems')) || menuItems,
    restaurants: JSON.parse(localStorage.getItem('restaurants')) || restaurants,
    customers: JSON.parse(localStorage.getItem('customers')) || []
};

function initializeAdmin() {
    // Check admin authentication
    const currentUser = JSON.parse(localStorage.getItem('currentUser'));
    if (!currentUser) {
        // Redirect to main app if not authenticated
        window.location.href = 'index.html';
    }
}

function setupAdminEventListeners() {
    // Tab switching
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.addEventListener('click', () => {
            const tabId = tab.dataset.tab;
            switchTab(tabId);
        });
    });

    // Refresh button
    document.getElementById('refresh-btn').addEventListener('click', loadAdminData);

    // Add menu item form
    document.getElementById('add-item-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addMenuItem();
    });

    // Add restaurant form
    document.getElementById('add-restaurant-form').addEventListener('submit', (e) => {
        e.preventDefault();
        addRestaurant();
    });

    // Logout button
    document.getElementById('admin-logout').addEventListener('click', () => {
        localStorage.removeItem('currentUser');
        window.location.href = 'index.html';
    });
}

function switchTab(tabId) {
    // Update active tab button
    document.querySelectorAll('.tab-btn').forEach(tab => {
        tab.classList.remove('active');
        if (tab.dataset.tab === tabId) {
            tab.classList.add('active');
        }
    });

    // Show active tab content
    document.querySelectorAll('.tab-content').forEach(content => {
        content.classList.remove('active');
        if (content.id === `${tabId}-tab`) {
            content.classList.add('active');
        }
    });

    // Load tab-specific data
    switch(tabId) {
        case 'orders':
            loadOrdersTable();
            break;
        case 'menu':
            loadMenuItemsTable();
            break;
        case 'restaurants':
            loadRestaurantsTable();
            break;
        case 'customers':
            loadCustomersTable();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

function loadAdminData() {
    // Load from localStorage
    adminData.orders = JSON.parse(localStorage.getItem('orders')) || [];
    adminData.menuItems = JSON.parse(localStorage.getItem('menuItems')) || menuItems;
    adminData.restaurants = JSON.parse(localStorage.getItem('restaurants')) || restaurants;

    // Update statistics
    updateStats();
    
    // Load current tab data
    const activeTab = document.querySelector('.tab-btn.active');
    if (activeTab) {
        switchTab(activeTab.dataset.tab);
    }
}

function updateStats() {
    // Total Orders
    document.getElementById('total-orders').textContent = adminData.orders.length;

    // Pending Orders
    const pendingOrders = adminData.orders.filter(order => order.status === 'pending');
    document.getElementById('pending-orders').textContent = pendingOrders.length;

    // Today's Revenue
    const today = new Date().toISOString().split('T')[0];
    const todayRevenue = adminData.orders
        .filter(order => order.timestamp && order.timestamp.includes(today))
        .reduce((sum, order) => sum + order.total, 0);
    document.getElementById('today-revenue').textContent = `$${todayRevenue.toFixed(2)}`;

    // Total Customers (unique)
    const uniqueCustomers = [...new Set(adminData.orders.map(order => order.customerName))];
    document.getElementById('total-customers').textContent = uniqueCustomers.length;
}

function loadOrdersTable() {
    const table = document.getElementById('orders-table');
    if (!table) return;

    if (adminData.orders.length === 0) {
        table.innerHTML = `
            <tr>
                <td colspan="7" class="empty-state">
                    <i class="fas fa-shopping-cart"></i>
                    <p>No orders yet</p>
                </td>
            </tr>
        `;
        return;
    }

    table.innerHTML = adminData.orders.map(order => `
        <tr>
            <td>${order.orderId || 'N/A'}</td>
            <td>${order.customerName}</td>
            <td>${order.items.length} items</td>
            <td>$${order.total.toFixed(2)}</td>
            <td>
                <span class="status-badge status-${order.status || 'pending'}">
                    ${order.status || 'pending'}
                </span>
            </td>
            <td>${new Date(order.timestamp).toLocaleDateString()}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn view" onclick="viewOrder('${order.orderId}')">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn edit" onclick="updateOrderStatus('${order.orderId}', 'preparing')">
                        Prepare
                    </button>
                    <button class="action-btn delete" onclick="deleteOrder('${order.orderId}')">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function loadMenuItemsTable() {
    const table = document.getElementById('menu-items-table');
    if (!table) return;

    table.innerHTML = adminData.menuItems.map(item => `
        <tr>
            <td>${item.name}</td>
            <td>${item.category}</td>
            <td>$${item.price.toFixed(2)}</td>
            <td>${item.restaurant}</td>
            <td>
                <div class="action-buttons">
                    <button class="action-btn edit" onclick="editMenuItem(${item.id})">
                        <i class="fas fa-edit"></i>
                    </button>
                    <button class="action-btn delete" onclick="deleteMenuItem(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

function loadRestaurantsTable() {
    // Similar to loadMenuItemsTable
    // Implementation for restaurants table
}

function loadCustomersTable() {
    // Implementation for customers table
    // You would extract customer data from orders
}

function loadAnalytics() {
    // Load Chart.js chart
    const ctx = document.getElementById('salesChart');
    if (!ctx) return;

    // Sample chart data
    const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const data = labels.map(() => Math.floor(Math.random() * 1000) + 500);

    new Chart(ctx, {
        type: 'line',
        data: {
            labels: labels,
            datasets: [{
                label: 'Daily Revenue ($)',
                data: data,
                borderColor: '#ff6b6b',
                backgroundColor: 'rgba(255, 107, 107, 0.1)',
                tension: 0.3
            }]
        },
        options: {
            responsive: true,
            plugins: {
                legend: {
                    position: 'top',
                }
            }
        }
    });
}

function addMenuItem() {
    const form = document.getElementById('add-item-form');
    const formData = new FormData(form);

    const newItem = {
        id: adminData.menuItems.length + 1,
        name: formData.get('item-name'),
        description: formData.get('item-description'),
        price: parseFloat(formData.get('item-price')),
        category: formData.get('item-category'),
        restaurant: formData.get('item-restaurant'),
        image: formData.get('item-image')
    };

    adminData.menuItems.push(newItem);
    localStorage.setItem('menuItems', JSON.stringify(adminData.menuItems));

    // Update main app's menu items
    updateMainAppMenuItems();

    // Reset form
    form.reset();
    
    // Reload table
    loadMenuItemsTable();
    
    showToast('Menu item added successfully!', 'success');
}

function addRestaurant() {
    const form = document.getElementById('add-restaurant-form');
    const formData = new FormData(form);

    const newRestaurant = {
        id: adminData.restaurants.length + 1,
        name: formData.get('restaurant-name'),
        cuisine: formData.get('restaurant-cuisine'),
        rating: parseFloat(formData.get('restaurant-rating')),
        deliveryTime: formData.get('restaurant-delivery'),
        image: formData.get('restaurant-image')
    };

    adminData.restaurants.push(newRestaurant);
    localStorage.setItem('restaurants', JSON.stringify(adminData.restaurants));

    // Update main app's restaurants
    updateMainAppRestaurants();

    form.reset();
    showToast('Restaurant added successfully!', 'success');
}

function updateMainAppMenuItems() {
    // This would update the main app's menu items
    // In a real app, you would use Firebase or API calls
    localStorage.setItem('menuItems', JSON.stringify(adminData.menuItems));
}

function updateMainAppRestaurants() {
    localStorage.setItem('restaurants', JSON.stringify(adminData.restaurants));
}

function editMenuItem(itemId) {
    const item = adminData.menuItems.find(i => i.id === itemId);
    if (!item) return;

    // Populate form with item data
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-description').value = item.description;
    document.getElementById('item-price').value = item.price;
    document.getElementById('item-category').value = item.category;
    document.getElementById('item-restaurant').value = item.restaurant;
    document.getElementById('item-image').value = item.image;

    // Change form to edit mode
    const form = document.getElementById('add-item-form');
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-save"></i> Update Item';
    
    // Update form submission
    form.onsubmit = (e) => {
        e.preventDefault();
        updateMenuItem(itemId);
    };
}

function updateMenuItem(itemId) {
    const form = document.getElementById('add-item-form');
    const formData = new FormData(form);

    const itemIndex = adminData.menuItems.findIndex(i => i.id === itemId);
    if (itemIndex === -1) return;

    adminData.menuItems[itemIndex] = {
        ...adminData.menuItems[itemIndex],
        name: formData.get('item-name'),
        description: formData.get('item-description'),
        price: parseFloat(formData.get('item-price')),
        category: formData.get('item-category'),
        restaurant: formData.get('item-restaurant'),
        image: formData.get('item-image')
    };

    localStorage.setItem('menuItems', JSON.stringify(adminData.menuItems));
    updateMainAppMenuItems();

    // Reset form
    form.reset();
    const submitBtn = form.querySelector('button[type="submit"]');
    submitBtn.innerHTML = '<i class="fas fa-plus"></i> Add Item';
    form.onsubmit = (e) => {
        e.preventDefault();
        addMenuItem();
    };

    loadMenuItemsTable();
    showToast('Menu item updated successfully!', 'success');
}

function deleteMenuItem(itemId) {
    if (!confirm('Are you sure you want to delete this menu item?')) return;

    adminData.menuItems = adminData.menuItems.filter(item => item.id !== itemId);
    localStorage.setItem('menuItems', JSON.stringify(adminData.menuItems));
    updateMainAppMenuItems();

    loadMenuItemsTable();
    showToast('Menu item deleted successfully!', 'success');
}

function viewOrder(orderId) {
    const order = adminData.orders.find(o => o.orderId === orderId);
    if (!order) return;

    const orderDetails = `
        Order ID: ${order.orderId}
        Customer: ${order.customerName}
        Phone: ${order.phone}
        Address: ${order.address}
        Payment: ${order.paymentMethod}
        Status: ${order.status}
        Total: $${order.total.toFixed(2)}
        
        Items:
        ${order.items.map(item => `  - ${item.name} x${item.quantity}: $${(item.price * item.quantity).toFixed(2)}`).join('\n')}
    `;

    alert(orderDetails);
}

function updateOrderStatus(orderId, newStatus) {
    const orderIndex = adminData.orders.findIndex(o => o.orderId === orderId);
    if (orderIndex === -1) return;

    adminData.orders[orderIndex].status = newStatus;
    localStorage.setItem('orders', JSON.stringify(adminData.orders));

    loadOrdersTable();
    updateStats();
    showToast(`Order status updated to ${newStatus}`, 'success');
}

function deleteOrder(orderId) {
    if (!confirm('Are you sure you want to delete this order?')) return;

    adminData.orders = adminData.orders.filter(order => order.orderId !== orderId);
    localStorage.setItem('orders', JSON.stringify(adminData.orders));

    loadOrdersTable();
    updateStats();
    showToast('Order deleted successfully!', 'success');
}

// Make functions available globally
window.viewOrder = viewOrder;
window.updateOrderStatus = updateOrderStatus;
window.deleteOrder = deleteOrder;
window.editMenuItem = editMenuItem;
window.deleteMenuItem = deleteMenuItem;
