import { Product } from "./types";

export const MOCK_PRODUCTS: Product[] = [
  {
    id: "1",
    name: "Silk Intimacy Set",
    description: "A luxurious silk set designed for ultimate comfort and elegance.",
    price: 129.99,
    category: "Apparel",
    images: ["https://picsum.photos/seed/silk/800/800"],
    stock: 15,
    rating: 4.8,
    reviewsCount: 24,
    isFeatured: true
  },
  {
    id: "2",
    name: "Aura Wellness Wand",
    description: "A sophisticated wellness device for targeted relaxation and tension relief.",
    price: 89.00,
    category: "Wellness",
    images: ["https://picsum.photos/seed/wellness/800/800"],
    stock: 30,
    rating: 4.9,
    reviewsCount: 56,
    isFeatured: true
  },
  {
    id: "3",
    name: "Midnight Candle Collection",
    description: "Hand-poured soy candles with notes of sandalwood and jasmine.",
    price: 45.00,
    category: "Accessories",
    images: ["https://picsum.photos/seed/candle/800/800"],
    stock: 50,
    rating: 4.7,
    reviewsCount: 12,
    isFeatured: false
  },
  {
    id: "4",
    name: "Satin Eye Mask",
    description: "Block out the world with this ultra-soft satin eye mask.",
    price: 25.00,
    category: "Accessories",
    images: ["https://picsum.photos/seed/mask/800/800"],
    stock: 100,
    rating: 4.5,
    reviewsCount: 8,
    isFeatured: false
  }
];
