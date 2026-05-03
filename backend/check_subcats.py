import os
import django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')
django.setup()

from api.models import Product

# Check ALL products, including inactive
products = Product.objects.all()
print(f'Total products in DB: {products.count()}')
for p in products:
    print(f'  ID={p.id} | {p.name} | active={p.is_active} | cat={p.category.slug} | subcat="{p.subcategory}"')
