from rest_framework import generics, status, permissions, filters
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import get_user_model
from django.db.models import Sum, Count, Q
from django.utils import timezone
from decimal import Decimal

from .models import (
    Category, Product, ProductColor, ProductSize, ProductImage, Address,
    Cart, CartItem, Order, OrderShippingAddress, OrderItem, Wishlist, Review, PromoCode
)
from .serializers import (
    RegisterSerializer, UserSerializer, CategorySerializer,
    ProductListSerializer, ProductDetailSerializer, ProductAdminSerializer,
    CartSerializer, CartItemSerializer,
    OrderSerializer, OrderCreateSerializer, OrderItemSerializer,
    AddressSerializer, WishlistSerializer, ReviewSerializer, PromoCodeSerializer
)

User = get_user_model()


# ─── AUTH VIEWS ──────────────────────────────────────────────────────────

class RegisterView(generics.CreateAPIView):
    queryset = User.objects.all()
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        refresh = RefreshToken.for_user(user)
        return Response({
            'user': UserSerializer(user).data,
            'tokens': {
                'access': str(refresh.access_token),
                'refresh': str(refresh),
            }
        }, status=status.HTTP_201_CREATED)


class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_object(self):
        return self.request.user


# ─── CATEGORY VIEWS ─────────────────────────────────────────────────────

class CategoryListView(generics.ListAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


# ─── PRODUCT VIEWS ──────────────────────────────────────────────────────

class ProductListView(generics.ListAPIView):
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]

    def get_queryset(self):
        queryset = Product.objects.filter(is_active=True)
        category = self.request.query_params.get('category')
        subcategory = self.request.query_params.get('subcategory')
        search = self.request.query_params.get('search')
        material = self.request.query_params.get('material')
        min_price = self.request.query_params.get('min_price')
        max_price = self.request.query_params.get('max_price')
        featured = self.request.query_params.get('featured')
        sort = self.request.query_params.get('sort', '-created_at')

        if category:
            queryset = queryset.filter(category__slug=category)
        if subcategory:
            queryset = queryset.filter(subcategory__name__iexact=subcategory)
        if search:
            queryset = queryset.filter(
                Q(name__icontains=search) | Q(description__icontains=search)
            )
        if material:
            queryset = queryset.filter(material__icontains=material)
        if min_price:
            queryset = queryset.filter(price__gte=min_price)
        if max_price:
            queryset = queryset.filter(price__lte=max_price)
        if featured:
            queryset = queryset.filter(is_featured=True)

        valid_sorts = {
            'price_asc': 'price',
            'price_desc': '-price',
            'newest': '-created_at',
            'name': 'name',
            'rating': '-rating',
        }
        queryset = queryset.order_by(valid_sorts.get(sort, '-created_at'))
        return queryset


class SubcategoryListView(APIView):
    """Return distinct subcategories, optionally filtered by category slug."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        category_slug = request.query_params.get('category')
        from api.models import Subcategory
        qs = Subcategory.objects.all()
        if category_slug:
            qs = qs.filter(category__slug=category_slug)
        subcategories = list(
            qs.values_list('name', flat=True)
            .distinct()
            .order_by('name')
        )
        return Response([name for name in subcategories if name])


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.filter(is_active=True)
    serializer_class = ProductDetailSerializer
    permission_classes = [permissions.AllowAny]
    lookup_field = 'slug'


class FeaturedProductsView(generics.ListAPIView):
    queryset = Product.objects.filter(is_active=True, is_featured=True)[:8]
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


class RelatedProductsView(generics.ListAPIView):
    serializer_class = ProductListSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None

    def get_queryset(self):
        slug = self.kwargs.get('slug')
        try:
            product = Product.objects.get(slug=slug)
            return Product.objects.filter(
                category=product.category, is_active=True
            ).exclude(id=product.id)[:4]
        except Product.DoesNotExist:
            return Product.objects.none()


# ─── CART VIEWS ──────────────────────────────────────────────────────────

class CartView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        serializer = CartSerializer(cart)
        return Response(serializer.data)


class CartItemAddView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        cart, _ = Cart.objects.get_or_create(user=request.user)
        product_id = request.data.get('product')
        quantity = int(request.data.get('quantity', 1))
        color_variant_id = request.data.get('color_variant')
        size_variant_id = request.data.get('size_variant')

        try:
            product = Product.objects.get(id=product_id, is_active=True)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=404)

        color_variant = None
        if color_variant_id:
            try:
                color_variant = ProductColor.objects.get(id=color_variant_id, product=product)
            except ProductColor.DoesNotExist:
                return Response({'error': 'Invalid color variant'}, status=400)

        size_variant = None
        if size_variant_id:
            try:
                size_variant = ProductSize.objects.get(id=size_variant_id, product=product)
            except ProductSize.DoesNotExist:
                return Response({'error': 'Invalid size variant'}, status=400)

        item, created = CartItem.objects.get_or_create(
            cart=cart, product=product, color_variant=color_variant, size_variant=size_variant,
            defaults={'quantity': quantity}
        )
        if not created:
            item.quantity += quantity
            item.save()

        return Response(CartSerializer(cart).data, status=status.HTTP_200_OK)


class CartItemUpdateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def patch(self, request, pk):
        try:
            item = CartItem.objects.get(pk=pk, cart__user=request.user)
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=404)

        quantity = request.data.get('quantity')
        if quantity is not None:
            if int(quantity) <= 0:
                item.delete()
            else:
                item.quantity = int(quantity)
                item.save()

        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)

    def delete(self, request, pk):
        try:
            item = CartItem.objects.get(pk=pk, cart__user=request.user)
            item.delete()
        except CartItem.DoesNotExist:
            return Response({'error': 'Item not found'}, status=404)

        cart = Cart.objects.get(user=request.user)
        return Response(CartSerializer(cart).data)


# ─── ORDER VIEWS ─────────────────────────────────────────────────────────

class OrderListView(generics.ListAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        qs = Order.objects.filter(user=self.request.user)
        status_filter = self.request.query_params.get('status')
        if status_filter:
            qs = qs.filter(status=status_filter)
        return qs


class OrderDetailView(generics.RetrieveAPIView):
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Order.objects.filter(user=self.request.user)


class OrderCreateView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        serializer = OrderCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            try:
                cart = Cart.objects.get(user=request.user)
            except Cart.DoesNotExist:
                return Response({'error': 'Cart is empty'}, status=400)

            items = cart.items.all()
            if not items.exists():
                return Response({'error': 'Cart is empty'}, status=400)

            # Build shipping address
            if serializer.validated_data.get('shipping_address_id'):
                try:
                    addr = Address.objects.get(
                        id=serializer.validated_data['shipping_address_id'],
                        user=request.user
                    )
                    shipping_address = {
                        'first_name': addr.first_name,
                        'last_name': addr.last_name,
                        'address_line': addr.address_line,
                        'city': addr.city,
                        'state': addr.state,
                        'postal_code': addr.postal_code,
                        'country': addr.country,
                    }
                except Address.DoesNotExist:
                    return Response({'error': 'Address not found'}, status=404)
            else:
                shipping_address = serializer.validated_data.get('shipping_address', {})

            subtotal = cart.total
            promo_val = serializer.validated_data.get('promo_code')
            promo_code_str = (promo_val or '').strip().upper()
            discount = Decimal('0.00')
            
            if promo_code_str:
                try:
                    promo = PromoCode.objects.get(code=promo_code_str, is_active=True)
                    discount = subtotal * (promo.discount_percentage / Decimal('100.00'))
                except PromoCode.DoesNotExist:
                    pass
                    
            subtotal_after_discount = subtotal - discount
            tax = subtotal_after_discount * Decimal('0.08')
            shipping_cost = Decimal('0.00') if subtotal_after_discount >= 1000 else Decimal('45.00')
            total = subtotal_after_discount + tax + shipping_cost

            order = Order.objects.create(
                user=request.user,
                subtotal=subtotal,
                shipping_cost=shipping_cost,
                tax=tax,
                total=total,
                payment_method=serializer.validated_data.get('payment_method', 'credit_card'),
                promo_code=promo_code_str,
                notes=serializer.validated_data.get('notes', ''),
            )

            OrderShippingAddress.objects.create(
                order=order,
                first_name=shipping_address.get('first_name', ''),
                last_name=shipping_address.get('last_name', ''),
                address_line=shipping_address.get('address_line', ''),
                city=shipping_address.get('city', ''),
                state=shipping_address.get('state', ''),
                postal_code=shipping_address.get('postal_code', ''),
                country=shipping_address.get('country', 'United States')
            )

            for item in items:
                if not item.product:
                    continue
                img = item.product.images.filter(is_primary=True).first() or item.product.images.first()
                OrderItem.objects.create(
                    order=order,
                    product=item.product,
                    product_name=item.product.name,
                    product_image=img.image_url if img else '',
                    quantity=item.quantity,
                    price=item.product.price,
                    color_variant=item.color_variant.color_name if item.color_variant else '',
                    size_variant=item.size_variant.size_name if item.size_variant else '',
                )

            # Clear cart
            cart.items.all().delete()

            return Response(OrderSerializer(order).data, status=status.HTTP_201_CREATED)
        except Exception as e:
            return Response({'error': str(e)}, status=500)


class ValidatePromoCodeView(APIView):
    def post(self, request):
        code = request.data.get('code', '').strip().upper()
        if not code:
            return Response({'error': 'Code is required'}, status=400)
        
        try:
            promo = PromoCode.objects.get(code=code, is_active=True)
            return Response({
                'code': promo.code,
                'discount_percentage': promo.discount_percentage
            })
        except PromoCode.DoesNotExist:
            return Response({'error': 'Invalid or inactive promo code'}, status=404)

class PublicPromoCodeListView(generics.ListAPIView):
    queryset = PromoCode.objects.filter(is_active=True)
    serializer_class = PromoCodeSerializer
    permission_classes = [permissions.AllowAny]
    pagination_class = None


# ─── ADDRESS VIEWS ───────────────────────────────────────────────────────

class AddressListCreateView(generics.ListCreateAPIView):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)

    def perform_create(self, serializer):
        # If this is default, unset others
        if serializer.validated_data.get('is_default'):
            Address.objects.filter(user=self.request.user).update(is_default=False)
        serializer.save(user=self.request.user)


class AddressDetailView(generics.RetrieveUpdateDestroyAPIView):
    serializer_class = AddressSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return Address.objects.filter(user=self.request.user)


# ─── WISHLIST VIEWS ──────────────────────────────────────────────────────

class WishlistView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        items = Wishlist.objects.filter(user=request.user)
        serializer = WishlistSerializer(items, many=True)
        return Response(serializer.data)

    def post(self, request):
        product_id = request.data.get('product')
        try:
            product = Product.objects.get(id=product_id)
        except Product.DoesNotExist:
            return Response({'error': 'Product not found'}, status=404)

        item, created = Wishlist.objects.get_or_create(user=request.user, product=product)
        if not created:
            item.delete()
            return Response({'status': 'removed'})
        return Response({'status': 'added'}, status=201)


# ─── REVIEW VIEWS ────────────────────────────────────────────────────────

class ReviewListCreateView(generics.ListCreateAPIView):
    serializer_class = ReviewSerializer

    def get_permissions(self):
        if self.request.method == 'GET':
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def get_queryset(self):
        product_slug = self.kwargs.get('slug')
        return Review.objects.filter(product__slug=product_slug)

    def perform_create(self, serializer):
        product_slug = self.kwargs.get('slug')
        product = Product.objects.get(slug=product_slug)
        serializer.save(user=self.request.user, product=product)
        # Update product rating
        from django.db.models import Avg
        reviews = Review.objects.filter(product=product)
        stats = reviews.aggregate(avg=Avg('rating'), count=Count('id'))
        product.review_count = stats['count'] or 0
        product.rating = stats['avg'] or 5.0
        product.save()


# ─── ADMIN VIEWS ─────────────────────────────────────────────────────────

class IsAdminUser(permissions.BasePermission):
    def has_permission(self, request, view):
        return request.user.is_authenticated and (request.user.is_admin_user or request.user.is_staff)


class AdminDashboardView(APIView):
    permission_classes = [IsAdminUser]

    def get(self, request):
        today = timezone.now()
        month_start = today.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

        total_sales_data = Order.objects.exclude(status='cancelled').aggregate(total=Sum('total'))
        total_orders = Order.objects.exclude(status='cancelled').count()
        new_customers = User.objects.filter(date_joined__gte=month_start).count()
        pending_orders = Order.objects.filter(status='pending').count()

        recent_orders = Order.objects.all()[:10]

        return Response({
            'total_sales': float(total_sales_data['total'] or 0),
            'total_orders': total_orders,
            'new_customers': new_customers,
            'pending_orders': pending_orders,
            'recent_orders': OrderSerializer(recent_orders, many=True).data,
        })


class AdminProductListView(generics.ListCreateAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductAdminSerializer
    permission_classes = [IsAdminUser]


class AdminProductDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Product.objects.all()
    serializer_class = ProductAdminSerializer
    permission_classes = [IsAdminUser]


class AdminOrderListView(generics.ListAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]


class AdminOrderUpdateView(generics.UpdateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderSerializer
    permission_classes = [IsAdminUser]

    def partial_update(self, request, *args, **kwargs):
        order = self.get_object()
        new_status = request.data.get('status')
        if new_status and new_status in dict(Order.STATUS_CHOICES):
            order.status = new_status
            order.save()
            return Response(OrderSerializer(order).data)
        return Response({'error': 'Invalid status'}, status=400)


class AdminCustomerListView(generics.ListAPIView):
    queryset = User.objects.all().order_by('-date_joined')
    serializer_class = UserSerializer
    permission_classes = [IsAdminUser]

class AdminCategoryListView(generics.ListCreateAPIView):
    queryset = Category.objects.all()
    serializer_class = CategorySerializer
    permission_classes = [IsAdminUser]

class AdminPromoCodeListView(generics.ListCreateAPIView):
    queryset = PromoCode.objects.all()
    serializer_class = PromoCodeSerializer
    permission_classes = [IsAdminUser]

class AdminPromoCodeDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = PromoCode.objects.all()
    serializer_class = PromoCodeSerializer
    permission_classes = [IsAdminUser]

class AdminReviewListView(generics.ListAPIView):
    queryset = Review.objects.all().order_by('-created_at')
    serializer_class = ReviewSerializer
    permission_classes = [IsAdminUser]
