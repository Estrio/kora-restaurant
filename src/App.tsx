
import { useState } from "react";
import "./App.css";

const dishes = [
  {
    name: "Salmon Aburi",
    category: "Sushi",
    description: "Flame-seared salmon, seasoned rice, yuzu aioli.",
    price: "₱580",
    image:
      "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Wagyu A5",
    category: "Robata",
    description: "Japanese A5 wagyu, charcoal-grilled, sea salt.",
    price: "₱1,850",
    image:
      "https://images.unsplash.com/photo-1785733690832-eabe6e6d5c84?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Dragon Roll",
    category: "Sushi",
    description: "Prawn tempura, avocado, eel glaze, sesame.",
    price: "₱650",
    image:
      "https://images.unsplash.com/photo-1579584425555-c3ce17fd4351?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Miso Black Cod",
    category: "Robata",
    description: "Miso-marinated cod, seasonal greens, citrus.",
    price: "₱980",
    image:
      "https://images.unsplash.com/photo-1519708227418-c8fd9a32b7a2?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Matcha Tiramisu",
    category: "Dessert",
    description: "Ceremonial matcha, mascarpone, delicate cocoa.",
    price: "₱380",
    image:
      "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?auto=format&fit=crop&w=900&q=85",
  },
  {
    name: "Japanese Cheesecake",
    category: "Dessert",
    description: "Light, cloud-soft cheesecake with seasonal fruit.",
    price: "₱350",
    image:
      "https://images.unsplash.com/photo-1565958011703-44f9829ba187?auto=format&fit=crop&w=900&q=85",
  },
];

const categories = ["All", "Sushi", "Robata", "Dessert"];

// Sample details for this demo site. Replace them with the restaurant's own.
const contact = {
  street: "Ground Floor, 30th Street corner 9th Avenue",
  area: "Bonifacio Global City, Taguig, Metro Manila",
  phone: "+63 2 8555 0142",
  email: "reservations@kora-dining.example",
  mapEmbed:
    "https://maps.google.com/maps?q=14.5509,121.0509&z=16&output=embed",
  mapLink:
    "https://www.google.com/maps/search/?api=1&query=14.5509,121.0509",
};

function App() {
  const [activeCategory, setActiveCategory] = useState("All");
  const [menuOpen, setMenuOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const filteredDishes =
    activeCategory === "All"
      ? dishes
      : dishes.filter((dish) => dish.category === activeCategory);

  function handleReservation(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitted(true);
  }

  return (
    <main>
      <header className="navbar">
        <a className="logo" href="#home" onClick={() => setMenuOpen(false)}>
          KŌRA<span>.</span>
        </a>

        <button
          className="mobile-toggle"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Toggle navigation"
        >
          {menuOpen ? "✕" : "☰"}
        </button>

        <nav className={menuOpen ? "nav-links open" : "nav-links"}>
          <a href="#story" onClick={() => setMenuOpen(false)}>Our Story</a>
          <a href="#menu" onClick={() => setMenuOpen(false)}>The Menu</a>
          <a href="#experience" onClick={() => setMenuOpen(false)}>Experience</a>
          <a href="#visit" onClick={() => setMenuOpen(false)}>Visit</a>
          <a
            className="nav-reserve"
            href="#reservation"
            onClick={() => setMenuOpen(false)}
          >
            Reserve a Table <span>↗</span>
          </a>
        </nav>
      </header>

      <section className="hero" id="home">
        <div className="hero-overlay" />
        <div className="hero-content">
          <p className="eyebrow">A MODERN JAPANESE DINING EXPERIENCE</p>
          <h1>
            The art of
            <br />
            <em>less,</em> perfected.
          </h1>
          <p className="hero-description">
            Rooted in Japanese tradition. Defined by the beauty of simplicity.
            Made to be remembered.
          </p>
          <div className="hero-actions">
            <a href="#menu" className="button button-gold">
              Explore the Menu <span>↗</span>
            </a>
            <a href="#story" className="text-link">
              Discover KŌRA <span>↓</span>
            </a>
          </div>
        </div>
        <div className="hero-bottom">
          <span>JAPANESE CUISINE · CONTEMPORARY SOUL</span>
          <span>EST. MMXXIV</span>
        </div>
        <span className="hero-kanji" aria-hidden="true">和</span>
      </section>

      <section className="intro section-padding" id="story">
        <div className="section-label">
          <span>01</span>
          <span>THE KŌRA PHILOSOPHY</span>
        </div>
        <div className="intro-content">
          <p className="eyebrow">LESS, BUT NEVER ORDINARY</p>
          <h2>
            Beauty lives in
            <br />
            <em>the details.</em>
          </h2>
          <p className="intro-copy">
            At KŌRA, we believe extraordinary dining begins with intention.
            The finest ingredients, the patience of the craft, and the quiet
            moments that turn a meal into a memory.
          </p>
          <a href="#experience" className="underlined-link">
            The KŌRA experience <span>↗</span>
          </a>
        </div>
        <div className="intro-image">
          <img
            src="https://images.unsplash.com/photo-1552566626-52f8b828add9?auto=format&fit=crop&w=1200&q=85"
            alt="Warm, intimate restaurant interior"
          />
          <span className="image-caption">A PLACE TO SLOW DOWN.</span>
        </div>
      </section>

      <section className="menu-section section-padding" id="menu">
        <div className="section-label">
          <span>02</span>
          <span>CURATED WITH INTENTION</span>
        </div>
        <div className="menu-heading">
          <div>
            <p className="eyebrow">FROM OUR KITCHEN</p>
            <h2>A taste of <em>KŌRA.</em></h2>
          </div>
          <p>
            Honoring the ingredient.
            <br />
            Respecting the process.
          </p>
        </div>

        <div className="menu-filters">
          {categories.map((category) => (
            <button
              key={category}
              className={activeCategory === category ? "filter active" : "filter"}
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        <div className="dish-grid">
          {filteredDishes.map((dish) => (
            <article className="dish-card" key={dish.name}>
              <div className="dish-image">
                <img src={dish.image} alt={dish.name} loading="lazy" />
                <span className="dish-category">{dish.category}</span>
              </div>
              <div className="dish-info">
                <div>
                  <h3>{dish.name}</h3>
                  <p>{dish.description}</p>
                </div>
                <span className="dish-price">{dish.price}</span>
              </div>
            </article>
          ))}
        </div>
        <p className="menu-note">
          A selection from our menu. Ingredients and availability may vary.
        </p>
      </section>

      <section className="experience" id="experience">
        <div className="experience-image" />
        <div className="experience-content">
          <p className="eyebrow">03 — BEYOND THE PLATE</p>
          <h2>
            Not just a meal.
            <br />
            <em>A moment.</em>
          </h2>
          <p>
            Soft lighting. Thoughtful service. The subtle rhythm of an open
            kitchen. Every element is considered, giving you room to connect,
            celebrate, and simply be present.
          </p>
          <a href="#reservation" className="button button-outline">
            Find Your Table <span>↗</span>
          </a>
        </div>
      </section>

      <section className="reservation section-padding" id="reservation">
        <div className="section-label">
          <span>04</span>
          <span>YOUR TABLE AWAITS</span>
        </div>
        <div className="reservation-layout">
          <div className="reservation-copy">
            <p className="eyebrow">MAKE IT A MOMENT</p>
            <h2>We saved you <em>a place.</em></h2>
            <p>
              Join us for an evening of considered flavors, meaningful
              conversations, and Japanese hospitality.
            </p>
            <div className="reservation-detail">
              <span>OPENING HOURS</span>
              <p>Tuesday – Sunday</p>
              <p>5:00 PM – 10:00 PM</p>
            </div>
          </div>

          <form className="reservation-form" onSubmit={handleReservation}>
            {submitted ? (
              <div className="success-message">
                <span>ありがとうございます</span>
                <h3>Thank you for your request.</h3>
                <p>
                  This demo form is not connected to a booking system yet.
                  Your reservation has not been sent to the restaurant.
                </p>
                <button
                  type="button"
                  className="underlined-link"
                  onClick={() => setSubmitted(false)}
                >
                  Make another request ↗
                </button>
              </div>
            ) : (
              <>
                <div className="form-row">
                  <label>
                    YOUR NAME
                    <input name="name" placeholder="Full name" required />
                  </label>
                  <label>
                    EMAIL ADDRESS
                    <input
                      name="email"
                      type="email"
                      placeholder="you@example.com"
                      required
                    />
                  </label>
                </div>
                <div className="form-row">
                  <label>
                    DATE
                    <input name="date" type="date" required />
                  </label>
                  <label>
                    GUESTS
                    <select name="guests" defaultValue="2">
                      <option value="1">1 Guest</option>
                      <option value="2">2 Guests</option>
                      <option value="3">3 Guests</option>
                      <option value="4">4 Guests</option>
                      <option value="5+">5+ Guests</option>
                    </select>
                  </label>
                </div>
                <label>
                  YOUR PREFERRED TIME
                  <select name="time" defaultValue="7:00 PM">
                    <option>5:00 PM</option>
                    <option>6:00 PM</option>
                    <option>7:00 PM</option>
                    <option>8:00 PM</option>
                    <option>9:00 PM</option>
                  </select>
                </label>
                <button type="submit" className="button button-gold submit-button">
                  Request a Reservation <span>↗</span>
                </button>
                <p className="form-note">
                  Demo only — no booking is sent or confirmed.
                </p>
              </>
            )}
          </form>
        </div>
      </section>

      <section className="visit section-padding" id="visit">
        <div className="section-label">
          <span>05</span>
          <span>FIND US</span>
        </div>
        <div className="visit-layout">
          <div className="visit-copy">
            <p className="eyebrow">VISIT KŌRA</p>
            <h2>
              In the heart
              <br />
              <em>of the city.</em>
            </h2>
            <div className="visit-details">
              <div>
                <span>ADDRESS</span>
                <p>{contact.street}</p>
                <p>{contact.area}</p>
              </div>
              <div>
                <span>RESERVATIONS</span>
                <p>{contact.phone}</p>
                <p>{contact.email}</p>
              </div>
              <div>
                <span>OPENING HOURS</span>
                <p>Tuesday – Sunday, 5:00 PM – 10:00 PM</p>
                <p>Closed on Mondays</p>
              </div>
            </div>
            <a
              className="underlined-link"
              href={contact.mapLink}
              target="_blank"
              rel="noreferrer"
            >
              Get directions <span>↗</span>
            </a>
            <p className="sample-note">
              Sample address and contact details for this demo site.
            </p>
          </div>
          <div className="visit-map">
            <iframe
              title="Map showing where KŌRA is"
              src={contact.mapEmbed}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      <footer className="footer">
        <a className="logo" href="#home">KŌRA<span>.</span></a>
        <p>Tradition, with a modern soul.</p>
        <address className="footer-address">
          {contact.street}, {contact.area} · {contact.phone}
        </address>
        <div className="footer-bottom">
          <span>© 2026 KŌRA JAPANESE DINING</span>
          <a href="#home">BACK TO TOP ↑</a>
        </div>
      </footer>
    </main>
  );
}

export default App;
