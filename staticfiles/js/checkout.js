document.addEventListener('DOMContentLoaded', () => {
    const checkoutForm = document.getElementById('checkout-form');
    checkoutForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const name = document.getElementById('name').value;
        const address = document.getElementById('address').value;
        const email = document.getElementById('email').value;
        const phone = document.getElementById('phone').value;
        const paymentMethod = document.getElementById('payment-method').value;

        if (!name || !address || !email || !phone || !paymentMethod) {
            alert('Please fill in all fields.');
            return;
        }

        // Clear the cart
        localStorage.removeItem('cartItems');
        
        alert('Thank you for your purchase, ' + name + '! Your order has been placed.');

        // Redirect to home page
        window.location.href = 'index.html';
    });

    updateCartCount();

    function updateCartCount() {
        const cartItems = JSON.parse(localStorage.getItem('cartItems')) || [];
        const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);
        document.getElementById('cart-count').innerText = cartCount;
    }
});


document.addEventListener('DOMContentLoaded', () => {
    if (!localStorage.getItem('user')) {
        alert("You need to login first!");
        window.location.href = "login.html";
    }
});

