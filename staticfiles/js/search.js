// store/static/js/search.js (Modified)

document.addEventListener('DOMContentLoaded', () => {
    const searchForm = document.getElementById('search-form');
    const searchInput = document.getElementById('search-input');
    const suggestionsBox = document.getElementById('suggestions');

    // Form submission is now handled by Django's form action in base.html
    // No need for client-side event listener here for submission.

    searchInput.addEventListener('input', async () => {
        const query = searchInput.value.trim().toLowerCase();
        suggestionsBox.innerHTML = '';

        if (query.length > 1) { // Only fetch suggestions if query is at least 2 chars
            try {
                // You'd need a new Django API endpoint for search suggestions
                // Example: /api/search_suggestions/?q=query
                const response = await fetch(`/api/search_suggestions/?q=${encodeURIComponent(query)}`);
                const products = await response.json();

                if (products.length > 0) {
                    products.forEach(product => {
                        const suggestionItem = document.createElement('div');
                        suggestionItem.className = 'p-2 border-bottom';
                        suggestionItem.textContent = product.name;
                        suggestionItem.style.cursor = 'pointer'; // Make it look clickable
                        suggestionItem.addEventListener('click', () => {
                            // When a suggestion is clicked, set the input value and submit the form
                            searchInput.value = product.name;
                            searchForm.submit(); // Submit the form to trigger Django search
                        });
                        suggestionsBox.appendChild(suggestionItem);
                    });
                    suggestionsBox.classList.remove('d-none');
                } else {
                    suggestionsBox.classList.add('d-none');
                }
            } catch (error) {
                console.error('Error fetching search suggestions:', error);
                suggestionsBox.classList.add('d-none');
            }
        } else {
            suggestionsBox.classList.add('d-none');
        }
    });

    document.addEventListener('click', (event) => {
        if (!searchForm.contains(event.target)) {
            suggestionsBox.classList.add('d-none');
        }
    });

    // You'll need to add a new API endpoint in store/urls.py and store/views.py for suggestions
});