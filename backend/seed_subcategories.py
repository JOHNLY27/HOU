"""
Seed subcategories and link existing products to them.
"""
from api.models import Category, Subcategory, Product
from django.utils.text import slugify

def run():
    # Print current categories
    print("Current categories:")
    for c in Category.objects.all():
        print(f"  [{c.id}] {c.name}")
        prods = Product.objects.filter(category=c)
        for p in prods:
            print(f"      - {p.name}")

    # Define subcategories per category
    subcategory_map = {}
    for cat in Category.objects.all():
        name_lower = cat.name.lower()
        if 'seat' in name_lower or 'living' in name_lower or 'lounge' in name_lower:
            subs = ['Sofas', 'Armchairs', 'Ottomans']
        elif 'dining' in name_lower or 'kitchen' in name_lower:
            subs = ['Dining Tables', 'Dining Chairs', 'Bar Stools']
        elif 'bed' in name_lower or 'sleep' in name_lower:
            subs = ['Bed Frames', 'Nightstands', 'Mattresses']
        elif 'decor' in name_lower or 'accent' in name_lower or 'accessories' in name_lower:
            subs = ['Vases', 'Wall Art', 'Cushions']
        elif 'table' in name_lower or 'desk' in name_lower or 'office' in name_lower:
            subs = ['Coffee Tables', 'Side Tables', 'Console Tables']
        else:
            subs = ['General']
        subcategory_map[cat] = subs

    # Create subcategories
    created_count = 0
    for cat, sub_names in subcategory_map.items():
        for sub_name in sub_names:
            sub, created = Subcategory.objects.get_or_create(
                category=cat,
                name=sub_name,
                defaults={'slug': slugify(sub_name)}
            )
            if created:
                created_count += 1
                print(f"  Created: {cat.name} > {sub_name}")

    # Link the "Dining Chairs" products
    dining_chair_sub = Subcategory.objects.filter(name='Dining Chairs').first()
    if dining_chair_sub:
        updated = Product.objects.filter(id__in=[6, 7]).update(subcategory=dining_chair_sub)
        print(f"  Linked {updated} products to 'Dining Chairs'")

    # For remaining unlinked products, assign to first subcategory of their category
    unlinked = Product.objects.filter(subcategory=None)
    for p in unlinked:
        first_sub = Subcategory.objects.filter(category=p.category).first()
        if first_sub:
            p.subcategory = first_sub
            p.save()
            print(f"  Linked '{p.name}' -> '{first_sub.name}'")

    print(f"\nDone! Created {created_count} subcategories.")
    print(f"Total subcategories: {Subcategory.objects.count()}")
    print(f"Products with subcategory: {Product.objects.exclude(subcategory=None).count()}")

run()
