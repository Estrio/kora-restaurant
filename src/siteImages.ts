// Every photo on the site that the admin page can replace.
// `defaultUrl` is shown until a new photo is uploaded for that spot.

export type ImageSlot = {
  id: string;
  label: string;
  group: "Page" | "Menu";
  defaultUrl: string;
};

export const pageSlots: ImageSlot[] = [
  {
    id: "hero",
    label: "Top banner",
    group: "Page",
    defaultUrl:
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=2200&q=90",
  },
  {
    id: "story",
    label: "Our Story photo",
    group: "Page",
    defaultUrl:
      "https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=85",
  },
  {
    id: "experience",
    label: "Experience photo",
    group: "Page",
    defaultUrl:
      "https://images.unsplash.com/photo-1414235077428-338989a2e8c0?auto=format&fit=crop&w=1400&q=85",
  },
];

export type Dish = {
  id: string;
  name: string;
  category: string;
  description: string;
  price: string;
  image: string;
};

export const dishes: Dish[] = [
  {
    id: "dish-salmon-aburi",
    name: "Salmon Aburi",
    category: "Sushi",
    description: "Flame-seared salmon, seasoned rice, yuzu aioli.",
    price: "₱580",
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dish-wagyu-a5",
    name: "Wagyu A5",
    category: "Robata",
    description: "Japanese A5 wagyu, charcoal-grilled, sea salt.",
    price: "₱1,850",
    image:
      "https://images.unsplash.com/photo-1785733690832-eabe6e6d5c84?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dish-dragon-roll",
    name: "Dragon Roll",
    category: "Sushi",
    description: "Prawn tempura, avocado, eel glaze, sesame.",
    price: "₱650",
    image:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dish-miso-black-cod",
    name: "Miso Black Cod",
    category: "Robata",
    description: "Miso-marinated cod, seasonal greens, citrus.",
    price: "₱980",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dish-matcha-tiramisu",
    name: "Matcha Tiramisu",
    category: "Dessert",
    description: "Ceremonial matcha, mascarpone, delicate cocoa.",
    price: "₱380",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85",
  },
  {
    id: "dish-japanese-cheesecake",
    name: "Japanese Cheesecake",
    category: "Dessert",
    description: "Light, cloud-soft cheesecake with seasonal fruit.",
    price: "₱350",
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85",
  },
];

export const allSlots: ImageSlot[] = [
  ...pageSlots,
  ...dishes.map((dish) => ({
    id: dish.id,
    label: dish.name,
    group: "Menu" as const,
    defaultUrl: dish.image,
  })),
];

export function defaultUrlFor(slotId: string): string {
  return allSlots.find((slot) => slot.id === slotId)?.defaultUrl ?? "";
}

// Cloudinary can resize and compress on the fly. For a Cloudinary link,
// ask for a version no wider than `width`, in the best format for the browser.
export function sized(url: string, width: number): string {
  const marker = "/image/upload/";
  if (!url.startsWith("https://res.cloudinary.com/") || !url.includes(marker)) {
    return url;
  }
  return url.replace(marker, `${marker}f_auto,q_auto,c_limit,w_${width}/`);
}
