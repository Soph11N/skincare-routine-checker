import json

products = []

with open("beauty_data.jsonl", "r", encoding="utf-8") as file:
    for line in file:
        if not line.strip():
            continue

        product = json.loads(line)

        if product.get("category") not in ["skincare", "suncare"]:
            continue

        ingredients = product.get("ingredients") or []

        if not ingredients:
            for section in product.get("ingredient_sections") or []:
                ingredients.extend(section.get("ingredients") or [])

        ingredient_details = []

        for ingredient in ingredients:
            ingredient_details.append({
                "name": ingredient.get("name"),
                "label_name": ingredient.get("label_name"),
                "other_names": ingredient.get("other_names"),
                "concentration": ingredient.get("concentration"),
                "irritancy": ingredient.get("irritancy"),
                "rating": ingredient.get("rating"),
                "functions": ingredient.get("functions")
            })

        products.append({
            "id": "beauty-" + str(product["id"]),
            "name": product["name"],
            "brand": product["brand"],
            "category": product["category"],
            "subcategory": product.get("subcategory"),
            "containsFragrance": product.get("contains_fragrance"),
            "containsDryingAlcohol": product.get("contains_drying_alcohol"),
            "ingredients": [
                ingredient.get("name") or ingredient.get("label_name")
                for ingredient in ingredients
                if ingredient.get("name") or ingredient.get("label_name")
            ],
            "ingredientDetails": ingredient_details
        })

with open("src/data/products.json", "w", encoding="utf-8") as file:
    json.dump(products, file, indent=2, ensure_ascii=False)

print(f"Successfully converted {len(products)} products.")