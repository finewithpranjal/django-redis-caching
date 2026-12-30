
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import "./App.css";

const API_URL = "/products/";

const fallbackImage =
  "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=900&q=90";

function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProduct = async () => {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(`${API_URL}${id}/`);

        if (!response.ok) {
          throw new Error("Unable to fetch product details.");
        }

        const data = await response.json();

        setProduct({
          ...data,
          price: Number(data.price),
          image: data.image || fallbackImage,
        });
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <main className="product-detail-page">
        <p className="eyebrow">AUREL / PRODUCT</p>
        <h1>Loading product...</h1>
      </main>
    );
  }

  if (error || !product) {
    return (
      <main className="product-detail-page">
        <p className="eyebrow">AUREL / PRODUCT</p>
        <h1>Product not found.</h1>
        <p>{error}</p>
        <button onClick={() => navigate("/")}>
          Back to Store
        </button>
      </main>
    );
  }

  return (
    <main className="product-detail-page">
      <header className="product-detail-navbar">
        <a className="logo" href="/">
          AUREL<span>.</span>
        </a>

        <button onClick={() => navigate("/")}>
          ← Back to Store
        </button>
      </header>

      <section className="product-detail-content">
        <div className="product-detail-image">
          <img src={product.image} alt={product.name} />
        </div>

        <div className="product-detail-info">
          <p className="eyebrow">
            AUREL / OBJECT #{product.id}
          </p>

          <h1>{product.name}</h1>

          <div className="product-detail-price">
            ₹{product.price.toLocaleString("en-IN")}
          </div>

          <div className="product-detail-line" />

          <p className="product-detail-description">
            {product.description || "No description available."}
          </p>

          <p className="product-detail-stock">
            {product.stock > 0
              ? `${product.stock} units available`
              : "Currently out of stock"}
          </p>

          <button
            className="product-detail-back"
            onClick={() => navigate("/")}
          >
            Continue Exploring ↗
          </button>

          <p className="product-detail-note">
            THE ART OF EVERYDAY LIVING
          </p>
        </div>
      </section>
    </main>
  );
}

export default ProductDetail;
