import { z } from "zod";
export const sections = [
  "dashboard",
  "templates",
  "orders",
  "reviews",
  "customers",
  "settings",
  "content-editor",
  "analytics",
  "logs",
] as const;
export type Section = (typeof sections)[number];
export const text = (max: number) => z.string().trim().min(1).max(max);
export const settingsSchema = z.strictObject({
  name: text(45),
  support: z.email().max(254),
  logo: z
    .string()
    .regex(/^data:image\/(png|webp);base64,[A-Za-z0-9+/=]+$/)
    .max(300000)
    .or(z.literal("")),
  orders: z.boolean(),
  delivery: z.boolean(),
  maintenance: z.boolean(),
  alerts: z.boolean(),
});
export const defaults: Settings = {
  name: "Affinote",
  support: "connectaffinote@gmail.com",
  logo: "",
  orders: true,
  delivery: true,
  maintenance: false,
  alerts: true,
};
export type Settings = z.infer<typeof settingsSchema>;
export const contentSchema = z.strictObject({
  headline: text(110),
  subtitle: text(240),
  button: text(40),
  link: z.enum(["#explore", "#contact"]),
  announcement: z.string().trim().max(180),
  featured: z
    .array(text(100))
    .max(3)
    .refine((ids) => new Set(ids).size === ids.length),
  reviews: z.boolean(),
  reviewTitle: text(60),
  footer: text(220),
});
export type Content = z.infer<typeof contentSchema>;
export const initial: Content = {
  headline: "Create Memories that live on Web Forever",
  subtitle:
    "No coding needed. Customize live and get your personal shareable link.",
  button: "Explore Gifts",
  link: "#explore",
  announcement:
    "Welcome to our community • Discover something new • Thanks for stopping by",
  featured: ["apology-for-gf", "apology-for-bf-gf", "flower-surprise"],
  reviews: true,
  reviewTitle: "What people are saying",
  footer:
    "Create a personal page for someone you love.\nPay once and share forever.",
};
export const productSchema = z.strictObject({
  title: text(70),
  description: text(350),
  price: z.number().int().min(1).max(100000),
  category: z.array(text(25)).min(1).max(5),
  published: z.boolean(),
});
export type Product = z.infer<typeof productSchema> & {
  id: string;
  image: string;
  updated: string;
};
export type Order = {
  id: string;
  ref: string;
  name: string;
  email: string;
  template: string;
  date: string;
  amount: number | null;
  estimated: boolean;
  status: string;
  payment: string | null;
  instance: string;
};
export type Customer = {
  id: string;
  name: string;
  email: string;
  joined: string;
  orders: number;
  spent: number | null;
  estimated: boolean;
  recent: Order[];
};
export type EventRow = {
  id: string;
  date: string;
  level: string;
  source: string;
  message: string;
  ref: string;
  detail: string | null;
  order_id: string | null;
};
export type Page<T> = { rows: T[]; total: number; products: Product[] };
export type Point = {
  day: string;
  customers: number;
  attempts: number;
  visits: number;
  viewed: number;
  started: number;
  converted: number;
  estimates: number;
  paid: number;
  revenue: number;
};
export type Report = {
  series: Point[];
  sources: { source: string; count: number }[];
  products: Product[];
  top: { template: string; sales: number }[];
  totals: { orders: number; customers: number; revenue: number };
  recent: Order[];
  unknown: number;
  estimates: number;
};
export type EditorData = {
  products: Product[];
  content: Content;
  history: { date: string; revision: Content; action: string }[];
};
export type Preferences = {
  settings: Settings;
  admins: string[];
  paused: boolean;
  noMail: boolean;
};
export const dayIST = () =>
  new Date(Date.now() + 19800000).toISOString().slice(0, 10);
export const currency = (n: number | null, estimated = false) =>
  n === null
    ? "—"
    : (estimated ? "≈₹" : "₹") +
      n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
