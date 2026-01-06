# store/views.py
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.forms import AuthenticationForm, UserCreationForm
from django.contrib.auth.decorators import login_required
from django.http import JsonResponse
from django.views.decorators.http import require_POST
from django.urls import reverse
from django.db.models import Sum
from django.contrib import messages
import json
from django.conf import settings  # Import settings to get PayPal Client ID

from .models import Product, CartItem, Order, OrderItem


# Helper function to get or create a session key for anonymous users
def get_session_key(request):
    if not request.session.session_key:
        request.session.save()
    return request.session.session_key


# --- Page Views ---
def index(request):
    # Fetch some featured products from the database
    featured_products = Product.objects.all()[3:6]  # Get first 3 products
    cart_count = get_cart_count_value(request)
    context = {"featured_products": featured_products, "cart_count": cart_count}
    return render(request, "store/index.html", context)


def search_suggestions(request):
    query = request.GET.get("q", "")
    if query:
        # Filter products whose names contain the query (case-insensitive)
        suggestions = Product.objects.filter(name__icontains=query).values("name")
        # Convert QuerySet to a list of dictionaries
        data = list(suggestions)
        return JsonResponse(
            data, safe=False
        )  # safe=False allows non-dict objects (like lists)
    return JsonResponse([], safe=False)


def shop(request):
    search_query = request.GET.get("search")
    if search_query:
        # Filter products based on the search query
        products = Product.objects.filter(name__icontains=search_query)
    else:
        # This is the crucial part: If no search query, get ALL products.
        products = Product.objects.all()
    # Pass the products to the template
    cart_count = get_cart_count_value(request)
    context = {
        "products": products,
        "search_query": search_query,
        "cart_count": cart_count,
    }
    return render(request, "store/shop.html", context)


def cart(request):
    cart_items = []
    total_price = 0
    if request.user.is_authenticated:
        cart_items = CartItem.objects.filter(user=request.user)
    else:
        session_key = get_session_key(request)
        cart_items = CartItem.objects.filter(session_key=session_key)

    total_price = sum(item.total_price for item in cart_items)
    cart_count = get_cart_count_value(request)
    context = {
        "cart_items": cart_items,
        "total_price": total_price,
        "cart_count": cart_count,
    }
    return render(request, "store/cart.html", context)


@login_required(login_url="store:login")
def checkout(request):
    cart_items = CartItem.objects.filter(user=request.user)
    if not cart_items.exists():
        messages.error(
            request,
            "Your cart is empty! Please add items to your cart before proceeding to checkout.",
        )
        return redirect("store:cart")

    total_amount = sum(item.total_price for item in cart_items)

    if request.method == "POST":
        payment_method = request.POST.get("payment-method")

        if payment_method == "cash-on-delivery" or payment_method == "upi":
            name = request.POST.get("name")
            address = request.POST.get("address")
            email = request.POST.get("email")
            phone = request.POST.get("phone")

            if not all([name, address, email, phone]):
                messages.error(request, "Please fill in all fields.")
                return render(
                    request,
                    "store/checkout.html",
                    {
                        "cart_items": cart_items,
                        "total_amount": total_amount,
                        "paypal_client_id": settings.PAYPAL_CLIENT_ID,
                        "cart_count": get_cart_count_value(request),
                    },
                )

            order = Order.objects.create(
                user=request.user,
                name=name,
                address=address,
                email=email,
                phone=phone,
                payment_method=payment_method,
                total_amount=total_amount,
            )
            for item in cart_items:
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    quantity=item.quantity,
                    price=item.product.price,
                )
            cart_items.delete()

            # Pass the payment method to the success page via a query parameter
            messages.success(
                request,
                f"Thank you for your purchase, {name}! Your order has been placed.",
            )
            return redirect(
                f"{reverse('store:payment_success')}?method={payment_method}"
            )

        elif payment_method == "paypal":
            # This is the old path for PayPal, but the new JS handles it via API
            # This part of the view can be removed or kept as a fallback.
            pass
        else:
            messages.error(
                request, "Invalid payment method selected for direct submission."
            )
            return render(
                request,
                "store/checkout.html",
                {
                    "cart_items": cart_items,
                    "total_amount": total_amount,
                    "paypal_client_id": settings.PAYPAL_CLIENT_ID,
                    "cart_count": get_cart_count_value(request),
                },
            )

    cart_count = get_cart_count_value(request)
    context = {
        "cart_items": cart_items,
        "total_amount": total_amount,
        "paypal_client_id": settings.PAYPAL_CLIENT_ID,
        "cart_count": cart_count,
    }
    return render(request, "store/checkout.html", context)


# New View for Payment Success Page
def payment_success(request):
    cart_count = get_cart_count_value(request)
    context = {"cart_count": cart_count}
    return render(request, "store/payment_success.html", context)


# New API Endpoint to Finalize Order after PayPal Payment
@require_POST
@login_required(login_url="store:login")
def finalize_order(request):
    if not request.headers.get("x-requested-with") == "XMLHttpRequest":
        return JsonResponse({"error": "Invalid request"}, status=400)

    try:
        # Get order details from the request (e.g., from PayPal's response)
        # For simplicity, we'll assume the cart items are still valid for the user
        # In a real app, you'd verify PayPal's order ID and amount.

        # Retrieve cart items for the current user
        cart_items = CartItem.objects.filter(user=request.user)
        if not cart_items.exists():
            return JsonResponse(
                {"success": False, "error": "Cart is empty"}, status=400
            )

        total_amount = sum(item.total_price for item in cart_items)

        # Extract user details from the form (if submitted previously, or from User model)
        # For this example, we'll use dummy data or user's default info.
        # In a real scenario, you'd typically pass these from the client after form submission
        # or store them in session.
        user_name = request.user.get_full_name() or request.user.username
        user_email = request.user.email
        # Address and phone would need to be passed from the frontend or retrieved from user profile
        # For now, let's use placeholders or fetch from a UserProfile model if you had one.
        # Example: if you had a UserProfile model linked to User:
        # user_profile = UserProfile.objects.get(user=request.user)
        # user_address = user_profile.address
        # user_phone = user_profile.phone
        user_address = "N/A (Payment via PayPal)"
        user_phone = "N/A (Payment via PayPal)"

        # Create the Order
        order = Order.objects.create(
            user=request.user,
            name=user_name,
            address=user_address,  # This should ideally come from the checkout form
            email=user_email,
            phone=user_phone,  # This should ideally come from the checkout form
            payment_method="PayPal",
            total_amount=total_amount,
        )

        # Add OrderItems
        for item in cart_items:
            OrderItem.objects.create(
                order=order,
                product=item.product,
                quantity=item.quantity,
                price=item.product.price,
            )

        cart_items.delete()  # Clear the cart after successful order

        messages.success(
            request,
            "Your PayPal payment was successful and your order has been placed!",
        )
        return JsonResponse({"success": True, "redirect_url": "/payment-success/"})

    except Exception as e:
        messages.error(
            request, f"An error occurred during order finalization: {str(e)}"
        )
        return JsonResponse({"success": False, "error": str(e)}, status=500)


def contact(request):
    cart_count = get_cart_count_value(request)
    context = {"cart_count": cart_count}
    if request.method == "POST":
        # Handle contact form submission (e.g., save to DB, send email)
        # For now, just a success message
        from django.contrib import messages

        messages.success(request, "Your message has been sent successfully!")
        return redirect("store:contact")  # Redirect to prevent form resubmission
    return render(request, "store/contact.html", context)


def user_login(request):
    if request.user.is_authenticated:
        return redirect("store:index")  # Redirect if already logged in

    if request.method == "POST":
        form = AuthenticationForm(request, data=request.POST)
        if form.is_valid():
            username = form.cleaned_data.get("username")
            password = form.cleaned_data.get("password")
            user = authenticate(username=username, password=password)
            if user is not None:
                login(request, user)
                # Merge anonymous cart with authenticated user's cart
                session_key = request.session.session_key
                if session_key:
                    anonymous_cart_items = CartItem.objects.filter(
                        session_key=session_key
                    )
                    for item in anonymous_cart_items:
                        existing_item = CartItem.objects.filter(
                            user=user, product=item.product
                        ).first()
                        if existing_item:
                            existing_item.quantity += item.quantity
                            existing_item.save()
                        else:
                            item.user = user
                            item.session_key = (
                                None  # Clear session key once assigned to user
                            )
                            item.save()
                from django.contrib import messages

                messages.success(request, "Login Successful!")
                return redirect("store:index")
            else:
                from django.contrib import messages

                messages.error(request, "Invalid username or password.")
        else:
            from django.contrib import messages

            messages.error(request, "Invalid username or password.")
    else:
        form = AuthenticationForm()
    cart_count = get_cart_count_value(request)
    context = {"form": form, "cart_count": cart_count}
    return render(request, "store/login.html", context)


def user_signup(request):
    if request.user.is_authenticated:
        return redirect("store:index")

    if request.method == "POST":
        form = UserCreationForm(request.POST)
        if form.is_valid():
            user = form.save()
            login(request, user)
            from django.contrib import messages

            messages.success(
                request, "Account created successfully! You are now logged in."
            )
            return redirect("store:index")
        else:
            from django.contrib import messages

            for field, errors in form.errors.items():
                for error in errors:
                    messages.error(request, f"{field}: {error}")
    else:
        form = UserCreationForm()
    cart_count = get_cart_count_value(request)
    context = {"form": form, "cart_count": cart_count}
    return render(
        request, "store/signup.html", context
    )  # You'll need to create signup.html


@login_required(login_url="store:login")
def user_logout(request):
    logout(request)
    from django.contrib import messages

    messages.info(request, "You have been logged out.")
    return redirect("store:index")


@require_POST
def add_to_cart(request):
    if not request.headers.get("x-requested-with") == "XMLHttpRequest":
        messages.success(request, "Item added to cart!")
        return JsonResponse(
            {"success": True, "redirect_to": request.META.get("HTTP_REFERER", "/")}
        )

    try:
        data = json.loads(request.body)
        product_id = data.get("id")
        quantity = int(data.get("quantity", 1))

        product = get_object_or_404(Product, id=product_id)

        if request.user.is_authenticated:
            cart_item, created = CartItem.objects.get_or_create(
                user=request.user, product=product, defaults={"quantity": quantity}
            )
            if not created:
                cart_item.quantity += quantity
                cart_item.save()
        else:
            session_key = get_session_key(request)
            cart_item, created = CartItem.objects.get_or_create(
                session_key=session_key,
                product=product,
                defaults={"quantity": quantity},
            )
            if not created:
                cart_item.quantity += quantity
                cart_item.save()

        # Now we get the integer count and return a single JsonResponse
        cart_count = get_cart_count(request)
        return JsonResponse({"success": True, "cart_count": cart_count})

    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


# This is the corrected helper function that returns an INTEGER.
def get_cart_count(request):
    if request.user.is_authenticated:
        return (
            CartItem.objects.filter(user=request.user).aggregate(Sum("quantity"))[
                "quantity__sum"
            ]
            or 0
        )
    else:
        session_key = get_session_key(request)
        return (
            CartItem.objects.filter(session_key=session_key).aggregate(Sum("quantity"))[
                "quantity__sum"
            ]
            or 0
        )


# This is the API endpoint that returns a JSON response.
def get_cart_count_value(request):
    cart_count = get_cart_count(request)
    return JsonResponse({"success": True, "cart_count": cart_count})


@require_POST
def update_cart_item(request):
    if not request.headers.get("x-requested-with") == "XMLHttpRequest":
        return JsonResponse({"error": "Invalid request"}, status=400)

    try:
        data = json.loads(request.body)
        product_id = data.get("id")
        action = data.get("action")

        if request.user.is_authenticated:
            cart_item = get_object_or_404(
                CartItem, user=request.user, product__id=product_id
            )
        else:
            session_key = get_session_key(request)
            cart_item = get_object_or_404(
                CartItem, session_key=session_key, product__id=product_id
            )

        if action == "increase":
            cart_item.quantity += 1
        elif action == "decrease":
            if cart_item.quantity > 1:
                cart_item.quantity -= 1
            else:
                cart_item.delete()
                # Get integer count from the helper function
                cart_count = get_cart_count(request)
                return JsonResponse(
                    {"success": True, "cart_count": cart_count, "removed": True}
                )
        cart_item.save()

        # Get integer count from the helper function
        cart_count = get_cart_count(request)
        return JsonResponse({"success": True, "cart_count": cart_count})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@require_POST
def remove_from_cart(request):
    if not request.headers.get("x-requested-with") == "XMLHttpRequest":
        return JsonResponse({"error": "Invalid request"}, status=400)

    try:
        data = json.loads(request.body)
        product_id = data.get("id")

        if request.user.is_authenticated:
            cart_item = get_object_or_404(
                CartItem, user=request.user, product__id=product_id
            )
        else:
            session_key = get_session_key(request)
            cart_item = get_object_or_404(
                CartItem, session_key=session_key, product__id=product_id
            )

        cart_item.delete()
        # Get integer count from the helper function
        cart_count = get_cart_count(request)
        return JsonResponse({"success": True, "cart_count": cart_count})
    except Exception as e:
        return JsonResponse({"error": str(e)}, status=500)


@login_required(login_url="store:login")
@require_POST
def process_order(request):
    # This view would be called by the checkout form submission
    # The logic is already integrated into the checkout view for simplicity.
    # If you want a separate API endpoint for order processing, you would
    # move the order creation logic from checkout view here.
    return JsonResponse(
        {"success": False, "message": "This endpoint is handled by the checkout view."}
    )
