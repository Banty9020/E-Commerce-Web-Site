# store/urls.py
from django.urls import path
from . import views  # Import views from the current directory

app_name = "store"  # Namespace for your app's URLs

urlpatterns = [
    path("", views.index, name="index"),
    path("shop/", views.shop, name="shop"),
    path("cart/", views.cart, name="cart"),
    path("checkout/", views.checkout, name="checkout"),
    path("contact/", views.contact, name="contact"),
    path("login/", views.user_login, name="login"),  # Custom login view
    path("signup/", views.user_signup, name="signup"),  # Custom signup view
    path("logout/", views.user_logout, name="logout"),  # Custom logout view
    # API endpoints for AJAX (e.g., add to cart, update quantity)
    path("api/add_to_cart/", views.add_to_cart, name="add_to_cart"),
    path("api/update_cart_item/", views.update_cart_item, name="update_cart_item"),
    path("api/remove_from_cart/", views.remove_from_cart, name="remove_from_cart"),
    path("api/get_cart_count/", views.get_cart_count_value, name="get_cart_count"),
    path(
        "api/search_suggestions/", views.search_suggestions, name="search_suggestions"
    ),
    path("payment-success/", views.payment_success, name="payment_success"),
    path("api/finalize_order/", views.finalize_order, name="finalize_order"),
]
