# KŌRA Japanese Dining

The KŌRA restaurant website (React, TypeScript and Vite), with a small admin
page at `/admin/` for changing the menu and the site's photos without touching code.

The one-page site has a menu with category filters, a phone-friendly navigation
menu, a reservation request form and a "Find us" section with a map. As a sample
site, its address, phone number and email are made up, and the reservation form
is a demo that does not send or confirm a booking. Built-in food photos come from
[Unsplash](https://unsplash.com/license) and are free to use.

```
npm install
npm run dev      # http://localhost:5173 and http://localhost:5173/admin/
npm run build
```

## How photo changes work

- Each photo spot (top banner, Our Story, Experience, and every dish) has a
  built-in photo in `src/siteImages.ts`.
- On the admin page, the owner signs in with Firebase Authentication and picks
  a new photo. The browser uploads it to **Cloudinary** (free plan) using an
  unsigned upload preset.
- Only the photo's Cloudinary link is saved in **Firestore**, as
  `siteImages/{spot}` = `{ url, updatedAt }`. The public site reads those links
  and shows them in place of the built-in photos. "Use original" deletes the
  link and the built-in photo comes back.
- `firestore.rules` lets anyone read the photo links and the menu, but only one
  admin account can change them. Page photos must be Cloudinary links; dish
  photos may be Cloudinary or the built-in Unsplash links.
- If the environment variables below are missing, the public site works
  exactly as before with its built-in photos, and `/admin/` says it isn't set up.

## How menu changes work

- The menu starts as the built-in dishes in `src/siteImages.ts`.
- On the admin page's **Menu** tab, the owner presses **Copy the current menu**
  once. That saves each dish in Firestore as `menuItems/{id}` =
  `{ name, category, description, price, image, order, updatedAt }`, with price
  as a number of pesos. From then on the website shows the Firestore menu.
- The owner can then change a dish's name, price, category, description or
  photo, add a dish (with or without a photo), or delete one. The menu always
  keeps at least one dish. Category filters on the website come from the
  categories the dishes use.
- If Firestore can't be reached, or the menu hasn't been copied yet, the
  website shows the built-in menu.

## One-time setup

1. **Cloudinary**: create a free account. Note your *cloud name* (Dashboard).
2. In Cloudinary, go to Settings > Upload > Upload presets > Add upload preset:
   - Signing mode: **Unsigned**
   - Folder: `kora`
   - Allowed formats: `jpg, png, webp`
   - Max file size: 10 MB (and, if offered, max image width/height 4000)
   - Save, and note the preset's name.
3. **Firebase**: open your Firebase project (or create a free one). Add a
   **Web app** under Project settings > General and copy its `apiKey`,
   `authDomain`, `projectId` and `appId`.
4. Firebase > Build > **Firestore Database**: create the database if there is
   none (production mode).
5. Firebase > Build > **Authentication** > Sign-in method: turn on
   **Email/Password**. Then Users > Add user: the admin's email and a strong
   password. Copy that user's **User UID**.
6. Firebase > Authentication > Settings > Authorized domains: make sure
   `kora-restaurant.netlify.app` is listed (add it if not).
7. Firebase > Firestore Database > **Rules**: paste `firestore.rules`, put the
   User UID from step 5 in place of `PASTE_ADMIN_UID_HERE`, and Publish. If the
   project already has rules for another app, add only the `match` blocks.
   Publish it again whenever `firestore.rules` changes (it gained the
   `menuItems` block for menu editing).
8. **Netlify** > Site configuration > Environment variables: add the six
   variables from `.env.example` with the values from steps 1 to 3, then
   redeploy. For your own computer, copy `.env.example` to `.env.local` and
   fill it in (it's ignored by git).
9. Open `https://kora-restaurant.netlify.app/admin/`, sign in, and replace a photo.

The Firebase web settings are not secret (they ship to every visitor's
browser); the Firestore rules are what protect the data. Never put a
Cloudinary **API secret** in this project.
