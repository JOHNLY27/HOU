from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import (
    Category, Subcategory, Product, ProductColor, ProductSize, ProductImage, Address,
    Cart, CartItem, Order, OrderShippingAddress, OrderItem, Wishlist, Review, PromoCode
)

User = get_user_model()


# ─── AUTH ────────────────────────────────────────────────────────────────

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=6)
    password2 = serializers.CharField(write_only=True)

    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'password', 'password2')

    def validate(self, data):
        if data['password'] != data['password2']:
            raise serializers.ValidationError({'password2': 'Passwords do not match.'})
        if User.objects.filter(email=data.get('email', '')).exists():
            raise serializers.ValidationError({'email': 'Email already registered.'})
        return data

    def create(self, validated_data):
        validated_data.pop('password2')
        user = User.objects.create_user(**validated_data)
        Cart.objects.create(user=user)
        return user


class UserSerializer(serializers.ModelSerializer):
    class Meta:
        model = User
        fields = ('id', 'username', 'email', 'first_name', 'last_name', 'phone', 'avatar', 'is_admin_user', 'date_joined')
        read_only_fields = ('id', 'date_joined', 'is_admin_user')


# ─── PRODUCTS ────────────────────────────────────────────────────────────

class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ('id', 'image_url', 'alt_text', 'is_primary', 'sort_order')


class ProductColorSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductColor
        fields = ('id', 'color_name', 'hex_code', 'image_url')


class ProductSizeSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductSize
        fields = ('id', 'size_name')


class CategorySerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ('id', 'name', 'slug', 'image_url', 'description', 'product_count')

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class ProductListSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.SerializerMethodField()
    primary_image = serializers.SerializerMethodField()
    colors = ProductColorSerializer(many=True, read_only=True)
    sizes = ProductSizeSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'short_description', 'price', 'compare_price',
            'category', 'category_name', 'subcategory', 'subcategory_name', 'material', 'stock', 'is_featured',
            'rating', 'review_count', 'primary_image', 'colors', 'sizes'
        )

    def get_subcategory_name(self, obj):
        return obj.subcategory.name if obj.subcategory else ''

    def get_primary_image(self, obj):
        img = obj.images.filter(is_primary=True).first() or obj.images.first()
        return img.image_url if img else ''


class ProductDetailSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    category_name = serializers.CharField(source='category.name', read_only=True)
    subcategory_name = serializers.SerializerMethodField()
    reviews = serializers.SerializerMethodField()
    colors = ProductColorSerializer(many=True, read_only=True)
    sizes = ProductSizeSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = (
            'id', 'name', 'slug', 'description', 'short_description', 'price',
            'compare_price', 'category', 'category_name', 'subcategory', 'subcategory_name', 'material',
            'colors', 'sizes', 'stock', 'is_featured', 'is_active',
            'rating', 'review_count', 'images', 'reviews', 'created_at'
        )

    def get_subcategory_name(self, obj):
        return obj.subcategory.name if obj.subcategory else ''

    def get_reviews(self, obj):
        reviews = obj.reviews.all()[:5]
        return ReviewSerializer(reviews, many=True).data


class ProductAdminSerializer(serializers.ModelSerializer):
    images = ProductImageSerializer(many=True, read_only=True)
    image_urls = serializers.ListField(
        child=serializers.URLField(), write_only=True, required=False
    )

    class Meta:
        model = Product
        fields = '__all__'

    def create(self, validated_data):
        image_urls = validated_data.pop('image_urls', [])
        product = Product.objects.create(**validated_data)
        for i, url in enumerate(image_urls):
            ProductImage.objects.create(
                product=product,
                image_url=url,
                is_primary=(i == 0),
                sort_order=i
            )
        return product

    def update(self, instance, validated_data):
        image_urls = validated_data.pop('image_urls', None)
        for attr, value in validated_data.items():
            setattr(instance, attr, value)
        instance.save()
        if image_urls is not None:
            instance.images.all().delete()
            for i, url in enumerate(image_urls):
                ProductImage.objects.create(
                    product=instance,
                    image_url=url,
                    is_primary=(i == 0),
                    sort_order=i
                )
        return instance


# ─── CART ────────────────────────────────────────────────────────────────

class CartItemSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source='product.name', read_only=True)
    product_price = serializers.DecimalField(source='product.price', max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.SerializerMethodField()
    product_material = serializers.CharField(source='product.material', read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    color_variant_name = serializers.CharField(source='color_variant.color_name', read_only=True, allow_null=True)
    size_variant_name = serializers.CharField(source='size_variant.size_name', read_only=True, allow_null=True)

    class Meta:
        model = CartItem
        fields = (
            'id', 'product', 'product_name', 'product_price', 'product_image',
            'product_material', 'product_slug', 'quantity', 'color_variant', 'color_variant_name', 
            'size_variant', 'size_variant_name', 'subtotal'
        )

    def get_product_image(self, obj):
        img = obj.product.images.filter(is_primary=True).first() or obj.product.images.first()
        return img.image_url if img else ''


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    item_count = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ('id', 'items', 'total', 'item_count')


# ─── ORDERS ──────────────────────────────────────────────────────────────

class OrderItemSerializer(serializers.ModelSerializer):
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_slug = serializers.CharField(source='product.slug', read_only=True)

    class Meta:
        model = OrderItem
        fields = (
            'id', 'product', 'product_name', 'product_image', 'product_slug',
            'quantity', 'price', 'color_variant', 'size_variant', 'subtotal'
        )


class OrderShippingAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderShippingAddress
        fields = ('first_name', 'last_name', 'address_line', 'city', 'state', 'postal_code', 'country')


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    shipping_address_detail = OrderShippingAddressSerializer(read_only=True)

    class Meta:
        model = Order
        fields = (
            'id', 'order_number', 'status', 'subtotal', 'shipping_cost',
            'tax', 'total', 'shipping_address_detail', 'payment_method',
            'promo_code', 'notes', 'items', 'created_at', 'updated_at'
        )
        read_only_fields = ('order_number', 'subtotal', 'tax', 'total', 'created_at', 'updated_at')


class OrderCreateSerializer(serializers.Serializer):
    shipping_address_id = serializers.IntegerField(required=False)
    shipping_address = serializers.DictField(required=False)
    payment_method = serializers.CharField(default='credit_card')
    promo_code = serializers.CharField(required=False, allow_blank=True, allow_null=True, default='')
    notes = serializers.CharField(required=False, allow_blank=True, default='')

    def validate(self, data):
        if not data.get('shipping_address_id') and not data.get('shipping_address'):
            raise serializers.ValidationError('Shipping address is required.')
        return data


# ─── ADDRESS ─────────────────────────────────────────────────────────────

class AddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = Address
        fields = (
            'id', 'label', 'first_name', 'last_name', 'address_line',
            'city', 'state', 'postal_code', 'country', 'is_default'
        )


# ─── WISHLIST ────────────────────────────────────────────────────────────

class WishlistSerializer(serializers.ModelSerializer):
    product_detail = ProductListSerializer(source='product', read_only=True)

    class Meta:
        model = Wishlist
        fields = ('id', 'product', 'product_detail', 'created_at')


# ─── REVIEWS ─────────────────────────────────────────────────────────────

class ReviewSerializer(serializers.ModelSerializer):
    username = serializers.CharField(source='user.username', read_only=True)
    user_avatar = serializers.CharField(source='user.avatar', read_only=True)

    class Meta:
        model = Review
        fields = ('id', 'user', 'username', 'user_avatar', 'product', 'rating', 'comment', 'created_at')
        read_only_fields = ('id', 'user', 'product', 'created_at')

class PromoCodeSerializer(serializers.ModelSerializer):
    class Meta:
        model = PromoCode
        fields = ('id', 'code', 'discount_percentage', 'is_active')
