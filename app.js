// Initialize variables
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let currentUser = JSON.parse(localStorage.getItem('currentUser')) || null;

// DOM Elements
const cartCount = document.getElementById('cart-count');
const cartItems = document.getElementById('cart-items');
const cartTotal = document.getElementById('cart-total');
const cartModal = document.getElementById('cart-modal');
const checkoutModal = document.getElementById('checkout-modal');
const orderConfirmation = document.getElementById('order-confirmation');
const menuItemsGrid = document.getElementById('menu-items');
const restaurantList = document.getElementById('restaurant-list');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');
const checkoutBtn = document.getElementById('checkout-btn');
const checkoutForm = document.getElementById('checkout-form');
const confirmOk = document.getElementById('confirm-ok');
const logoutBtn = document.getElementById('logout');
const installPwaBtn = document.getElementById('install-pwa');
const mobileMenuBtn = document.querySelector('.mobile-menu-btn');
const mobileMenu = document.querySelector('.mobile-menu');

// Sample Data (In production, this would come from Firebase)
const restaurants = [
    {
        id: 1,
        name: "Pizza Palace",
        cuisine: "Italian",
        rating: 4.5,
        deliveryTime: "25-35 min",
        image: "https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 2,
        name: "Burger King",
        cuisine: "American",
        rating: 4.3,
        deliveryTime: "20-30 min",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 3,
        name: "Sushi Master",
        cuisine: "Japanese",
        rating: 4.7,
        deliveryTime: "30-40 min",
        image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    }
];

const menuItems = [
    {
        id: 1,
        name: "Margherita Pizza",
        description: "Classic tomato sauce and mozzarella",
        price: 12.99,
        category: "pizza",
        restaurant: "Pizza Palace",
        image: "https://images.unsplash.com/photo-1604068549290-dea0e4a305ca?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 2,
        name: "Pepperoni Pizza",
        description: "Tomato sauce, mozzarella, and pepperoni",
        price: 14.99,
        category: "pizza",
        restaurant: "Pizza Palace",
        image: "https://images.unsplash.com/photo-1628840042765-356cda07504e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 3,
        name: "Cheeseburger",
        description: "Beef patty with cheese and vegetables",
        price: 9.99,
        category: "burger",
        restaurant: "Burger King",
        image: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 4,
        name: "California Roll",
        description: "Crab, avocado, and cucumber",
        price: 8.99,
        category: "asian",
        restaurant: "Sushi Master",
        image: "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 5,
        name: "Chocolate Brownie",
        description: "Warm chocolate brownie with ice cream",
        price: 6.99,
        category: "dessert",
        restaurant: "Pizza Palace",
        image: "https://images.unsplash.com/photo-1578775887804-699de7086ff9?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    },
    {
        id: 6,
        name: "Iced Coffee",
        description: "Chilled coffee with milk",
        price: 4.99,
        category: "drinks",
        restaurant: "Burger King",
        image: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&q=80"
    }
];

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    renderMenuItems();
    renderRestaurants();
    updateCartCount();
    setupEventListeners();
    initializePWA();
});

function initializeApp() {
    // Check if user is logged in
    if (!currentUser) {
        // Show login modal or redirect to login
        showToast('Please login to continue', 'info');
    }
}

function renderMenuItems(items = menuItems) {
    menuItemsGrid.innerHTML = items.map(item => `
        <div class="menu-item" data-category="${item.category}">
            <img src="${item.image}" alt="${item.name}" onerror="this.src='https://via.placeholder.com/400x200?text=Food+Image'">
            <div class="item-info">
                <h3>${item.name}</h3>
                <p>${item.description}</p>
                <div class="restaurant">${item.restaurant}</div>
                <div class="price">$${item.price.toFixed(2)}</div>
                <button class="add-to-cart" onclick="addToCart(${item.id})">
                    <i class="fas fa-plus"></i> Add to Cart
                </button>
            </div>
        </div>
    `).join('');
}

function renderRestaurants() {
    restaurantList.innerHTML = restaurants.map(restaurant => `
        <div class="restaurant-card">
            <img src="${restaurant.image}" alt="${restaurant.name}" onerror="this.src='https://via.placeholder.com/400x200?text=Restaurant'">
            <div class="restaurant-info">
                <h3>${restaurant.name}</h3>
                <p>${restaurant.cuisine}</p>
                <div class="rating">
                    <i class="fas fa-star"></i> ${restaurant.rating}
                </div>
                <div class="delivery-time">${restaurant.deliveryTime}</div>
                <button class="view-menu" onclick="filterByRestaurant('${restaurant.name}')">
                    View Menu
                </button>
            </div>
        </div>
    `).join('');
}

function filterByRestaurant(restaurantName) {
    const filteredItems = menuItems.filter(item => item.restaurant === restaurantName);
    renderMenuItems(filteredItems);
    showToast(`Showing menu for ${restaurantName}`, 'info');
}

function setupEventListeners() {
    // Cart toggle
    document.querySelectorAll('a[href="#cart"]').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            openCart();
        });
    });

    // Close cart modal
    document.querySelector('.close-cart').addEventListener('click', closeCart);

    // Close cart when clicking outside
    cartModal.addEventListener('click', (e) => {
        if (e.target === cartModal) closeCart();
    });

    // Checkout button
    checkoutBtn.addEventListener('click', openCheckout);

    // Close checkout modal
    document.querySelector('.close-checkout').addEventListener('click', closeCheckout);

    // Close checkout when clicking outside
    checkoutModal.addEventListener('click', (e) => {
        if (e.target === checkoutModal) closeCheckout();
    });

    // Checkout form submission
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault();
        processOrder();
    });

    // Order confirmation OK button
    confirmOk.addEventListener('click', () => {
        orderConfirmation.style.display = 'none';
        closeCart();
    });

    // Logout button
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }

    // Search functionality
    searchBtn.addEventListener('click', handleSearch);
    searchInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleSearch();
    });

    // Category filtering
    document.querySelectorAll('.category-item').forEach(category => {
        category.addEventListener('click', () => {
            const categoryType = category.dataset.category;
            filterByCategory(categoryType);
        });
    });

    // Mobile menu toggle
    if (mobileMenuBtn) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('active');
        });
    }

    // Close mobile menu when clicking outside
    document.addEventListener('click', (e) => {
        if (!e.target.closest('.mobile-menu-btn') && !e.target.closest('.mobile-menu')) {
            mobileMenu.classList.remove('active');
        }
    });

    // PWA Install button
    if (installPwaBtn) {
        installPwaBtn.addEventListener('click', installPWA);
    }
}

function addToCart(itemId) {
    const item = menuItems.find(i => i.id === itemId);
    if (!item) return;

    const existingItem = cart.find(i => i.id === itemId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...item,
            quantity: 1
        });
    }

    updateCart();
    showToast(`${item.name} added to cart!`, 'success');
}

function removeFromCart(itemId) {
    cart = cart.filter(item => item.id !== itemId);
    updateCart();
    showToast('Item removed from cart', 'info');
}

function updateCart() {
    updateCartCount();
    updateCartDisplay();
    saveCart();
}

function updateCartCount() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;
}

function updateCartDisplay() {
    if (cartItems) {
        if (cart.length === 0) {
            cartItems.innerHTML = '<div class="empty-cart">Your cart is empty</div>';
            cartTotal.textContent = '$0.00';
            return;
        }

        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p>$${item.price.toFixed(2)}</p>
                </div>
                <div class="cart-item-controls">
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity - 1})">-</button>
                    <span>${item.quantity}</span>
                    <button class="quantity-btn" onclick="updateQuantity(${item.id}, ${item.quantity + 1})">+</button>
                    <button class="remove-btn" onclick="removeFromCart(${item.id})">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        cartTotal.textContent = `$${total.toFixed(2)}`;
    }
}

function updateQuantity(itemId, newQuantity) {
    if (newQuantity < 1) {
        removeFromCart(itemId);
        return;
    }

    const item = cart.find(i => i.id === itemId);
    if (item) {
        item.quantity = newQuantity;
        updateCart();
    }
}

function openCart() {
    updateCartDisplay();
    cartModal.style.display = 'flex';
}

function closeCart() {
    cartModal.style.display = 'none';
}

function openCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty', 'error');
        return;
    }
    closeCart();
    checkoutModal.style.display = 'flex';
}

function closeCheckout() {
    checkoutModal.style.display = 'none';
}

async function processOrder() {
    const formData = new FormData(checkoutForm);
    const orderData = {
        customerName: formData.get('fullName'),
        address: formData.get('address'),
        phone: formData.get('phone'),
        instructions: formData.get('deliveryInstructions'),
        paymentMethod: document.getElementById('payment-method').value,
        items: cart,
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        status: 'pending',
        timestamp: new Date().toISOString(),
        orderId: generateOrderId()
    };

    try {
        // Save to Firebase (if configured) or localStorage
        saveOrder(orderData);
        
        // Clear cart
        cart = [];
        updateCart();
        saveCart();
        
        // Show confirmation
        closeCheckout();
        orderConfirmation.style.display = 'flex';
        
        showToast('Order placed successfully!', 'success');
    } catch (error) {
        showToast('Error placing order. Please try again.', 'error');
        console.error('Order error:', error);
    }
}

function generateOrderId() {
    return 'ORD-' + Date.now() + '-' + Math.floor(Math.random() * 1000);
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function saveOrder(order) {
    const orders = JSON.parse(localStorage.getItem('orders')) || [];
    orders.push(order);
    localStorage.setItem('orders', JSON.stringify(orders));
}

function handleSearch() {
    const searchTerm = searchInput.value.toLowerCase().trim();
    if (!searchTerm) {
        renderMenuItems();
        return;
    }

    const filteredItems = menuItems.filter(item =>
        item.name.toLowerCase().includes(searchTerm) ||
        item.description.toLowerCase().includes(searchTerm) ||
        item.restaurant.toLowerCase().includes(searchTerm)
    );

    if (filteredItems.length === 0) {
        showToast('No items found matching your search', 'info');
    }

    renderMenuItems(filteredItems);
}

function filterByCategory(category) {
    const filteredItems = menuItems.filter(item => item.category === category);
    renderMenuItems(filteredItems);
    showToast(`Showing ${category} items`, 'info');
}

function handleLogout() {
    localStorage.removeItem('currentUser');
    currentUser = null;
    showToast('Logged out successfully', 'info');
    // Redirect to login page or refresh
    setTimeout(() => window.location.reload(), 1500);
}

function initializePWA() {
    let deferredPrompt;
    
    // Listen for beforeinstallprompt event
    window.addEventListener('beforeinstallprompt', (e) => {
        e.preventDefault();
        deferredPrompt = e;
        
        // Show install button
        if (installPwaBtn) {
            installPwaBtn.style.display = 'flex';
        }
        
        // Show toast notification
        showToast('You can install this app on your device!', 'info');
    });

    // Check if app is already installed
    window.addEventListener('appinstalled', () => {
        if (installPwaBtn) {
            installPwaBtn.style.display = 'none';
        }
        showToast('App installed successfully!', 'success');
    });
}

async function installPWA() {
    if (!deferredPrompt) {
        showToast('App installation not available', 'error');
        return;
    }

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
        showToast('App installation started!', 'success');
    } else {
        showToast('App installation cancelled', 'info');
    }
    
    deferredPrompt = null;
    if (installPwaBtn) {
        installPwaBtn.style.display = 'none';
    }
}

function showToast(message, type = 'info') {
    // Remove existing toasts
    const existingToast = document.querySelector('.toast');
    if (existingToast) existingToast.remove();

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
        <i class="fas fa-${type === 'success' ? 'check-circle' : type === 'error' ? 'exclamation-circle' : 'info-circle'}"></i>
        <span>${message}</span>
    `;

    document.body.appendChild(toast);

    // Show toast
    setTimeout(() => toast.classList.add('show'), 100);

    // Hide toast after 3 seconds
    setTimeout(() => {
        toast.classList.remove('show');
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

// Make functions available globally
window.addToCart = addToCart;
window.removeFromCart = removeFromCart;
window.updateQuantity = updateQuantity;
window.filterByRestaurant = filterByRestaurant;
