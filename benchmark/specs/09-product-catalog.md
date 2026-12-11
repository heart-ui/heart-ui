---
acceptedLayouts: ["list-filters"]
mustInclude:
  - {"role": "heading", "name": "Products"}
  - {"role": "searchbox", "name": "Search products"}
  - {"role": "combobox", "name": "Category"}
  - {"role": "list", "name": "Products"}
  - {"role": "button", "name": "Add product"}
---

# Product catalog

## User

A store manager curating their online catalog.

## Primary task

Browse products as cards, narrow them by category, and add new ones.

## Data

Products: image, name, category, price, stock. 120 products in 8 categories; 24 per page.

## Required elements

- The page heading "Products".
- One primary action, the button "Add product".
- A search field labeled "Search products".
- A "Category" drop-down to narrow the products.
- Products shown as cards in a grid, in a list labeled "Products": image, name, price and stock.
- Pagination below the cards.

## States

- Empty: No products: say so and offer "Add product". A filter with no matches: say so and offer to clear it.
- Loading: Placeholder cards while products load.
- Error: Products couldn't load: say so and offer to try again.
- Long content: Long product names wrap to two lines; missing images show a neutral placeholder.
