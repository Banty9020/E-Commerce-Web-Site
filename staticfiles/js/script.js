// store/static/js/script.js (Modified)

document.addEventListener('DOMContentLoaded', () => {
    // Function to update cart count in the navbar
    async function updateCartCountUI() {
        try {
            const response = await fetch('/api/get_cart_count/');
            const data = await response.json();
            if (data.success) {
                document.getElementById('cart-count').innerText = data.cart_count;
            } else {
                console.error('Failed to get cart count:', data.error);
            }
        } catch (error) {
            console.error('Error fetching cart count:', error);
        }
    }

    // Initial cart count update
    updateCartCountUI();

    // Add to Cart Functionality (using AJAX)
    document.querySelectorAll('.add-to-cart').forEach(button => {
        button.addEventListener('click', async () => {
            const id = button.getAttribute('data-id');
            const name = button.getAttribute('data-name'); // Not strictly needed for backend, but good for context
            const price = parseFloat(button.getAttribute('data-price')); // Not strictly needed for backend, but good for context

            try {
                const response = await fetch('/api/add_to_cart/', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRFToken': getCookie('csrftoken'), // Get CSRF token
                        'X-Requested-With': 'XMLHttpRequest' // Identify as AJAX
                    },
                    body: JSON.stringify({ id: id, quantity: 1 })
                });
                const data = await response.json();
                if (data.success) {
                    alert('Item added to cart!'); // Replace with custom modal later
                    updateCartCountUI();
                } else {
                    alert('Error adding item to cart: ' + data.error); // Replace with custom modal later
                }
            } catch (error) {
                console.error('Error:', error);
                alert('An error occurred while adding to cart.'); // Replace with custom modal later
            }
        });
    });

    // Functions for cart page (removeFromCart, updateQuantity)
    // These need to be global or attached to window for inline onclick to work,
    // or you can use event delegation. For simplicity, keeping as global.
    window.removeFromCart = async (productId) => {
        try {
            const response = await fetch('/api/remove_from_cart/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken'),
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify({ id: productId })
            });
            const data = await response.json();
            if (data.success) {
                // Reload the page to reflect cart changes (simpler for now)
                // In a more advanced app, you'd dynamically update the list
                window.location.reload();
            } else {
                alert('Error removing item: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while removing item.');
        }
    };

    window.updateQuantity = async (productId, action) => {
        try {
            const response = await fetch('/api/update_cart_item/', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRFToken': getCookie('csrftoken'),
                    'X-Requested-With': 'XMLHttpRequest'
                },
                body: JSON.stringify({ id: productId, action: action })
            });
            const data = await response.json();
            if (data.success) {
                window.location.reload(); // Reload to reflect changes
            } else {
                alert('Error updating quantity: ' + data.error);
            }
        } catch (error) {
            console.error('Error:', error);
            alert('An error occurred while updating quantity.');
        }
    };

    // Helper function to get CSRF token for AJAX requests
    function getCookie(name) {
        let cookieValue = null;
        if (document.cookie && document.cookie !== '') {
            const cookies = document.cookie.split(';');
            for (let i = 0; i < cookies.length; i++) {
                const cookie = cookies[i].trim();
                // Does this cookie string begin with the name we want?
                if (cookie.substring(0, name.length + 1) === (name + '=')) {
                    cookieValue = decodeURIComponent(cookie.substring(name.length + 1));
                    break;
                }
            }
        }
        return cookieValue;
    }

    // Buy button functionality on cart.html
    const checkoutButton = document.getElementById('checkout-button');
    if (checkoutButton) {
        checkoutButton.addEventListener('click', (event) => {
            const cartItemsContainer = document.getElementById('cart-items');
            // Check if the cart has "No items in cart." text
            if (cartItemsContainer && cartItemsContainer.innerText.includes('No items in cart.')) {
                event.preventDefault(); // Prevent redirection
                alert('Your cart is empty! Please add items to your cart before proceeding to checkout.');
            }
            // Otherwise, the href will handle the redirection to checkout page
        });
    }

    // Replace all alert calls with custom modal UI
    // Example (very basic, you'd want a more robust solution):
    window.originalAlert = window.alert;
    window.alert = function(message) {
        console.warn('Alert suppressed. Use custom modal for:', message);
        // You would implement a custom modal here
        // For now, we'll just log and show a simple div
        let customAlert = document.getElementById('custom-alert');
        if (!customAlert) {
            customAlert = document.createElement('div');
            customAlert.id = 'custom-alert';
            customAlert.style.cssText = `
                position: fixed; top: 20px; left: 50%; transform: translateX(-50%);
                background-color: #f8d7da; color: #721c24; border: 1px solid #f5c6cb;
                padding: 15px; border-radius: 5px; z-index: 1000;
                box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                display: flex; align-items: center; justify-content: space-between;
                min-width: 300px;
            `;
            document.body.appendChild(customAlert);
        }
        customAlert.innerHTML = `<span>${message}</span> <button style="background: none; border: none; font-size: 1.2em; cursor: pointer;">&times;</button>`;
        customAlert.querySelector('button').onclick = () => customAlert.remove();
        setTimeout(() => customAlert.remove(), 5000); // Auto-dismiss after 5 seconds
    };
});