import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from api.models import Product

# Set sensible subcategories for all existing products based on their category and name
subcategory_map = {
    'lounge': {
        'default': 'Lounge Chairs',
        'sofa': 'Sofas & Sectionals',
        'chair': 'Lounge Chairs',
        'table': 'Coffee Tables',
        'console': 'Media Consoles',
        'shelf': 'Shelving & Storage',
    },
    'dining': {
        'default': 'Dining Chairs',
        'chair': 'Dining Chairs',
        'table': 'Dining Tables',
        'stool': 'Bar Stools',
        'buffet': 'Buffets',
        'cabinet': 'China Cabinets',
    },
    'bedroom': {
        'default': 'Beds',
        'bed': 'Beds',
        'daybed': 'Daybeds',
        'nightstand': 'Nightstands',
        'dresser': 'Dressers',
        'wardrobe': 'Wardrobes',
    },
    'lighting': {
        'default': 'Floor Lamps',
        'floor': 'Floor Lamps',
        'table': 'Table Lamps',
        'pendant': 'Pendants',
        'chandelier': 'Chandeliers',
        'sconce': 'Wall Sconces',
    },
    'textiles': {
        'default': 'Throws',
        'throw': 'Throws',
        'pillow': 'Cushions & Pillows',
        'rug': 'Rugs',
        'curtain': 'Curtains',
        'bedding': 'Bedding',
    },
}

products = Product.objects.all()
for p in products:
    if p.subcategory:
        continue  # Skip if already set
    
    cat_slug = p.category.slug
    mapping = subcategory_map.get(cat_slug, {})
    name_lower = p.name.lower()
    
    subcategory = mapping.get('default', 'General')
    for keyword, subcat in mapping.items():
        if keyword != 'default' and keyword in name_lower:
            subcategory = subcat
            break
    
    p.subcategory = subcategory
    p.save()
    print(f'Set {p.name} -> subcategory: "{subcategory}"')

print('\nDone! All products now have subcategories.')
