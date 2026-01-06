window.products = [
    { id: 1, name: "Banana Plant", price: 300, image: "Banana.jpg", category: "herbs" },
    { id: 2, name: "Moneyplant", price: 200, image: "Moneyplant.jpg", category: "indoor" },
    { id: 3, name: "Rose", price: 200, image: "Rose1.webp", category: "flowering" },
    { id: 4, name: "Rubber", price: 500, image: "Rubber.jpg", category: "indoor" },
    { id: 9, name: "Tulsi", price: 500, image: "Tulsi.jpg", category: "indoor" },
    { id: 5, name: "Jade Plant", price: 300, image: "Jade Plant.jpg", category: "indoor" },
    { id: 6, name: "Alobera", price: 400, image: "Alobera.jpg", category: "herbs" },
    { id: 7, name: "Umbrella Plant", price: 800, image: "Umbrella Plant.jpg", category: "indoor" },
    { id: 8, name: "Mint", price: 500, image: "Mint.jpg", category: "herbs" }
];


// Populate product listing on the shop page
document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const searchQuery = urlParams.get('search') || '';

    const productsList = document.getElementById('products-list');

    const displayProducts = (products) => {
        productsList.innerHTML = '';
        if (products.length > 0) {
            products.forEach(product => {
                const productDiv = document.createElement('div');
                productDiv.className = 'col-md-4 mb-4';
                productDiv.innerHTML = `
                    <div class="card">
                        <img src="images/${product.image}" class="card-img-top" alt="${product.name}">
                        <div class="card-body">
                            <h5 class="card-title">${product.name}</h5>
                            <p class="card-text">${product.price}</p>
                            <button class="btn btn-primary add-to-cart" data-id="${product.id}" data-name="${product.name}" data-price="${product.price}">Add to Cart</button>
                        </div>
                    </div>
                `;
                productsList.appendChild(productDiv);
            });
        } else {
            productsList.innerHTML = '<p>No products found.</p>';
        }
    };

    if (searchQuery) {
        const filteredProducts = window.products.filter(product => product.name.toLowerCase() === searchQuery.toLowerCase());
        displayProducts(filteredProducts);
    } else {
        displayProducts(window.products);
    }
});
