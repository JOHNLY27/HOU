from api.models import Product, Subcategory, Category
from django.utils.text import slugify

def run():
    products = Product.objects.all()
    count = 0
    for p in products:
        if p.subcategory:
            sub, created = Subcategory.objects.get_or_create(
                category=p.category, 
                name=p.subcategory, 
                defaults={'slug': slugify(p.subcategory)}
            )
            p.new_subcategory = sub
            p.save()
            count += 1
    print(f'Successfully migrated {count} subcategories.')

if __name__ == "__main__":
    run()
