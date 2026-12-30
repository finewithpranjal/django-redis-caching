
import { useEffect, useState } from "react";
import "./Admin.css";

const API_URL = "/products/";

const emptyForm = {
  name: "",
  description: "",
  price: "",
  stock: "",
};

function Admin() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showAddProduct, setShowAddProduct] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const [deletingId, setDeletingId] = useState(null);
  const [deleteError, setDeleteError] = useState("");

  const fetchProducts = async () => {
    try {
      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Could not load products.");
      }

      const data = await response.json();
      setProducts(data);
      setError("");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const closeModal = () => {
    setShowAddProduct(false);
    setEditingProduct(null);
    setFormError("");
    setFormData(emptyForm);
  };

  const openAddModal = () => {
    setEditingProduct(null);
    setFormData(emptyForm);
    setFormError("");
    setShowAddProduct(true);
  };

  const openEditModal = (product) => {
    setEditingProduct(product);

    setFormData({
      name: product.name,
      description: product.description || "",
      price: product.price,
      stock: String(product.stock),
    });

    setFormError("");
    setShowAddProduct(true);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    setFormError("");

    if (
      !formData.name.trim() ||
      !formData.description.trim() ||
      formData.price === "" ||
      formData.stock === ""
    ) {
      setFormError("Please fill in all fields.");
      return;
    }

    if (
      !Number.isFinite(Number(formData.price)) ||
      Number(formData.price) <= 0
    ) {
      setFormError("Enter a valid price greater than zero.");
      return;
    }

    if (
      !Number.isInteger(Number(formData.stock)) ||
      Number(formData.stock) < 0
    ) {
      setFormError("Stock must be a non-negative whole number.");
      return;
    }

    setSaving(true);

    const payload = {
      name: formData.name.trim(),
      description: formData.description.trim(),
      price: Number(formData.price).toFixed(2),
      stock: Number(formData.stock),
    };

    try {
      const isEditing = Boolean(editingProduct);

      const url = isEditing
        ? `${API_URL}${editingProduct.id}/`
        : API_URL;

      const response = await fetch(url, {
        method: isEditing ? "PATCH" : "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const data = await response.json();

        throw new Error(
          Object.values(data).flat().join(" ") ||
          "Unable to save product."
        );
      }

      await fetchProducts();
      closeModal();
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  };

  // DELETE PRODUCT
  const handleDeleteProduct = async (product) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${product.name}"?`
    );

    if (!confirmed) return;

    setDeletingId(product.id);
    setDeleteError("");

    try {
      const response = await fetch(`${API_URL}${product.id}/`, {
        method: "DELETE",
      });

      if (!response.ok) {
        throw new Error("Unable to delete product.");
      }

      await fetchProducts();
    } catch (err) {
      setDeleteError(err.message);
    } finally {
      setDeletingId(null);
    }
  };

  const totalStock = products.reduce(
    (total, product) => total + product.stock,
    0
  );

  const inventoryValue = products.reduce(
    (total, product) =>
      total + Number(product.price) * product.stock,
    0
  );

  return (
    <main className="admin-page">
      <header className="admin-navbar">
        <a href="/" className="admin-logo">
          AUREL<span>.</span>
        </a>

        <div className="admin-nav-center">
          <span className="admin-status-dot" />
          MANAGEMENT STUDIO
        </div>

        <a href="/" className="admin-store-link">
          View Store ↗
        </a>
      </header>

      <div className="admin-container">
        <section className="admin-welcome">
          <div>
            <p className="admin-eyebrow">AUREL / CONTROL CENTER</p>
            <h1>Overview<span>.</span></h1>
            <p className="admin-subtitle">
              Manage your collection. Everything in one place.
            </p>
          </div>

          <div className="admin-date">
            <span>WORKSPACE</span>
            <strong>PRODUCT MANAGEMENT</strong>
          </div>
        </section>

        {error && <div className="admin-error">{error}</div>}

        <section className="admin-stats">
          <article className="admin-stat-card">
            <span>TOTAL PRODUCTS</span>
            <strong>{loading ? "—" : products.length}</strong>
            <small>Products in your collection</small>
          </article>

          <article className="admin-stat-card">
            <span>TOTAL INVENTORY</span>
            <strong>{loading ? "—" : totalStock}</strong>
            <small>Units available in stock</small>
          </article>

          <article className="admin-stat-card">
            <span>INVENTORY VALUE</span>
            <strong>
              {loading
                ? "—"
                : `₹${inventoryValue.toLocaleString("en-IN", {
                    maximumFractionDigits: 2,
                  })}`}
            </strong>
            <small>Current stock value</small>
          </article>
        </section>

        <section className="admin-products-section">
          <div className="admin-section-heading">
            <div>
              <p className="admin-eyebrow">YOUR INVENTORY</p>
              <h2>Products.</h2>
            </div>

            <button
              className="admin-add-button"
              onClick={openAddModal}
            >
              + Add Product
            </button>
          </div>

          {deleteError && (
            <div className="admin-error">{deleteError}</div>
          )}

          <div className="admin-table-wrapper">
            {loading ? (
              <div className="admin-message">
                Loading your collection...
              </div>
            ) : error ? (
              <div className="admin-message">
                Unable to load products.
              </div>
            ) : products.length === 0 ? (
              <div className="admin-message">
                No products available.
              </div>
            ) : (
              <table className="admin-table">
                <thead>
                  <tr>
                    <th>PRODUCT</th>
                    <th>PRICE</th>
                    <th>STOCK</th>
                    <th>STATUS</th>
                    <th>ACTIONS</th>
                  </tr>
                </thead>

                <tbody>
                  {products.map((product) => (
                    <tr key={product.id}>
                      <td>
                        <div className="admin-product-name">
                          <span className="admin-product-icon">
                            {product.name.charAt(0).toUpperCase()}
                          </span>

                          <div>
                            <strong>{product.name}</strong>
                            <small>Product #{product.id}</small>
                          </div>
                        </div>
                      </td>

                      <td>
                        ₹{Number(product.price).toLocaleString("en-IN")}
                      </td>

                      <td>{product.stock} units</td>

                      <td>
                        <span
                          className={
                            product.stock > 0
                              ? "admin-stock-status available"
                              : "admin-stock-status unavailable"
                          }
                        >
                          {product.stock > 0 ? "In Stock" : "Out of Stock"}
                        </span>
                      </td>

                      <td>
                        <div className="admin-row-actions">
                          <button
                            className="admin-edit-button"
                            onClick={() => openEditModal(product)}
                          >
                            Edit ↗
                          </button>

                          <button
                            className="admin-delete-button"
                            onClick={() => handleDeleteProduct(product)}
                            disabled={deletingId === product.id}
                          >
                            {deletingId === product.id
                              ? "Deleting..."
                              : "Delete"}
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>

          <div className="admin-table-footer">
            <span>Showing {loading ? "—" : products.length} products</span>
            <span>CONNECTED TO DJANGO API</span>
          </div>
        </section>

        <footer className="admin-footer">
          <span>AUREL. OBJECTS. ELEVATED.</span>
          <span>ADMIN WORKSPACE · 2026</span>
        </footer>
      </div>

      {showAddProduct && (
        <div
          className="admin-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !saving) closeModal();
          }}
        >
          <div className="admin-modal">
            <div className="admin-modal-header">
              <div>
                <p className="admin-eyebrow">AUREL / INVENTORY</p>

                <h2>
                  {editingProduct ? "Edit Product" : "New Product"}
                  <span>.</span>
                </h2>

                <p>
                  {editingProduct
                    ? `Editing product #${editingProduct.id}`
                    : "Add a new object to your collection."}
                </p>
              </div>

              <button
                type="button"
                className="admin-modal-close"
                onClick={closeModal}
                disabled={saving}
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSaveProduct}>
              <label>
                PRODUCT NAME
                <input
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="e.g. Wireless Headphones"
                  required
                />
              </label>

              <label>
                DESCRIPTION
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe your product..."
                  rows="4"
                  required
                />
              </label>

              <div className="admin-form-row">
                <label>
                  PRICE (₹)
                  <input
                    type="number"
                    name="price"
                    value={formData.price}
                    onChange={handleChange}
                    placeholder="2499"
                    min="0.01"
                    step="0.01"
                    required
                  />
                </label>

                <label>
                  STOCK
                  <input
                    type="number"
                    name="stock"
                    value={formData.stock}
                    onChange={handleChange}
                    placeholder="25"
                    min="0"
                    step="1"
                    required
                  />
                </label>
              </div>

              {formError && (
                <div className="admin-form-error">{formError}</div>
              )}

              <div className="admin-modal-actions">
                <button
                  type="button"
                  className="admin-cancel-button"
                  onClick={closeModal}
                  disabled={saving}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="admin-save-button"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingProduct
                      ? "Update Product ↗"
                      : "Save Product ↗"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </main>
  );
}

export default Admin;
