import type {
  Product as PrismaProduct,
  Category as PrismaCategory,
  Order as PrismaOrder,
  OrderItem as PrismaOrderItem,
  User as PrismaUser,
  Review as PrismaReview,
  Role,
  OrderStatus,
  PaymentStatus,
} from "@prisma/client";

export type Product = PrismaProduct & {
  category?: PrismaCategory;
  reviews?: Review[];
  _count?: { reviews: number };
};

export type Category = PrismaCategory & {
  _count?: { products: number };
};

export type Order = PrismaOrder & {
  items?: OrderItem[];
  user?: Pick<PrismaUser, "id" | "name" | "email">;
};

export type OrderItem = PrismaOrderItem & {
  product?: PrismaProduct;
};

export type User = Omit<PrismaUser, "password">;

export type Review = PrismaReview & {
  user?: Pick<PrismaUser, "id" | "name" | "image">;
};

export type { Role, OrderStatus, PaymentStatus };

export type CartItem = {
  id: string;
  productId: string;
  name: string;
  slug: string;
  price: number;
  image: string;
  quantity: number;
  size?: string | null;
  stock: number;
};

export type WishlistItem = {
  productId: string;
  name: string;
  slug: string;
  price: number;
  comparePrice?: number | null;
  image: string;
};

export type ShippingAddress = {
  name: string;
  email: string;
  phone: string;
  line1: string;
  line2?: string;
  city: string;
  state?: string;
  country: string;
  postalCode: string;
};

export type ProductFilters = {
  category?: string;
  minPrice?: number;
  maxPrice?: number;
  material?: string[];
  gemstone?: string[];
  sort?: "price-asc" | "price-desc" | "newest" | "featured";
  page?: number;
  pageSize?: number;
};
