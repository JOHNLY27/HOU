from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from api.models import Category, Product, ProductImage, ProductColor, Cart, Address, Order, OrderItem, OrderShippingAddress
from decimal import Decimal

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed database with initial data for House of Us'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # Create admin user
        admin, created = User.objects.get_or_create(
            username='admin',
            defaults={
                'email': 'admin@houseofus.com',
                'first_name': 'Julian',
                'last_name': 'Vane',
                'is_staff': True,
                'is_superuser': True,
                'is_admin_user': True,
            }
        )
        if created:
            admin.set_password('admin123')
            admin.save()
            self.stdout.write(self.style.SUCCESS('Admin user created (admin / admin123)'))

        # Create test customer
        customer, created = User.objects.get_or_create(
            username='remitarjohnlydrick',
            defaults={
                'email': 'remitarjohnlydrick@gmail.com',
                'first_name': 'John Lydrick',
                'last_name': 'Remitar',
                'phone': '+1 (212) 555-0198',
            }
        )
        if created:
            customer.set_password('password123')
            customer.save()
            Cart.objects.get_or_create(user=customer)
            # Add address
            Address.objects.create(
                user=customer, label='Primary', first_name='John Lydrick',
                last_name='Remitar', address_line='412 W 12th St, Apt 4B',
                city='New York', state='NY', postal_code='10014',
                country='United States', is_default=True
            )
            Address.objects.create(
                user=customer, label='Studio', first_name='John Lydrick',
                last_name='Remitar', address_line='88 Hudson Yards, Floor 22',
                city='New York', state='NY', postal_code='10001',
                country='United States'
            )
            self.stdout.write(self.style.SUCCESS('Customer user created (remitarjohnlydrick / password123)'))

        # Categories
        categories_data = [
            {'name': 'Lounge', 'slug': 'lounge', 'description': 'Sofas, armchairs, daybed — pieces for unwinding.',
             'image_url': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'},
            {'name': 'Dining', 'slug': 'dining', 'description': 'Tables, chairs, and sideboards for gathering.',
             'image_url': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'},
            {'name': 'Bedroom', 'slug': 'bedroom', 'description': 'Beds, nightstands, and dressers for sanctuary spaces.',
             'image_url': 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80'},
            {'name': 'Lighting', 'slug': 'lighting', 'description': 'Floor lamps, pendants, and sculptural light.'},
            {'name': 'Textiles', 'slug': 'textiles', 'description': 'Throws, cushions, and natural fabrics.'},
        ]
        categories = {}
        for cd in categories_data:
            cat, _ = Category.objects.get_or_create(slug=cd['slug'], defaults=cd)
            categories[cd['slug']] = cat

        # Products
        products_data = [
            {
                'name': 'Aurelia Dining Chair', 'slug': 'aurelia-dining-chair',
                'description': 'A study in refined simplicity, the Aurelia features hand-carved solid white oak with organic flowing lines.',
                'short_description': 'Solid White Oak',
                'price': Decimal('850.00'), 'category': categories['dining'],
                'material': 'Oak', 'stock': 24, 'is_featured': True,
                'rating': Decimal('4.50'), 'review_count': 12,
                'color_variants': [{'name': 'Natural Oak', 'hex': '#d2b48c'}, {'name': 'Charcoal', 'hex': '#4f5d4a'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Luna Travertine Table', 'slug': 'luna-travertine-table',
                'description': 'Honed Italian travertine shaped into a sculptural coffee table that anchors any living space.',
                'short_description': 'Honed Italian Stone',
                'price': Decimal('2400.00'), 'category': categories['lounge'],
                'material': 'Marble', 'stock': 8, 'is_featured': True,
                'rating': Decimal('4.80'), 'review_count': 6,
                'color_variants': [{'name': 'Ivory', 'hex': '#f5f5dc'}, {'name': 'Warm Grey', 'hex': '#bab2a9'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Kanso Lounge', 'slug': 'kanso-lounge',
                'description': 'Inspired by Japanese minimalism. The Kanso features a deep seat and low-slung frame clad in charcoal wool blend.',
                'short_description': 'Charcoal Wool Blend',
                'price': Decimal('1950.00'), 'category': categories['lounge'],
                'material': 'Wool', 'stock': 12, 'is_featured': True,
                'rating': Decimal('4.70'), 'review_count': 18,
                'color_variants': [{'name': 'Charcoal', 'hex': '#4f5d4a'}, {'name': 'Oat', 'hex': '#d2b48c'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Omen Side Table', 'slug': 'omen-side-table',
                'description': 'A sculptural side table carved from a single block of black walnut with hand-oiled finish.',
                'short_description': 'Black Walnut',
                'price': Decimal('620.00'), 'category': categories['lounge'],
                'material': 'Walnut', 'stock': 30, 'is_featured': True,
                'rating': Decimal('4.90'), 'review_count': 24,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Aura Lounge Sofa', 'slug': 'aura-lounge-sofa',
                'description': 'The centerpiece of any room. Wide proportions and deep cushions wrapped in textured earth tones invite long afternoons.',
                'short_description': 'Textured Earth Linen',
                'price': Decimal('4200.00'), 'category': categories['lounge'],
                'material': 'Linen', 'stock': 6, 'is_featured': False,
                'rating': Decimal('4.00'), 'review_count': 12,
                'color_variants': [{'name': 'Earth', 'hex': '#bab2a9'}, {'name': 'Cream', 'hex': '#f5f5dc'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Solace Occasional Chair', 'slug': 'solace-occasional-chair',
                'description': 'An occasional chair with velvet upholstery and slender brass legs. Perfect as an accent piece.',
                'short_description': 'Moss Velvet',
                'price': Decimal('1850.00'), 'category': categories['lounge'],
                'material': 'Velvet', 'stock': 15, 'is_featured': False,
                'rating': Decimal('5.00'), 'review_count': 48,
                'color_variants': [{'name': 'Moss', 'hex': '#4f5d4a'}, {'name': 'Sand', 'hex': '#d2b48c'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Horizon Walnut Table', 'slug': 'horizon-walnut-table',
                'description': 'A warm walnut dining table with clean lines and a live-edge detail.',
                'short_description': 'American Walnut',
                'price': Decimal('2100.00'), 'category': categories['dining'],
                'material': 'Walnut', 'stock': 10, 'is_featured': False,
                'rating': Decimal('4.00'), 'review_count': 8,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Ethos Modular Shelf', 'slug': 'ethos-modular-shelf',
                'description': 'A modular shelving system in brushed oak. Infinitely configurable and endlessly beautiful.',
                'short_description': 'Brushed Oak',
                'price': Decimal('3400.00'), 'category': categories['lounge'],
                'material': 'Oak', 'stock': 5, 'is_featured': False,
                'rating': Decimal('5.00'), 'review_count': 22,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Pause Linen Daybed', 'slug': 'pause-linen-daybed',
                'description': 'A daybed for the modern sanctuary. Wrapped in natural linen with a floating oak frame.',
                'short_description': 'Natural Linen / Oak',
                'price': Decimal('2800.00'), 'category': categories['bedroom'],
                'material': 'Linen', 'stock': 9, 'is_featured': False,
                'rating': Decimal('4.00'), 'review_count': 31,
                'color_variants': [{'name': 'Natural', 'hex': '#f5f5dc'}, {'name': 'Cloud', 'hex': '#e8e8e8'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Mono Sideboard', 'slug': 'mono-sideboard',
                'description': 'A statement sideboard in darkened oak with brass hardware and soft-close drawers.',
                'short_description': 'Darkened Oak',
                'price': Decimal('5600.00'), 'category': categories['dining'],
                'material': 'Oak', 'stock': 3, 'is_featured': False,
                'rating': Decimal('5.00'), 'review_count': 5,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Duo Travertine Tables', 'slug': 'duo-travertine-tables',
                'description': 'A nested pair of travertine side tables. Organic shapes that complement each other.',
                'short_description': 'Natural Travertine',
                'price': Decimal('1200.00'), 'category': categories['lounge'],
                'material': 'Marble', 'stock': 18, 'is_featured': False,
                'rating': Decimal('4.00'), 'review_count': 19,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Beacon Floor Lamp', 'slug': 'beacon-floor-lamp',
                'description': 'A sculptural floor lamp in brushed brass with a linen drum shade.',
                'short_description': 'Brushed Brass / Linen',
                'price': Decimal('850.00'), 'category': categories['lighting'],
                'material': 'Brass', 'stock': 40, 'is_featured': False,
                'rating': Decimal('5.00'), 'review_count': 54,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Velvet Arc Sofa', 'slug': 'velvet-arc-sofa',
                'description': 'A study in gentle geometry and organic form. The Arc Sofa features hand-finished velvet upholstery and a seamless curved silhouette that invites conversation and repose.',
                'short_description': 'Italian Velvet',
                'price': Decimal('3450.00'), 'category': categories['lounge'],
                'material': 'Velvet', 'stock': 7, 'is_featured': False,
                'rating': Decimal('4.60'), 'review_count': 32,
                'color_variants': [
                    {'name': 'Cream', 'hex': '#f5f5dc'},
                    {'name': 'Sand', 'hex': '#d2b48c'},
                    {'name': 'Moss', 'hex': '#4f5d4a'}
                ],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Mesa Side Table', 'slug': 'mesa-side-table',
                'description': 'A sleek side table with a walnut frame and travertine top.',
                'short_description': 'Walnut / Travertine',
                'price': Decimal('890.00'), 'category': categories['lounge'],
                'material': 'Walnut', 'stock': 20, 'is_featured': False,
                'rating': Decimal('4.30'), 'review_count': 15,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Nordic Wool Throw', 'slug': 'nordic-wool-throw',
                'description': 'A generously sized throw blanket in sustainably sourced merino wool.',
                'short_description': 'Merino Wool',
                'price': Decimal('220.00'), 'category': categories['textiles'],
                'material': 'Wool', 'stock': 50, 'is_featured': False,
                'rating': Decimal('4.80'), 'review_count': 42,
                'color_variants': [{'name': 'Oat', 'hex': '#d2b48c'}, {'name': 'Charcoal', 'hex': '#4f5d4a'}],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
            {
                'name': 'Stelo Floor Lamp', 'slug': 'stelo-floor-lamp',
                'description': 'A minimalist adjustable floor lamp in matte black with a warm LED.',
                'short_description': 'Matte Black Steel',
                'price': Decimal('1150.00'), 'category': categories['lighting'],
                'material': 'Steel', 'stock': 22, 'is_featured': False,
                'rating': Decimal('4.50'), 'review_count': 28,
                'color_variants': [],
                'images': [
                    'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80',
                ],
            },
        ]

        for pd in products_data:
            images = pd.pop('images', [])
            colors = pd.pop('color_variants', [])
            product, created = Product.objects.get_or_create(
                slug=pd['slug'],
                defaults=pd
            )
            if created:
                for i, url in enumerate(images):
                    ProductImage.objects.create(
                        product=product, image_url=url,
                        alt_text=product.name, is_primary=(i == 0),
                        sort_order=i
                    )
                for cv in colors:
                    ProductColor.objects.create(
                        product=product, color_name=cv['name'],
                        hex_code=cv.get('hex', '#FFFFFF')
                    )

        # Create sample orders for the customer
        if customer and Order.objects.filter(user=customer).count() == 0:
            products = list(Product.objects.all()[:3])
            if products:
                order1 = Order.objects.create(
                    user=customer, status='delivered',
                    subtotal=Decimal('1240.00'), tax=Decimal('99.20'),
                    total=Decimal('1339.20')
                )
                OrderShippingAddress.objects.create(
                    order=order1, first_name='John Lydrick', last_name='Remitar',
                    address_line='412 W 12th St, Apt 4B',
                    city='New York', state='NY', postal_code='10014'
                )
                OrderItem.objects.create(
                    order=order1, product=products[0],
                    product_name=products[0].name,
                    product_image=products[0].images.first().image_url if products[0].images.exists() else '',
                    quantity=1, price=products[0].price
                )

                order2 = Order.objects.create(
                    user=customer, status='shipped',
                    subtotal=Decimal('2400.00'), tax=Decimal('192.00'),
                    total=Decimal('2592.00')
                )
                OrderShippingAddress.objects.create(
                    order=order2, first_name='John Lydrick', last_name='Remitar',
                    address_line='412 W 12th St, Apt 4B',
                    city='New York', state='NY', postal_code='10014'
                )
                OrderItem.objects.create(
                    order=order2, product=products[1],
                    product_name=products[1].name,
                    product_image=products[1].images.first().image_url if products[1].images.exists() else '',
                    quantity=1, price=products[1].price
                )

                order3 = Order.objects.create(
                    user=customer, status='pending',
                    subtotal=Decimal('1950.00'), tax=Decimal('156.00'),
                    total=Decimal('2106.00')
                )
                OrderShippingAddress.objects.create(
                    order=order3, first_name='John Lydrick', last_name='Remitar',
                    address_line='88 Hudson Yards, Floor 22',
                    city='New York', state='NY', postal_code='10001'
                )
                OrderItem.objects.create(
                    order=order3, product=products[2],
                    product_name=products[2].name,
                    product_image=products[2].images.first().image_url if products[2].images.exists() else '',
                    quantity=1, price=products[2].price
                )

        self.stdout.write(self.style.SUCCESS('Database seeded successfully!'))
        self.stdout.write(f'  Products: {Product.objects.count()}')
        self.stdout.write(f'  Categories: {Category.objects.count()}')
        self.stdout.write(f'  Users: {User.objects.count()}')
