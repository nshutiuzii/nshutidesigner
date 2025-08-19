/**
 * Cart Management System for nshuti designer
 * Handles cart operations, currency conversion to RWF, and cart count updates
 * 
 * IMPORTANT: All displayed prices are now in RWF (Rwandan Francs)
 * Internal calculations still use USD for conversion purposes
 * Exchange Rate: 1 USD = 1300 RWF (approximate)
 */

// Cart data structure
let cart = JSON.parse(localStorage.getItem('nshutiCart')) || [];
let cartCount = 0;

// Currency conversion rates (USD to RWF)
const EXCHANGE_RATE = 1300; // 1 USD = 1300 RWF (approximate)
// Note: All displayed prices are now in RWF, but internal calculations still use USD for conversion

/**
 * Initialize cart functionality
 */
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    displayCart();
    
    // Add event listeners
    document.getElementById('checkoutBtn')?.addEventListener('click', handleCheckout);
});

/**
 * Add item to cart
 */
function addToCart(productId, productName, productPrice, productImage, size = 'M', color = 'Default') {
    // Check if item already exists in cart
    const existingItem = cart.find(item => 
        item.id === productId && 
        item.size === size && 
        item.color === color
    );
    
    if (existingItem) {
        // Update quantity if item exists
        existingItem.quantity += 1;
    } else {
        // Add new item to cart
        const cartItem = {
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            size: size,
            color: color,
            quantity: 1,
            addedAt: new Date().toISOString()
        };
        cart.push(cartItem);
    }
    
    // Save to localStorage and update display
    saveCart();
    updateCartCount();
    
    // Show success message
    showToast(`Added to cart: ${productName}`, 'success');
    
    return cart;
}

/**
 * Remove item from cart
 */
function removeFromCart(index) {
    if (index >= 0 && index < cart.length) {
        const removedItem = cart.splice(index, 1)[0];
        saveCart();
        updateCartCount();
        displayCart();
        
        showToast(`Removed from cart: ${removedItem.name}`, 'info');
    }
}

/**
 * Update item quantity
 */
function updateQuantity(index, newQuantity) {
    if (index >= 0 && index < cart.length && newQuantity > 0) {
        cart[index].quantity = parseInt(newQuantity);
        saveCart();
        updateCartCount();
        displayCart();
    } else if (newQuantity <= 0) {
        removeFromCart(index);
    }
}

/**
 * Clear entire cart
 */
function clearCart() {
    cart = [];
    saveCart();
    updateCartCount();
    displayCart();
    showToast('Cart cleared', 'info');
}

/**
 * Save cart to localStorage
 */
function saveCart() {
    localStorage.setItem('nshutiCart', JSON.stringify(cart));
}

/**
 * Update cart count in navbar
 */
function updateCartCount() {
    cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Update all cart count displays
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(element => {
        element.textContent = cartCount;
    });
    
    return cartCount;
}

/**
 * Convert USD price to RWF
 */
function convertToRWF(usdPrice) {
    return Math.round(usdPrice * EXCHANGE_RATE);
}

/**
 * Format RWF currency
 */
function formatRWF(amount) {
    return `RWF ${amount.toLocaleString()}`;
}

/**
 * Display cart items
 */
function displayCart() {
    const cartItemsContainer = document.querySelector('.cart-items');
    const emptyCartDiv = document.getElementById('emptyCart');
    const cartItemsDiv = document.getElementById('cartItems');
    
    if (!cartItemsContainer) return;
    
    if (cart.length === 0) {
        // Show empty cart message
        if (emptyCartDiv) emptyCartDiv.style.display = 'block';
        if (cartItemsDiv) cartItemsDiv.style.display = 'none';
        return;
    }
    
    // Hide empty cart message and show cart items
    if (emptyCartDiv) emptyCartDiv.style.display = 'none';
    if (cartItemsDiv) cartItemsDiv.style.display = 'block';
    
    // Generate cart items HTML
    let cartHTML = '';
    
    cart.forEach((item, index) => {
        const itemTotal = item.price * item.quantity;
        const itemTotalRWF = convertToRWF(itemTotal);
        
        cartHTML += `
            <div class="cart-item card mb-3">
                <div class="card-body">
                    <div class="row align-items-center">
                        <div class="col-md-2 col-4">
                            <img src="${item.image}" class="img-fluid rounded" alt="${item.name}" style="max-height: 100px; object-fit: cover;">
                        </div>
                        <div class="col-md-4 col-8">
                            <h6 class="fw-normal mb-1">${item.name}</h6>
                            <p class="text-muted mb-1 small">
                                Size: ${item.size} | Color: ${item.color}
                            </p>
                            <p class="text-muted mb-0 small">
                                Unit Price: ${formatRWF(convertToRWF(item.price))}
                            </p>
                        </div>
                        <div class="col-md-2 col-6">
                            <div class="input-group input-group-sm">
                                <button class="btn btn-outline-secondary" type="button" onclick="updateQuantity(${index}, ${item.quantity - 1})">-</button>
                                <input type="number" class="form-control text-center" value="${item.quantity}" min="1" max="10" 
                                       onchange="updateQuantity(${index}, this.value)">
                                <button class="btn btn-outline-secondary" type="button" onclick="updateQuantity(${index}, ${item.quantity + 1})">+</button>
                            </div>
                        </div>
                        <div class="col-md-2 col-4 text-center">
                            <p class="fw-bold mb-0">${formatRWF(itemTotalRWF)}</p>
                        </div>
                        <div class="col-md-2 col-2 text-end">
                            <button class="btn btn-outline-danger btn-sm" onclick="removeFromCart(${index})">
                                <svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                                    <path fill-rule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                                </svg>
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;
    });
    
    cartItemsContainer.innerHTML = cartHTML;
    
    // Update order summary
    updateOrderSummary();
}

/**
 * Update order summary
 */
function updateOrderSummary() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const subtotalRWF = convertToRWF(subtotal);
    
    // Calculate shipping (free over RWF 130,000, otherwise RWF 13,000)
    const shippingRWF = subtotalRWF > 130000 ? 0 : 13000;
    
    // Calculate tax (18% VAT)
    const taxRWF = Math.round(subtotalRWF * 0.18);
    
    // Calculate total
    const totalRWF = subtotalRWF + shippingRWF + taxRWF;
    
    // Update display
    document.getElementById('subtotal').textContent = formatRWF(subtotalRWF);
    document.getElementById('shipping').textContent = shippingRWF === 0 ? 'FREE' : formatRWF(shippingRWF);
    document.getElementById('tax').textContent = formatRWF(taxRWF);
    document.getElementById('total').textContent = formatRWF(totalRWF);
}

/**
 * Handle checkout process
 */
function handleCheckout() {
    if (cart.length === 0) {
        showToast('Your cart is empty', 'warning');
        return;
    }
    
    // For demo purposes, show success message
    showToast('Proceeding to checkout...', 'success');
    
    // In a real application, this would redirect to a checkout page
    // or open a payment modal
    setTimeout(() => {
        showToast('Checkout functionality would be implemented here', 'info');
    }, 2000);
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast show bg-${type === 'success' ? 'success' : type === 'warning' ? 'warning' : 'info'} text-white`;
    toast.setAttribute('role', 'alert');
    toast.setAttribute('aria-live', 'assertive');
    toast.setAttribute('aria-atomic', 'true');
    
    // Toast content
    toast.innerHTML = `
        <div class="toast-body d-flex justify-content-between align-items-center">
            <span>${message}</span>
            <button type="button" class="btn-close btn-close-white" data-bs-dismiss="toast" aria-label="Close"></button>
        </div>
    `;
    
    // Add to container
    toastContainer.appendChild(toast);
    
    // Auto-remove after 3 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, 3000);
    
    // Add click to dismiss
    toast.addEventListener('click', function() {
        toast.remove();
    });
}

/**
 * Get cart total in RWF
 */
function getCartTotalRWF() {
    const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    const subtotalRWF = convertToRWF(subtotal);
    const shippingRWF = subtotalRWF > 130000 ? 0 : 13000;
    const taxRWF = Math.round(subtotalRWF * 0.18);
    return subtotalRWF + shippingRWF + taxRWF;
}

/**
 * Export cart functions for use in other scripts
 */
window.cartManager = {
    addToCart,
    removeFromCart,
    updateQuantity,
    clearCart,
    updateCartCount,
    getCartTotalRWF,
    convertToRWF,
    formatRWF
};
