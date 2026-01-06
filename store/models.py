# store/models.py
from django.db import models
from django.contrib.auth.models import User  # Django's built-in User model


class Product(models.Model):
    # The 'id' field is automatically created by Django as a primary key
    name = models.CharField(max_length=200)
    price = models.DecimalField(max_digits=10, decimal_places=2)
    image = models.CharField(
        max_length=200
    )  # Stores the image filename, e.g., "Banana.jpg"
    category = models.CharField(max_length=100)

    def __str__(self):
        return self.name


class CartItem(models.Model):
    # Link to Django's built-in User model for authenticated users
    user = models.ForeignKey(User, on_delete=models.CASCADE, null=True, blank=True)
    # For unauthenticated users, we'll use session keys
    session_key = models.CharField(max_length=40, null=True, blank=True)
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    added_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"{self.quantity} x {self.product.name} (User: {self.user.username if self.user else 'Guest'})"

    @property
    def total_price(self):
        return self.quantity * self.product.price


# You might also want an Order model for checkout
class Order(models.Model):
    user = models.ForeignKey(User, on_delete=models.SET_NULL, null=True, blank=True)
    name = models.CharField(max_length=200)
    address = models.TextField()
    email = models.EmailField()
    phone = models.CharField(max_length=20)
    payment_method = models.CharField(max_length=50)
    total_amount = models.DecimalField(max_digits=10, decimal_places=2)
    ordered_at = models.DateTimeField(auto_now_add=True)

    def __str__(self):
        return f"Order {self.id} by {self.name}"


class OrderItem(models.Model):
    order = models.ForeignKey(Order, on_delete=models.CASCADE, related_name="items")
    product = models.ForeignKey(Product, on_delete=models.CASCADE)
    quantity = models.IntegerField(default=1)
    price = models.DecimalField(
        max_digits=10, decimal_places=2
    )  # Price at the time of order

    def __str__(self):
        return f"{self.quantity} x {self.product.name} for Order {self.order.id}"
