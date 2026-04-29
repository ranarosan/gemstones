import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const registerSchema = z
  .object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email: z.string().email(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
    terms: z.literal(true, {
      errorMap: () => ({ message: "You must accept the terms" }),
    }),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const forgotPasswordSchema = z.object({
  email: z.string().email(),
});

export const resetPasswordSchema = z
  .object({
    token: z.string().min(10),
    password: z.string().min(8),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match",
  });

export const productSchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  description: z.string().min(10),
  price: z.number().positive(),
  comparePrice: z.number().positive().nullable().optional(),
  images: z
    .array(z.string().refine((s) => /^(https?:\/\/|\/|data:)/.test(s), "invalid image"))
    .min(1),
  categoryId: z.string().min(1),
  stock: z.number().int().min(0),
  weight: z.string().optional().nullable(),
  material: z.string().optional().nullable(),
  gemstone: z.string().optional().nullable(),
  carat: z.string().optional().nullable(),
  sku: z.string().min(2),
  featured: z.boolean().default(false),
  published: z.boolean().default(true),
  sizes: z.array(z.string()).default([]),
});

export const categorySchema = z.object({
  name: z.string().min(2),
  slug: z.string().min(2),
  image: z
    .string()
    .refine((s) => /^(https?:\/\/|\/|data:)/.test(s), "invalid image")
    .optional()
    .nullable(),
  description: z.string().optional().nullable(),
  order: z.number().int().default(0),
});

export const shippingAddressSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string().min(7),
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().optional(),
  country: z.string().min(2),
  postalCode: z.string().min(3),
});

export const checkoutSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string(),
        quantity: z.number().int().positive(),
        size: z.string().optional().nullable(),
      })
    )
    .min(1),
  shippingAddress: shippingAddressSchema,
  notes: z.string().optional(),
});

export const reviewSchema = z.object({
  productId: z.string().min(1),
  rating: z.number().int().min(1).max(5),
  title: z.string().optional(),
  comment: z.string().min(5),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(["PENDING", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED"]),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ProductInput = z.infer<typeof productSchema>;
export type CategoryInput = z.infer<typeof categorySchema>;
export type CheckoutInput = z.infer<typeof checkoutSchema>;
export type ReviewInput = z.infer<typeof reviewSchema>;
