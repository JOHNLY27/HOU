import os
import django

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from django.contrib.auth import get_user_model
from api.models import Category, Product, ProductImage, ProductColor, Cart, Order, OrderItem, OrderShippingAddress
from decimal import Decimal

User = get_user_model()

def seed():
    print('Seeding database...')

    # Categories
    categories_data = [
        {'name': 'Lounge', 'slug': 'lounge', 'description': 'Sofas, armchairs, daybed — pieces for unwinding.'},
        {'name': 'Dining', 'slug': 'dining', 'description': 'Tables, chairs, and sideboards for gathering.'},
        {'name': 'Bedroom', 'slug': 'bedroom', 'description': 'Beds, nightstands, and dressers.'},
        {'name': 'Lighting', 'slug': 'lighting', 'description': 'Floor lamps, pendants.'},
        {'name': 'Textiles', 'slug': 'textiles', 'description': 'Throws, cushions.'},
    ]
    categories = {}
    for cd in categories_data:
        cat, _ = Category.objects.get_or_create(slug=cd['slug'], defaults=cd)
        categories[cd['slug']] = cat

    # Products
    products_data = [
        {
            'name': 'Aurelia Dining Chair', 'slug': 'aurelia-dining-chair',
            'price': Decimal('850.00'), 'category': categories['dining'],
            'material': 'Oak', 'stock': 24, 'is_featured': True,
            'rating': Decimal('4.50'), 'review_count': 12,
            'color_variants': [{'name': 'Natural Oak', 'hex': '#d2b48c'}, {'name': 'Charcoal', 'hex': '#4f5d4a'}],
            'images': ['https://lh3.googleusercontent.com/aida-public/AB6AXuCa8jEC_4SIN_oUzvviwCBeDZtEvU3Nxy4NdRHK-F1KFFfCLhDyEqQS4-4UyuLWZAXrG3T5s4vr9avt3uFiyWFyZkiERh_NV9ZdX5o6OS5cy4zcgDgkxXA-_EvmnCie2eyLNMPWUiNH-kTFoYYvaWvoIrO-kqZ6DVDYgYKOUQK1YxElt4VGBrnkFget5Kq3ar7F6wplcJGasDghhYlDk3nc-u6qI1v7VZiVe5736ivdwJLGKRYEQ92yQd9OyY_ppRgHa5Td37j7jg'],
        },
        {
            'name': 'Kanso Lounge', 'slug': 'kanso-lounge',
            'price': Decimal('1950.00'), 'category': categories['lounge'],
            'material': 'Wool', 'stock': 12, 'is_featured': True,
            'rating': Decimal('4.70'), 'review_count': 18,
            'color_variants': [{'name': 'Charcoal', 'hex': '#4f5d4a'}, {'name': 'Oat', 'hex': '#d2b48c'}],
            'images': ['https://lh3.googleusercontent.com/aida-public/AB6AXuDWoZ1207kDYw3G7MwUaYJ3vqgzQG1mz00EGtMNkxCnwmWdRsZqhxHr8kETYLX00FAPMjevQtFDxuOjkV5i6uKe8024NKEKwzJSyWozB4r2wXYbgS6MPh3Q5BHoRIcB7c2LYpDmKC7JqDSDwLkkAeAsjb_Fo-6tQVUW7U8rb7nKErGZwSLiLc7Z-E2Javfi-qf2bpAwsKoGK_kc4ZkHk3bzMqmawkJKjuF9DxfMOpp46NM2vsVwBb3O-rnsIdHmRtQACAUnx3n-LA'],
        },
        {
            'name': 'Pause Linen Daybed', 'slug': 'pause-linen-daybed',
            'price': Decimal('2800.00'), 'category': categories['bedroom'],
            'material': 'Linen', 'stock': 9, 'is_featured': False,
            'rating': Decimal('4.00'), 'review_count': 31,
            'color_variants': [{'name': 'Natural', 'hex': '#f5f5dc'}, {'name': 'Cloud', 'hex': '#e8e8e8'}],
            'images': ['https://lh3.googleusercontent.com/aida-public/AB6AXuDfiSUYnpOdTdrZH89uB6vMqEXfAMz_yCpRDP6eNmp6cHMfc-QnZWFfyMI0TdoIeEQ2jXeFHp0WbuG91XDvjoWheLc_pUWxPodN2qTWtQIGcGQBjqndSgDXE4rO9A27Bw2eoRndn2D8AuYzAul4fjSuyw3-HZQg-aYKP_sHDQtHnCGI9E5SzQ_pDiksDLlVJreobC-JDLSD_NWL3Y-gzot9wl8igr9nhc61K5Oe66YnLR2boZarczdqbX9-_aMWmNKZKWGyqQGVSw'],
        },
        {
            'name': 'Stelo Floor Lamp', 'slug': 'stelo-floor-lamp',
            'price': Decimal('1150.00'), 'category': categories['lighting'],
            'material': 'Steel', 'stock': 22, 'is_featured': False,
            'rating': Decimal('4.50'), 'review_count': 28,
            'color_variants': [],
            'images': ['https://lh3.googleusercontent.com/aida-public/AB6AXuBQbGt27_IvtHFTFOebBfLQSHPVle0WiiH-RiCK1eRl4xfBv01YCumTANmUtbrEpMcJjPqpVahjNxt4VqGq3WtM7gHn5x1OmvlK5VTFw4IR6APk0qRln8JYfZXPWY3LOu9QVp-5y6eoTDrg7fHCjnkuB58m-Xpu90WkjPeiLyl4A-hUkBosgB-F4-zBb1yqumCAvw_IcK8mh3kGiWG9FZ_hFpUe4byWYUj_oJLwBbONlVnPpogqyb89eOS1cIngIS6dCMiLLW7t7g'],
        },
        {
            'name': 'Nordic Wool Throw', 'slug': 'nordic-wool-throw',
            'price': Decimal('220.00'), 'category': categories['textiles'],
            'material': 'Wool', 'stock': 50, 'is_featured': False,
            'rating': Decimal('4.80'), 'review_count': 42,
            'color_variants': [{'name': 'Oat', 'hex': '#d2b48c'}, {'name': 'Charcoal', 'hex': '#4f5d4a'}],
            'images': ['https://lh3.googleusercontent.com/aida-public/AB6AXuCl_o-W9lNdYYE58ejbqrv4rhCLXCVxRanDJ29HsLSMd2RCQdFGR28eVQPWDSgQR2iiEHuFqSNYy26TYP_CFrSDHSxv67NImnRUnpJcdL_WNJeh7gBsgMGHErUA_kSu2Q9fSkgdVnF-k9q5OEeG732ifBoz8QL5F_tbr4U7ZWB1PE_atwkZL3qvO__rq3lPVMRpxHMWkMqsjKoTgI09z7-C47tb4L_zXD43s9oJmLyhXjIY2x61zk2sIh7PALx3rOhPKJtxABNg0w'],
        }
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
                    product=product, color_name=cv['name']
                )

    print('Seed complete!')

if __name__ == '__main__':
    seed()
