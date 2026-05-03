import urllib.request, json

# Test subcategories
data = json.loads(urllib.request.urlopen('http://127.0.0.1:8000/api/products/subcategories/?category=dining').read())
print('Dining subcategories:', data)

# Test all products
data2 = json.loads(urllib.request.urlopen('http://127.0.0.1:8000/api/products/').read())
results = data2.get('results', data2)
print(f'Products returned: {len(results)}')
