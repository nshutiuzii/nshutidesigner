/**
 * nshuti designer - Fashion Website JavaScript
 * Handles carousel functionality, mobile menu, and interactive features
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // Initialize Bootstrap carousel with enhanced settings
    initializeCarousel();
    
    // Initialize mobile menu functionality
    initializeMobileMenu();
    
    // Initialize add to cart functionality
    initializeAddToCart();
    
    // Initialize smooth scrolling for navigation links
    initializeSmoothScrolling();
    
    // Initialize lazy loading for images
    initializeLazyLoading();
    
    // Initialize accessibility features
    initializeAccessibility();
    
    // Initialize cart count on all pages
    updateCartCountLocal();
});

/**
 * Enhanced carousel initialization with custom settings
 */
function initializeCarousel() {
    const carousel = document.getElementById('heroCarousel');
    if (!carousel) return;
    
    // Create Bootstrap carousel instance with custom options
    const bsCarousel = new bootstrap.Carousel(carousel, {
        interval: 5000,           // 5 seconds between slides
        ride: 'carousel',         // Auto-play
        wrap: true,               // Loop continuously
        keyboard: true,           // Keyboard navigation
        pause: 'hover',           // Pause on hover
        touch: true               // Touch/swipe support
    });
    
    // Add custom carousel events
    carousel.addEventListener('slide.bs.carousel', function(event) {
        // Add fade-in animation to new slide content
        const activeItem = carousel.querySelector('.carousel-item.active');
        if (activeItem) {
            const content = activeItem.querySelector('.carousel-content');
            if (content) {
                content.style.opacity = '0';
                content.style.transform = 'translateY(30px)';
                
                setTimeout(() => {
                    content.style.transition = 'all 0.8s ease-out';
                    content.style.opacity = '1';
                    content.style.transform = 'translateY(0)';
                }, 100);
            }
        }
    });
    
    // Pause carousel when user interacts with controls
    const controls = carousel.querySelectorAll('.carousel-control-prev, .carousel-control-next');
    controls.forEach(control => {
        control.addEventListener('click', function() {
            bsCarousel.pause();
            // Resume after 10 seconds of inactivity
            setTimeout(() => {
                bsCarousel.cycle();
            }, 10000);
        });
    });
    
    // Add keyboard navigation enhancement
    document.addEventListener('keydown', function(event) {
        if (event.key === 'ArrowLeft') {
            bsCarousel.prev();
            bsCarousel.pause();
        } else if (event.key === 'ArrowRight') {
            bsCarousel.next();
            bsCarousel.pause();
        }
    });
}

/**
 * Mobile menu functionality with accessibility features
 */
function initializeMobileMenu() {
    const mobileMenu = document.getElementById('mobileMenu');
    const navbarToggler = document.querySelector('.navbar-toggler');
    
    if (!mobileMenu || !navbarToggler) return;
    
    // Focus trap for mobile menu
    const focusableElements = mobileMenu.querySelectorAll(
        'a[href], button, textarea, input[type="text"], input[type="radio"], input[type="checkbox"], select'
    );
    
    const firstFocusableElement = focusableElements[0];
    const lastFocusableElement = focusableElements[focusableElements.length - 1];
    
    // Handle focus trap
    mobileMenu.addEventListener('keydown', function(event) {
        if (event.key === 'Tab') {
            if (event.shiftKey) {
                if (document.activeElement === firstFocusableElement) {
                    event.preventDefault();
                    lastFocusableElement.focus();
                }
            } else {
                if (document.activeElement === lastFocusableElement) {
                    event.preventDefault();
                    firstFocusableElement.focus();
                }
            }
        }
        
        // Close menu on Escape key
        if (event.key === 'Escape') {
            const bsOffcanvas = bootstrap.Offcanvas.getInstance(mobileMenu);
            if (bsOffcanvas) {
                bsOffcanvas.hide();
            }
        }
    });
    
    // Close mobile menu when clicking outside
    document.addEventListener('click', function(event) {
        if (!mobileMenu.contains(event.target) && !navbarToggler.contains(event.target)) {
            const bsOffcanvas = bootstrap.Offcanvas.getInstance(mobileMenu);
            if (bsOffcanvas && mobileMenu.classList.contains('show')) {
                bsOffcanvas.hide();
            }
        }
    });
}

/**
 * Add to cart functionality with toast notifications
 */
function initializeAddToCart() {
    const addToCartButtons = document.querySelectorAll('.add-to-cart');
    
    addToCartButtons.forEach(button => {
        button.addEventListener('click', function(event) {
            event.preventDefault();
            
            // Get product information
            const productCard = button.closest('.product-card');
            const productId = productCard.dataset.productId;
            const productTitle = productCard.querySelector('.product-title').textContent;
            const productPrice = productCard.querySelector('.product-price').textContent;
            const productImage = productCard.querySelector('.product-image img').src;
            
            // Extract numeric price value (handle both USD and RWF formats)
            let priceValue;
            if (productPrice.includes('RWF')) {
                // If price is already in RWF, convert back to USD for internal calculations
                priceValue = parseFloat(productPrice.replace('RWF ', '').replace(',', '')) / 1300;
            } else {
                // If price is in USD, extract normally
                priceValue = parseFloat(productPrice.replace('$', ''));
            }
            
            // Add to cart using cart manager
            if (window.cartManager) {
                window.cartManager.addToCart(productId, productTitle, priceValue, productImage);
            } else {
                // Fallback if cart manager not loaded
                addToCartLocal(productId, productTitle, priceValue, productImage);
            }
            
            // Add visual feedback to button
            button.innerHTML = '<svg width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M8 15A7 7 0 1 1 8 1a7 7 0 0 1 0 14zm0 1A8 8 0 1 0 8 0a8 8 0 0 0 0 16z"/><path d="M10.97 4.97a.235.235 0 0 0-.02.022L7.477 9.417 5.384 7.323a.75.75 0 0 0-1.06 1.06L6.97 11.03a.75.75 0 0 0 1.079-.02l3.992-4.99a.75.75 0 0 0-1.071-1.05z"/></svg> Added!';
            button.classList.add('btn-success');
            button.disabled = true;
            
            // Reset button after 3 seconds
            setTimeout(() => {
                button.innerHTML = 'Add to Cart';
                button.classList.remove('btn-success');
                button.disabled = false;
            }, 3000);
        });
    });
    
    // Quick view functionality
    const quickViewButtons = document.querySelectorAll('.quick-view');
    quickViewButtons.forEach(button => {
        button.addEventListener('click', function(event) {
            event.preventDefault();
            
            const productCard = button.closest('.product-card');
            const productTitle = productCard.querySelector('.product-title').textContent;
            const productPrice = productCard.querySelector('.product-price').textContent;
            
            showToast(`Quick view: ${productTitle} - ${productPrice}`, 'info');
        });
    });
}

/**
 * Local cart functionality (fallback)
 */
function addToCartLocal(productId, productName, productPrice, productImage) {
    // Get existing cart from localStorage
    let cart = JSON.parse(localStorage.getItem('nshutiCart')) || [];
    
    // Check if item already exists
    const existingItem = cart.find(item => item.id === productId);
    
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            id: productId,
            name: productName,
            price: productPrice,
            image: productImage,
            quantity: 1,
            addedAt: new Date().toISOString()
        });
    }
    
    // Save to localStorage
    localStorage.setItem('nshutiCart', JSON.stringify(cart));
    
    // Update cart count
    updateCartCountLocal();
    
    showToast(`Added to cart: ${productName}`, 'success');
}

/**
 * Update cart count locally
 */
function updateCartCountLocal() {
    const cart = JSON.parse(localStorage.getItem('nshutiCart')) || [];
    const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
    
    // Update all cart count displays
    const cartCountElements = document.querySelectorAll('.cart-count');
    cartCountElements.forEach(element => {
        element.textContent = cartCount;
    });
}

/**
 * Show toast notification
 */
function showToast(message, type = 'success') {
    const toastContainer = document.getElementById('toastContainer');
    if (!toastContainer) return;
    
    // Create toast element
    const toast = document.createElement('div');
    toast.className = `toast show bg-${type === 'success' ? 'success' : 'info'} text-white`;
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
    
    // Auto-remove after 2.5 seconds
    setTimeout(() => {
        if (toast.parentNode) {
            toast.remove();
        }
    }, 2500);
    
    // Add click to dismiss
    toast.addEventListener('click', function() {
        toast.remove();
    });
}

/**
 * Smooth scrolling for navigation links
 */
function initializeSmoothScrolling() {
    const navLinks = document.querySelectorAll('a[href^="#"]');
    
    navLinks.forEach(link => {
        link.addEventListener('click', function(event) {
            const href = this.getAttribute('href');
            
            // Skip if it's just a hash
            if (href === '#') return;
            
            const targetElement = document.querySelector(href);
            if (targetElement) {
                event.preventDefault();
                
                // Calculate offset for fixed navbar
                const navbarHeight = document.querySelector('.navbar').offsetHeight;
                const targetPosition = targetElement.offsetTop - navbarHeight - 20;
                
                // Smooth scroll to target
                window.scrollTo({
                    top: targetPosition,
                    behavior: 'smooth'
                });
            }
        });
    });
}

/**
 * Lazy loading for images
 */
function initializeLazyLoading() {
    if ('IntersectionObserver' in window) {
        const imageObserver = new IntersectionObserver((entries, observer) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    img.src = img.dataset.src || img.src;
                    img.classList.remove('lazy');
                    imageObserver.unobserve(img);
                }
            });
        });
        
        const lazyImages = document.querySelectorAll('img[loading="lazy"]');
        lazyImages.forEach(img => imageObserver.observe(img));
    }
}

/**
 * Accessibility enhancements
 */
function initializeAccessibility() {
    // Add skip to main content link
    const skipLink = document.createElement('a');
    skipLink.href = '#main';
    skipLink.className = 'skip-link sr-only sr-only-focusable';
    skipLink.textContent = 'Skip to main content';
    skipLink.style.cssText = `
        position: absolute;
        top: -40px;
        left: 6px;
        background: #000;
        color: #fff;
        padding: 8px;
        text-decoration: none;
        z-index: 10000;
    `;
    
    skipLink.addEventListener('focus', function() {
        this.style.top = '6px';
    });
    
    skipLink.addEventListener('blur', function() {
        this.style.top = '-40px';
    });
    
    document.body.insertBefore(skipLink, document.body.firstChild);
    
    // Add main content landmark
    const mainContent = document.querySelector('.hero-section');
    if (mainContent) {
        mainContent.id = 'main';
        mainContent.setAttribute('role', 'main');
    }
    
    // Enhance carousel accessibility
    const carousel = document.getElementById('heroCarousel');
    if (carousel) {
        carousel.setAttribute('aria-label', 'Hero carousel showcasing nshuti designer collections');
        
        const carouselItems = carousel.querySelectorAll('.carousel-item');
        carouselItems.forEach((item, index) => {
            item.setAttribute('aria-label', `Slide ${index + 1} of ${carouselItems.length}`);
        });
    }
}

/**
 * Utility function to debounce scroll events
 */
function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

/**
 * Handle scroll effects for navbar
 */
const handleScroll = debounce(function() {
    const navbar = document.querySelector('.navbar');
    if (window.scrollY > 100) {
        navbar.classList.add('navbar-scrolled');
    } else {
        navbar.classList.remove('navbar-scrolled');
    }
}, 10);

// Add scroll event listener
window.addEventListener('scroll', handleScroll);

/**
 * Initialize product filtering (placeholder for future enhancement)
 */
function initializeProductFilter() {
    // This function can be expanded to add client-side filtering
    // by category, price range, or other criteria
    
    const filterButtons = document.querySelectorAll('[data-filter]');
    if (filterButtons.length === 0) return;
    
    filterButtons.forEach(button => {
        button.addEventListener('click', function() {
            const filterValue = this.dataset.filter;
            console.log(`Filter by: ${filterValue}`);
            
            // Add active state to filter buttons
            filterButtons.forEach(btn => btn.classList.remove('active'));
            this.classList.add('active');
            
            // Future implementation: filter products based on category
            // filterProducts(filterValue);
        });
    });
}

/**
 * Performance optimization: Preload critical images
 */
function preloadCriticalImages() {
    const criticalImages = [
        'images/1CF61397-0917-405D-8836-0A7819E7D60B.webp',
        'images/29E0FB0C-A1F3-49B7-9608-16AC6F9E28C5.webp'
    ];
    
    criticalImages.forEach(src => {
        const link = document.createElement('link');
        link.rel = 'preload';
        link.as = 'image';
        link.href = src;
        document.head.appendChild(link);
    });
}

// Initialize preloading for critical images
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', preloadCriticalImages);
} else {
    preloadCriticalImages();
}
