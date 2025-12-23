// Mock E-Commerce Product Data
export const products = [
  // Electronics - Smartphones
  {
    id: 1,
    name: "iPhone 15 Pro",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 134900,
    stock: 25,
    description: "Apple's flagship smartphone with A17 Pro chip, titanium design, and 48MP camera system",
    brand: "Apple",
    rating: 4.8
  },
  {
    id: 2,
    name: "Samsung Galaxy S24 Ultra",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 129999,
    stock: 30,
    description: "Samsung's premium smartphone with S Pen, 200MP camera, and Galaxy AI features",
    brand: "Samsung",
    rating: 4.7
  },
  {
    id: 3,
    name: "OnePlus 12",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 64999,
    stock: 45,
    description: "Flagship killer with Snapdragon 8 Gen 3, Hasselblad cameras, and 100W charging",
    brand: "OnePlus",
    rating: 4.6
  },
  {
    id: 4,
    name: "Google Pixel 8 Pro",
    category: "Electronics",
    subcategory: "Smartphones",
    price: 106999,
    stock: 20,
    description: "Google's AI-powered smartphone with Tensor G3 chip and best-in-class camera",
    brand: "Google",
    rating: 4.5
  },

  // Electronics - Laptops
  {
    id: 5,
    name: "MacBook Pro 14\" M3 Pro",
    category: "Electronics",
    subcategory: "Laptops",
    price: 199900,
    stock: 15,
    description: "Apple's professional laptop with M3 Pro chip, stunning Liquid Retina XDR display",
    brand: "Apple",
    rating: 4.9
  },
  {
    id: 6,
    name: "Dell XPS 15",
    category: "Electronics",
    subcategory: "Laptops",
    price: 159990,
    stock: 12,
    description: "Premium Windows laptop with Intel i7, OLED display, and sleek design",
    brand: "Dell",
    rating: 4.6
  },
  {
    id: 7,
    name: "ASUS ROG Zephyrus G14",
    category: "Electronics",
    subcategory: "Laptops",
    price: 139990,
    stock: 18,
    description: "Powerful gaming laptop with AMD Ryzen 9, RTX 4070, and AniMe Matrix display",
    brand: "ASUS",
    rating: 4.7
  },

  // Electronics - Headphones
  {
    id: 8,
    name: "Sony WH-1000XM5",
    category: "Electronics",
    subcategory: "Headphones",
    price: 29990,
    stock: 50,
    description: "Industry-leading noise cancelling headphones with 30-hour battery life",
    brand: "Sony",
    rating: 4.8
  },
  {
    id: 9,
    name: "Apple AirPods Pro 2",
    category: "Electronics",
    subcategory: "Headphones",
    price: 24900,
    stock: 60,
    description: "True wireless earbuds with active noise cancellation and spatial audio",
    brand: "Apple",
    rating: 4.7
  },

  // Home Appliances
  {
    id: 10,
    name: "Dyson V15 Detect",
    category: "Home Appliances",
    subcategory: "Vacuum Cleaners",
    price: 62900,
    stock: 22,
    description: "Cordless vacuum with laser dust detection and powerful suction",
    brand: "Dyson",
    rating: 4.6
  },
  {
    id: 11,
    name: "LG 655L Side-by-Side Refrigerator",
    category: "Home Appliances",
    subcategory: "Refrigerators",
    price: 89990,
    stock: 8,
    description: "Smart refrigerator with InstaView Door-in-Door and ThinQ AI",
    brand: "LG",
    rating: 4.5
  },
  {
    id: 12,
    name: "Samsung 8kg Front Load Washing Machine",
    category: "Home Appliances",
    subcategory: "Washing Machines",
    price: 45990,
    stock: 14,
    description: "AI-powered washing machine with EcoBubble technology",
    brand: "Samsung",
    rating: 4.4
  },

  // Fashion
  {
    id: 13,
    name: "Nike Air Jordan 1 Retro High",
    category: "Fashion",
    subcategory: "Footwear",
    price: 16995,
    stock: 35,
    description: "Iconic basketball sneakers with premium leather and classic design",
    brand: "Nike",
    rating: 4.8
  },
  {
    id: 14,
    name: "Levi's 501 Original Jeans",
    category: "Fashion",
    subcategory: "Clothing",
    price: 3999,
    stock: 100,
    description: "Classic straight-fit jeans with authentic button fly",
    brand: "Levi's",
    rating: 4.5
  },

  // Books
  {
    id: 15,
    name: "Atomic Habits by James Clear",
    category: "Books",
    subcategory: "Self-Help",
    price: 499,
    stock: 200,
    description: "Proven strategies to build good habits and break bad ones",
    brand: "Penguin",
    rating: 4.9
  },
  {
    id: 16,
    name: "The Psychology of Money",
    category: "Books",
    subcategory: "Finance",
    price: 399,
    stock: 150,
    description: "Timeless lessons on wealth, greed, and happiness by Morgan Housel",
    brand: "Jaico",
    rating: 4.8
  }
];

// Get all unique categories
export const getCategories = () => {
  const categoryMap = {};
  products.forEach(p => {
    if (!categoryMap[p.category]) {
      categoryMap[p.category] = new Set();
    }
    categoryMap[p.category].add(p.subcategory);
  });
  
  return Object.entries(categoryMap).map(([category, subcategories]) => ({
    category,
    subcategories: Array.from(subcategories)
  }));
};
