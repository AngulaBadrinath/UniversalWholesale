import { z } from "zod";
import { isValidMoney } from "../utils/money.js";

const moneySchema = z
  .number({ invalid_type_error: "Price must be a valid number" })
  .finite("Price must be a finite number")
  .min(0, "Price cannot be negative")
  .refine(
    (val) => isValidMoney(val),
    "Price cannot have more than 2 decimal places"
  );

export const createProductSchema = z
  .object({
    name: z.string().min(2).max(120),
    description: z.string().min(5).max(2000),
    images: z.array(z.string().url()).min(1, "At least one image is required"),
    brand: z.string().min(1).max(60),
    category: z.string().min(1, "Category is required"),
    weight: z.string().min(1).max(40),
    mrp: moneySchema,
    sellingPrice: moneySchema,
    discount: z.number().min(0).max(100).optional().default(0),
    stock: z.number().int().min(0).default(0),
    lowStockThreshold: z.number().int().min(0).default(10),
    sku: z.string().min(1).max(60),
    isFeatured: z.boolean().optional().default(false),
    tags: z.array(z.string()).optional().default([]),
  })
  .refine((data) => data.sellingPrice <= data.mrp, {
    message: "Selling price cannot exceed MRP",
    path: ["sellingPrice"],
  });

export const updateProductSchema = z
  .object({
    name: z.string().min(2).max(120).optional(),
    description: z.string().min(5).max(2000).optional(),
    images: z.array(z.string().url()).min(1).optional(),
    brand: z.string().min(1).max(60).optional(),
    category: z.string().min(1).optional(),
    weight: z.string().min(1).max(40).optional(),
    mrp: moneySchema.optional(),
    sellingPrice: moneySchema.optional(),
    discount: z.number().min(0).max(100).optional(),
    stock: z.number().int().min(0).optional(),
    lowStockThreshold: z.number().int().min(0).optional(),
    sku: z.string().min(1).max(60).optional(),
    isFeatured: z.boolean().optional(),
    tags: z.array(z.string()).optional(),
  })
  .refine(
    (data) => {
      if (data.sellingPrice !== undefined && data.mrp !== undefined) {
        return data.sellingPrice <= data.mrp;
      }
      return true;
    },
    {
      message: "Selling price cannot exceed MRP",
      path: ["sellingPrice"],
    }
  );

export const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
  category: z.string().optional(),
  brand: z.string().optional(),
  minPrice: z.coerce.number().min(0).optional(),
  maxPrice: z.coerce.number().min(0).optional(),
  minDiscount: z.coerce.number().min(0).max(100).optional(),
  inStock: z.enum(["true", "false"]).optional(),
  sort: z.string().optional(),
  q: z.string().optional(),
});

export const categorySchema = z.object({
  name: z.string().min(2).max(60),
  slug: z.string().optional(),
  description: z.string().max(500).optional().default(""),
  image: z.string().optional().default(""),
  icon: z.string().optional().default("📦"),
  iconUrl: z.string().optional().default(""),
  tone: z.string().optional().default("lime"),
  order: z.number().int().min(0).optional().default(0),
  sortOrder: z.number().int().min(0).optional().default(0),
  isActive: z.boolean().optional().default(true),
  isGlobal: z.boolean().optional().default(true),
});
