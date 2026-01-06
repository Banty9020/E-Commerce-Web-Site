document.addEventListener('DOMContentLoaded', () => {
    document.getElementById('login-form').addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        if (email === "admin@example.com" && password === "password123") {
            localStorage.setItem('user', email);
            alert("Login Successful!");
            window.location.href = "index.html"; // Redirect to home page
        } else {
            alert("Invalid email or password!");
        }
    });
});
