// store/static/js/script.js (Final Version)

document.addEventListener('DOMContentLoaded', () => {

    const cartCountElement = document.getElementById('cart-count');
    const cartItemsContainer = document.getElementById('cart-items');
    const cartTotalElement = document.getElementById('cart-total');
    const csrfToken = getCookie('csrftoken');

    // Helper function to get CSRF token
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    // --- Cart UI Update Functions ---
    // Updates the cart count in the navbar.
    async function updateCartCountUI() {
        try {
            const response = await fetch('/api/get_cart_count/');
            const data = await response.json();
            if (data.success) {
                cartCountElement.innerText = data.cart_count;
            } else {
                console.error('Failed to get cart count:', data.error);
            }
        } catch (error) {
            console.error('Error fetching cart count:', error);
        }
    }

    // Refreshes the full cart display on the cart.html page.
    async function refreshCartUI() {
        if (!cartItemsContainer) return; // Exit if not on the cart page

        try {
            const response = await fetch('/cart/');
            const text = await response.text();
            const parser = new DOMParser();
            const doc = parser.parseFromString(text, 'text/html');

            const newCartItems = doc.getElementById('cart-items');
            const newCartTotal = doc.getElementById('cart-total');

            cartItemsContainer.innerHTML = newCartItems.innerHTML;
            if (cartTotalElement) {
                cartTotalElement.innerText = newCartTotal.innerText;
            }
            updateCartCountUI(); // Also update the navbar count
        } catch (error) {
            console.error('Error refreshing cart UI:', error);
        }
    }
    
    // --- API Call Handler ---

    async function handleCartAction(url, dataToSend) {
        try {
            const response = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': csrfToken,
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify(dataToSend)
            });
            const data = await response.json();
            if (data.success) {
                if (window.location.pathname === '/cart/') {
                    refreshCartUI();
                } else {
                    updateCartCountUI();
                }
                return data;
            } else {
                console.error('API Error:', data.error || 'Unknown error');
                // This is the line that used to cause the alert. We are removing it.
                // alert('Error: ' + (data.error || 'Unknown error'));
                return false;
            }
        } catch (error) {
            console.error('API call failed:', error);
            return false;
        }
    }

    // --- Event Delegation for all Cart Actions ---
    document.addEventListener('click', async (event) => {
        const target = event.target;

        // Add to Cart
        if (target.classList.contains('add-to-cart')) {
            const productId = target.getAttribute('data-id');
            const dataToSend = { id: productId, quantity: 1 };
            const result = await handleCartAction('/api/add_to_cart/', dataToSend);
            if (result) {
                // You can add a custom UI notification here
                console.log('Item added to cart!');
            }
        }

        // Cart page actions
        if (window.location.pathname === '/cart/' && target.closest('.list-group-item')) {
            const listItem = target.closest('.list-group-item');
            const productId = listItem.getAttribute('data-product-id');

            if (target.classList.contains('btn-danger')) { // Remove button
                const dataToSend = { id: productId };
                await handleCartAction('/api/remove_from_cart/', dataToSend);
            } else if (target.innerText === '+') { // Increase quantity
                const dataToSend = { id: productId, action: 'increase' };
                await handleCartAction('/api/update_cart_item/', dataToSend);
            } else if (target.innerText === '-') { // Decrease quantity
                const dataToSend = { id: productId, action: 'decrease' };
                await handleCartAction('/api/update_cart_item/', dataToSend);
            }
        }
    });

    // --- Checkout Button Logic ---
    const checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) {
        checkoutButton.addEventListener('click', (event) => {
            if (cartItemsContainer && cartItemsContainer.innerText.includes('No items in cart.')) {
                event.preventDefault();
                alert('Your cart is empty! Please add items to your cart before proceeding to checkout.');
            }
        });
    }

    // Initial load check for navbar count
    updateCartCountUI();
});