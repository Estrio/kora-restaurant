// The restaurant's menu. Once the admin copies it into Firebase
// (menuItems collection), the website shows the Firebase menu and the
// admin page can change prices, add dishes and delete dishes.
// Until then, or if Firebase can't be reached, the built-in menu below shows.

import { dishes } from "./siteImages";

export type MenuItem = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: number; // pesos
  image: string; // Cloudinary or Unsplash link, or "" for no photo
  order: number; // lower shows first
};

// What a menu document holds in Firestore (menuItems/{id}).
export type MenuItemData = Omit<MenuItem, "id">;

export const MENU_LIMITS = {
  name: 80,
  category: 40,
  description: 300,
  maxPrice: 1_000_000,
};

export function parsePrice(text: string): number {
  const value = Number(text.replace(/[^0-9.]/g, ""));
  return Number.isFinite(value) ? value : NaN;
}

export function formatPrice(price: number): string {
  return `₱${price.toLocaleString("en-PH", { maximumFractionDigits: 2 })}`;
}

export const builtInMenu: MenuItem[] = dishes.map((dish, index) => ({
  id: dish.id,
  name: dish.name,
  category: dish.category,
  description: dish.description,
  price: parsePrice(dish.price),
  image: dish.image,
  order: (index + 1) * 10,
}));

export function categoriesOf(items: MenuItem[]): string[] {
  const seen: string[] = [];
  for (const item of items) {
    if (item.category && !seen.includes(item.category)) seen.push(item.category);
  }
  return seen;
}

// Reads one Firestore document into a MenuItem, or null if it's malformed.
export function toMenuItem(id: string, data: Record<string, unknown>): MenuItem | null {
  const { name, category, description, price, image, order } = data;
  if (typeof name !== "string" || !name.trim()) return null;
  if (typeof price !== "number" || !Number.isFinite(price)) return null;
  return {
    id,
    name,
    category: typeof category === "string" ? category : "",
    description: typeof description === "string" ? description : "",
    price,
    image: typeof image === "string" && image.startsWith("https://") ? image : "",
    order: typeof order === "number" ? order : 0,
  };
}
