import { useCallback, useEffect, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  serverTimestamp,
  updateDoc,
  writeBatch,
} from "firebase/firestore/lite";
import { db, fetchMenu, fetchSiteImages, MENU_COLLECTION } from "../firebase";
import {
  builtInMenu,
  categoriesOf,
  formatPrice,
  MENU_LIMITS,
  parsePrice,
  type MenuItem,
  type MenuItemData,
} from "../menu";
import { sized } from "../siteImages";
import { uploadImage } from "./cloudinary";
import { friendlyError } from "./shared";

type DishForm = {
  name: string;
  category: string;
  description: string;
  price: string;
};

const emptyForm: DishForm = { name: "", category: "", description: "", price: "" };

function formFor(item: MenuItem): DishForm {
  return {
    name: item.name,
    category: item.category,
    description: item.description,
    price: String(item.price),
  };
}

// Checks a form and returns the fields to save, or an error message.
function checkForm(form: DishForm): { fields: Omit<MenuItemData, "image" | "order"> } | { error: string } {
  const name = form.name.trim();
  const category = form.category.trim();
  const description = form.description.trim();
  const price = parsePrice(form.price);
  if (!name) return { error: "Please give the dish a name." };
  if (name.length > MENU_LIMITS.name) return { error: `Keep the name under ${MENU_LIMITS.name} characters.` };
  if (!category) return { error: "Please give the dish a category, like Sushi." };
  if (category.length > MENU_LIMITS.category) return { error: `Keep the category under ${MENU_LIMITS.category} characters.` };
  if (description.length > MENU_LIMITS.description) {
    return { error: `Keep the description under ${MENU_LIMITS.description} characters.` };
  }
  if (!form.price.trim() || Number.isNaN(price)) return { error: "Please enter a price in pesos, like 580." };
  if (price < 0 || price > MENU_LIMITS.maxPrice) return { error: "That price looks wrong. Please check it." };
  return { fields: { name, category, description, price: Math.round(price * 100) / 100 } };
}

export default function MenuPanel() {
  const [items, setItems] = useState<MenuItem[] | null>(null);
  const [loadError, setLoadError] = useState("");

  const reload = useCallback(async () => {
    try {
      setItems(await fetchMenu());
      setLoadError("");
    } catch (caught) {
      setLoadError(friendlyError(caught));
    }
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetchMenu()
      .then((result) => {
        if (!cancelled) setItems(result);
      })
      .catch((caught: unknown) => {
        if (!cancelled) {
          setItems([]);
          setLoadError(friendlyError(caught));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (items === null) return <p className="admin-muted">Loading the menu…</p>;

  if (loadError) {
    return (
      <section className="admin-group">
        <p className="admin-error" role="alert">{loadError}</p>
        <button type="button" className="admin-button admin-button-quiet" onClick={reload}>
          Try again
        </button>
      </section>
    );
  }

  if (items.length === 0) return <CopyMenu onDone={reload} />;

  const categories = categoriesOf(items);

  return (
    <section className="admin-group">
      <p className="admin-muted">
        Change a dish and press Save. Changes show on the website the next time
        the page is opened.
      </p>
      <datalist id="menu-categories">
        {categories.map((category) => (
          <option key={category} value={category} />
        ))}
      </datalist>
      <AddDish items={items} onAdded={reload} />
      <div className="admin-menu-list">
        {items.map((item) => (
          <DishEditor key={item.id} item={item} canDelete={items.length > 1} onChanged={reload} />
        ))}
      </div>
    </section>
  );
}

// First run: copy the built-in menu (with any dish photos already uploaded) into Firebase.
function CopyMenu({ onDone }: { onDone: () => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function handleCopy() {
    const database = db();
    if (!database) return;
    setBusy(true);
    setError("");
    try {
      const photos = await fetchSiteImages().catch(() => ({} as Record<string, string>));
      const batch = writeBatch(database);
      for (const item of builtInMenu) {
        const { id, ...data } = item;
        batch.set(doc(database, MENU_COLLECTION, id), {
          ...data,
          image: photos[id] ?? data.image,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();
      await onDone();
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="admin-card admin-card-wide">
      <h2>Start editing the menu</h2>
      <p className="admin-muted">
        The website's menu isn't in Firebase yet. Copy the current {builtInMenu.length} dishes
        there once, and then you can change prices, add dishes and delete dishes here.
        The website looks the same after copying.
      </p>
      {error && <p className="admin-error" role="alert">{error}</p>}
      <button type="button" className="admin-button" onClick={handleCopy} disabled={busy}>
        {busy ? "Copying…" : "Copy the current menu"}
      </button>
    </section>
  );
}

function DishFields({
  idPrefix,
  form,
  onChange,
}: {
  idPrefix: string;
  form: DishForm;
  onChange: (next: DishForm) => void;
}) {
  return (
    <div className="admin-fields">
      <label htmlFor={`${idPrefix}-name`}>
        Name
        <input
          id={`${idPrefix}-name`}
          value={form.name}
          maxLength={MENU_LIMITS.name}
          onChange={(event) => onChange({ ...form, name: event.target.value })}
        />
      </label>
      <label htmlFor={`${idPrefix}-price`}>
        Price (₱)
        <input
          id={`${idPrefix}-price`}
          inputMode="decimal"
          value={form.price}
          placeholder="580"
          onChange={(event) => onChange({ ...form, price: event.target.value })}
        />
      </label>
      <label htmlFor={`${idPrefix}-category`}>
        Category
        <input
          id={`${idPrefix}-category`}
          list="menu-categories"
          value={form.category}
          maxLength={MENU_LIMITS.category}
          placeholder="Sushi"
          onChange={(event) => onChange({ ...form, category: event.target.value })}
        />
      </label>
      <label htmlFor={`${idPrefix}-description`} className="admin-field-wide">
        Description
        <textarea
          id={`${idPrefix}-description`}
          rows={2}
          value={form.description}
          maxLength={MENU_LIMITS.description}
          onChange={(event) => onChange({ ...form, description: event.target.value })}
        />
      </label>
    </div>
  );
}

function DishEditor({
  item,
  canDelete,
  onChanged,
}: {
  item: MenuItem;
  canDelete: boolean;
  onChanged: () => Promise<void>;
}) {
  const [form, setForm] = useState<DishForm>(() => formFor(item));
  const [busy, setBusy] = useState<"" | "save" | "photo" | "delete">("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const idPrefix = `dish-${item.id}`;

  const original = formFor(item);
  const changed =
    form.name !== original.name ||
    form.category !== original.category ||
    form.description !== original.description ||
    form.price !== original.price;

  async function run(kind: "save" | "photo" | "delete", action: () => Promise<string>) {
    setBusy(kind);
    setError("");
    setMessage("");
    try {
      const done = await action();
      await onChanged();
      setMessage(done);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy("");
    }
  }

  function handleSave() {
    const checked = checkForm(form);
    if ("error" in checked) {
      setError(checked.error);
      setMessage("");
      return;
    }
    const database = db();
    if (!database) return;
    void run("save", async () => {
      await updateDoc(doc(database, MENU_COLLECTION, item.id), {
        ...checked.fields,
        updatedAt: serverTimestamp(),
      });
      return "Saved.";
    });
  }

  function handlePhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    const database = db();
    if (!file || !database) return;
    void run("photo", async () => {
      const url = await uploadImage(file);
      await updateDoc(doc(database, MENU_COLLECTION, item.id), {
        image: url,
        updatedAt: serverTimestamp(),
      });
      return "Photo updated.";
    });
  }

  function handleDelete() {
    const database = db();
    if (!database) return;
    if (!window.confirm(`Delete ${item.name} from the menu? This can't be undone.`)) return;
    void run("delete", async () => {
      await deleteDoc(doc(database, MENU_COLLECTION, item.id));
      return "Deleted.";
    });
  }

  return (
    <article className="admin-dish">
      <div className="admin-dish-photo">
        {item.image ? (
          <img src={sized(item.image, 400)} alt={item.name} loading="lazy" />
        ) : (
          <span className="admin-muted">No photo</span>
        )}
        <label
          htmlFor={`${idPrefix}-file`}
          className={busy ? "admin-button admin-button-quiet is-disabled" : "admin-button admin-button-quiet"}
          aria-disabled={busy !== ""}
        >
          {busy === "photo" ? "Uploading…" : "Replace photo"}
        </label>
        <input
          id={`${idPrefix}-file`}
          className="admin-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhoto}
          disabled={busy !== ""}
        />
      </div>
      <div className="admin-dish-body">
        <div className="admin-dish-title">
          <h3>{item.name}</h3>
          <span className="admin-price">{formatPrice(item.price)}</span>
        </div>
        <DishFields idPrefix={idPrefix} form={form} onChange={setForm} />
        <div className="admin-slot-actions">
          <button
            type="button"
            className="admin-button"
            onClick={handleSave}
            disabled={!changed || busy !== ""}
          >
            {busy === "save" ? "Saving…" : "Save"}
          </button>
          {changed && (
            <button
              type="button"
              className="admin-button admin-button-quiet"
              onClick={() => {
                setForm(original);
                setError("");
              }}
              disabled={busy !== ""}
            >
              Undo changes
            </button>
          )}
          <button
            type="button"
            className="admin-button admin-button-danger"
            onClick={handleDelete}
            disabled={!canDelete || busy !== ""}
            title={canDelete ? undefined : "The menu needs at least one dish."}
          >
            {busy === "delete" ? "Deleting…" : "Delete"}
          </button>
        </div>
        {message && <p className="admin-ok" role="status">{message}</p>}
        {error && <p className="admin-error" role="alert">{error}</p>}
      </div>
    </article>
  );
}

function AddDish({ items, onAdded }: { items: MenuItem[]; onAdded: () => Promise<void> }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState<DishForm>(emptyForm);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const checked = checkForm(form);
    if ("error" in checked) {
      setError(checked.error);
      return;
    }
    const database = db();
    if (!database) return;
    setBusy(true);
    setError("");
    setMessage("");
    try {
      const image = file ? await uploadImage(file) : "";
      const lastOrder = items.reduce((max, item) => Math.max(max, item.order), 0);
      await addDoc(collection(database, MENU_COLLECTION), {
        ...checked.fields,
        image,
        order: lastOrder + 10,
        updatedAt: serverTimestamp(),
      });
      await onAdded();
      setMessage(`${checked.fields.name} is on the menu.`);
      setForm(emptyForm);
      setFile(null);
      setOpen(false);
    } catch (caught) {
      setError(friendlyError(caught));
    } finally {
      setBusy(false);
    }
  }

  if (!open) {
    return (
      <div className="admin-add">
        <button type="button" className="admin-button" onClick={() => setOpen(true)}>
          Add a dish
        </button>
        {message && <p className="admin-ok" role="status">{message}</p>}
      </div>
    );
  }

  return (
    <form className="admin-dish admin-add-form" onSubmit={handleSubmit}>
      <div className="admin-dish-photo">
        <span className="admin-muted">{file ? file.name : "No photo yet"}</span>
        <label htmlFor="new-dish-file" className="admin-button admin-button-quiet">
          {file ? "Change photo" : "Choose photo"}
        </label>
        <input
          id="new-dish-file"
          className="admin-file"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={(event) => setFile(event.target.files?.[0] ?? null)}
        />
      </div>
      <div className="admin-dish-body">
        <h3>New dish</h3>
        <DishFields idPrefix="new-dish" form={form} onChange={setForm} />
        <div className="admin-slot-actions">
          <button type="submit" className="admin-button" disabled={busy}>
            {busy ? "Adding…" : "Add to menu"}
          </button>
          <button
            type="button"
            className="admin-button admin-button-quiet"
            onClick={() => {
              setOpen(false);
              setForm(emptyForm);
              setFile(null);
              setError("");
            }}
            disabled={busy}
          >
            Cancel
          </button>
        </div>
        {error && <p className="admin-error" role="alert">{error}</p>}
      </div>
    </form>
  );
}
