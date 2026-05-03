from django.urls import path
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView
from . import views

urlpatterns = [
    # Auth
    path('auth/register/', views.RegisterView.as_view(), name='register'),
    path('auth/login/', TokenObtainPairView.as_view(), name='login'),
    path('auth/refresh/', TokenRefreshView.as_view(), name='token-refresh'),
    path('auth/profile/', views.ProfileView.as_view(), name='profile'),

    # Categories
    path('categories/', views.CategoryListView.as_view(), name='category-list'),

    # Products
    path('products/', views.ProductListView.as_view(), name='product-list'),
    path('products/subcategories/', views.SubcategoryListView.as_view(), name='subcategory-list'),
    path('products/featured/', views.FeaturedProductsView.as_view(), name='featured-products'),
    path('products/promo/validate/', views.ValidatePromoCodeView.as_view(), name='promo-validate'),
    path('products/<slug:slug>/', views.ProductDetailView.as_view(), name='product-detail'),
    path('products/<slug:slug>/related/', views.RelatedProductsView.as_view(), name='product-related'),
    path('products/<slug:slug>/reviews/', views.ReviewListCreateView.as_view(), name='product-reviews'),
    path('promo-codes/', views.PublicPromoCodeListView.as_view(), name='promo-codes-list'),

    # Cart
    path('cart/', views.CartView.as_view(), name='cart'),
    path('cart/add/', views.CartItemAddView.as_view(), name='cart-add'),
    path('cart/items/<int:pk>/', views.CartItemUpdateView.as_view(), name='cart-item-update'),

    # Orders
    path('orders/', views.OrderListView.as_view(), name='order-list'),
    path('orders/create/', views.OrderCreateView.as_view(), name='order-create'),
    path('orders/<int:pk>/', views.OrderDetailView.as_view(), name='order-detail'),

    # Addresses
    path('addresses/', views.AddressListCreateView.as_view(), name='address-list'),
    path('addresses/<int:pk>/', views.AddressDetailView.as_view(), name='address-detail'),

    # Wishlist
    path('wishlist/', views.WishlistView.as_view(), name='wishlist'),

    # Admin
    path('admin/dashboard/', views.AdminDashboardView.as_view(), name='admin-dashboard'),
    path('admin/products/', views.AdminProductListView.as_view(), name='admin-products'),
    path('admin/products/<int:pk>/', views.AdminProductDetailView.as_view(), name='admin-product-detail'),
    path('admin/orders/', views.AdminOrderListView.as_view(), name='admin-orders'),
    path('admin/orders/<int:pk>/', views.AdminOrderUpdateView.as_view(), name='admin-order-update'),
    path('admin/customers/', views.AdminCustomerListView.as_view(), name='admin-customers'),
    path('admin/categories/', views.AdminCategoryListView.as_view(), name='admin-categories'),
    path('admin/promos/', views.AdminPromoCodeListView.as_view(), name='admin-promos'),
    path('admin/promos/<int:pk>/', views.AdminPromoCodeDetailView.as_view(), name='admin-promo-detail'),
    path('admin/reviews/', views.AdminReviewListView.as_view(), name='admin-reviews'),
]
