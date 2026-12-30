
import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./App.css";

const API_URL = "/products/";

const fallbackImage =
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=90";

function App() {
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [cart, setCart] = useState([]);
  const [wishlist, setWishlist] = useState([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeHero, setActiveHero] = useState(0);
  const [hoveredNav, setHoveredNav] = useState(null);

  // Fetch products from Django backend
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(API_URL);

        if (!response.ok) {
          throw new Error("Unable to fetch products from backend.");
        }

        const data = await response.json();

        const formattedProducts = data.map((product) => ({
          ...product,
          price: Number(product.price),
          category: product.category || "Objects",
          image: product.image || fallbackImage,
          rating: product.rating || "New",
          reviews: product.reviews || 0,
          tag: product.tag || "AUREL OBJECT",
        }));

        setProducts(formattedProducts);
      } catch (err) {
        console.error("API Error:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  // Hero automatic slider
  useEffect(() => {
    if (products.length === 0) return;

    const interval = setInterval(() => {
      setActiveHero((current) => (current + 1) % products.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [products.length]);

  const categories = [
    "All",
    ...new Set(products.map((product) => product.category)),
  ];

  const featuredProduct = products[activeHero];

  const filteredProducts =
    activeCategory === "All"
      ? products
      : products.filter(
          (product) => product.category === activeCategory
        );

  const addToCart = (product) => {
    setCart((previous) => [...previous, product]);
  };

  const toggleWishlist = (id) => {
    setWishlist((previous) =>
      previous.includes(id)
        ? previous.filter((item) => item !== id)
        : [...previous, id]
    );
  };

  const handleTilt = (event) => {
    const card = event.currentTarget;
    const rect = card.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    card.style.setProperty("--rotateY", `${(x - 0.5) * 7}deg`);
    card.style.setProperty("--rotateX", `${(0.5 - y) * 7}deg`);
  };

  const resetTilt = (event) => {
    event.currentTarget.style.setProperty("--rotateX", "0deg");
    event.currentTarget.style.setProperty("--rotateY", "0deg");
  };

  const showPreviousProduct = () => {
    setActiveHero((current) =>
      current === 0 ? products.length - 1 : current - 1
    );
  };

  const showNextProduct = () => {
    setActiveHero((current) => (current + 1) % products.length);
  };

  const moveNavIndicator = (event) => {
    const link = event.currentTarget;

    setHoveredNav({
      left: link.offsetLeft,
      width: link.offsetWidth,
    });
  };

  return (
    <main className="store" id="home">
      <header className="navbar liquid-nav">
        <a className="logo" href="#home">
          AUREL<span>.</span>
        </a>

        <nav
          className="nav-links"
          onMouseLeave={() => setHoveredNav(null)}
        >
          <span
            className={`nav-indicator ${hoveredNav ? "visible" : ""}`}
            style={
              hoveredNav
                ? {
                    left: `${hoveredNav.left}px`,
                    width: `${hoveredNav.width}px`,
                  }
                : {}
            }
          />

          <a href="#home" onMouseEnter={moveNavIndicator}>
            Home
          </a>

          <a href="#collection" onMouseEnter={moveNavIndicator}>
            Collection
          </a>

          <a href="#about" onMouseEnter={moveNavIndicator}>
            Our Story
          </a>
        </nav>

        <button
          className="cart-button"
          onClick={() => alert(`Your bag has ${cart.length} item(s).`)}
        >
          Bag <span>{cart.length}</span>
        </button>
      </header>

      <section className="hero">
        {loading ? (
          <div className="hero-content">
            <p className="eyebrow">AUREL / COLLECTION</p>
            <h1 className="hero-title">Loading objects.</h1>
            <p className="hero-description">
              Discovering the collection...
            </p>
          </div>
        ) : error ? (
          <div className="hero-content">
            <p className="eyebrow">CONNECTION ERROR</p>
            <h1 className="hero-title">Something went wrong.</h1>
            <p className="hero-description">{error}</p>
          </div>
        ) : featuredProduct ? (
          <>
            <div className="hero-content" key={featuredProduct.id}>
              <div className="eyebrow">
                <span className="eyebrow-line" />
                {featuredProduct.category.toUpperCase()} / FEATURED OBJECT
              </div>

              <h1 className="hero-title">
                {featuredProduct.name.split(" ").slice(0, -1).join(" ")}
                <br />
                <span>{featuredProduct.name.split(" ").slice(-1)}</span>
              </h1>

              <p className="hero-description">
                {featuredProduct.description}
              </p>

              <div className="hero-price">
                ₹{featuredProduct.price.toLocaleString("en-IN")}
              </div>

              <button
                className="primary-button"
                onClick={() => navigate(`/product/${featuredProduct.id}`)}
              >
                Explore product <span>↗</span>
              </button>

              <div className="hero-note">
                <span>
                  0{activeHero + 1} / 0{products.length}
                </span>
                <span>THE ART OF EVERYDAY LIVING</span>
              </div>
            </div>

            <div className="hero-visual">
              <div className="hero-glow" />
              <div className="hero-ring ring-one" />
              <div className="hero-ring ring-two" />

              <div className="hero-stage">
                <img
                  key={featuredProduct.id}
                  className="hero-product hero-product-enter"
                  src={featuredProduct.image}
                  alt={featuredProduct.name}
                />
              </div>

              <div
                className="floating-label glass"
                key={`label-${featuredProduct.id}`}
              >
                <span>
                  FEATURED OBJECT / 00{activeHero + 1}
                </span>
                <strong>{featuredProduct.name}</strong>
              </div>

              <div className="floating-number">
                0{activeHero + 1}
              </div>

              <div className="hero-controls">
                <button
                  className="hero-arrow"
                  onClick={showPreviousProduct}
                  aria-label="Previous product"
                >
                  ‹
                </button>

                <div className="hero-dots">
                  {products.map((product, index) => (
                    <button
                      key={product.id}
                      className={
                        activeHero === index
                          ? "hero-dot active"
                          : "hero-dot"
                      }
                      onClick={() => setActiveHero(index)}
                      aria-label={`Show ${product.name}`}
                    />
                  ))}
                </div>

                <button
                  className="hero-arrow"
                  onClick={showNextProduct}
                  aria-label="Next product"
                >
                  ›
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="hero-content">
            <h1 className="hero-title">No products yet.</h1>
            <p className="hero-description">
              Your collection is waiting to be created.
            </p>
          </div>
        )}
      </section>

      <section className="collection" id="collection">
        <div className="section-heading">
          <div>
            <p className="eyebrow">THE COLLECTION</p>
            <h2>Selected pieces.</h2>
          </div>

          <p className="section-description">
            A thoughtful collection of objects
            made to elevate the everyday.
          </p>
        </div>

        <div className="category-list">
          {categories.map((category) => (
            <button
              key={category}
              className={
                activeCategory === category
                  ? "category active"
                  : "category"
              }
              onClick={() => setActiveCategory(category)}
            >
              {category}
            </button>
          ))}
        </div>

        {loading ? (
          <p>Loading collection...</p>
        ) : error ? (
          <p>Unable to load the collection.</p>
        ) : filteredProducts.length === 0 ? (
          <p>No products found.</p>
        ) : (
          <div className="product-grid">
            {filteredProducts.map((product) => (
              <article
                className="product-card"
                key={product.id}
                onClick={() => navigate(`/product/${product.id}`)}
                onMouseMove={handleTilt}
                onMouseLeave={resetTilt}
                style={{ cursor: "pointer" }}
              >
                <div className="product-image">
                  <span className="product-tag">
                    {product.tag}
                  </span>

                  <button
                    className={`wishlist-button ${
                      wishlist.includes(product.id) ? "liked" : ""
                    }`}
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleWishlist(product.id);
                    }}
                    aria-label="Toggle wishlist"
                  >
                    {wishlist.includes(product.id) ? "♥" : "♡"}
                  </button>

                  <div className="image-glow" />

                  <img
                    src={product.image}
                    alt={product.name}
                  />

                  <div className="image-dots">
                    <span className="selected-dot" />
                    <span />
                    <span />
                  </div>
                </div>

                <div className="product-info">
                  <div className="product-details">
                    <p>{product.category}</p>
                    <h3>{product.name}</h3>

                    <span className="product-description">
                      {product.description}
                    </span>

                    <div className="product-rating">
                      <span>★</span> {product.rating}
                      {product.reviews > 0 && (
                        <small>({product.reviews})</small>
                      )}
                    </div>

                    <small>Stock: {product.stock}</small>
                  </div>

                  <div className="product-purchase">
                    <strong>
                      ₹{product.price.toLocaleString("en-IN")}
                    </strong>

                    <button
                      className="quick-add"
                      onClick={(event) => {
                        event.stopPropagation();
                        addToCart(product);
                      }}
                      aria-label={`Add ${product.name} to bag`}
                    >
                      +
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="manifesto" id="about">
        <div className="manifesto-orb" />

        <p className="eyebrow">OUR PHILOSOPHY</p>

        <h2>
          Good design is
          <br />
          <span>felt, not explained.</span>
        </h2>

        <p className="manifesto-description">
          We believe the best things in life don't need
          to be complicated. Just considered.
        </p>
      </section>

      <footer className="footer">
        <a className="logo" href="#home">
          AUREL<span>.</span>
        </a>

        <p>Objects. Elevated.</p>
        <span>© 2026 AUREL STUDIO</span>
      </footer>
    </main>
  );
}

export default App;
