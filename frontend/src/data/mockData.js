export const CATEGORIES = ["All", "Watches", "Fashion", "Technology", "Accessories"];

export const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: "Chronos Elite",
    price: 299.00,
    category: "Watches",
    image: "https://images.unsplash.com/photo-1524592094714-0f0654e20314?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
    description: "A masterpiece of engineering, featuring a sapphire crystal face and automatic movement.",
    rating: 4.8,
    reviews: 124,
    stock: 15
  },
  {
    id: 2,
    name: "Noir Leather Weekender",
    price: 185.00,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
    description: "Handcrafted Italian leather bag perfect for short getaways. Durable, stylish, and timeless.",
    rating: 4.9,
    reviews: 85,
    stock: 8
  },
  {
    id: 3,
    name: "Sonic Pro Headphones",
    price: 349.00,
    category: "Technology",
    image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
    description: "Active noise cancellation meets high-fidelity audio. The ultimate listening experience.",
    rating: 4.7,
    reviews: 210,
    stock: 45
  },
  {
    id: 4,
    name: "Minimalist Gold Cuff",
    price: 89.00,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1611591437281-460bfbe1220a?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
    description: "18k Gold plated cuff bracelet. Simple elegance for everyday wear.",
    rating: 4.5,
    reviews: 56,
    stock: 22
  },
  {
    id: 5,
    name: "Urban Runner X",
    price: 120.00,
    category: "Fashion",
    image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
    description: "Designed for the city streets. Breathable mesh and ultra-cushioned sole.",
    rating: 4.6,
    reviews: 180,
    stock: 30
  },
  {
    id: 6,
    name: "Visionary Glasses",
    price: 155.00,
    category: "Accessories",
    image: "https://images.unsplash.com/photo-1572635196237-14b3f281503f?ixlib=rb-1.2.1&auto=format&fit=crop&w=1000&q=80",
    description: "Blue light blocking lenses in a classic acetate frame.",
    rating: 4.4,
    reviews: 40,
    stock: 12
  }
];

export const MOCK_USERS = [
  { id: 1, name: "Admin User", email: "admin@loopcart.com", role: "admin", joined: "2023-01-15" },
  { id: 2, name: "Jane Doe", email: "jane@example.com", role: "customer", joined: "2023-03-22" },
  { id: 3, name: "John Smith", email: "john@example.com", role: "customer", joined: "2023-06-10" }
];
