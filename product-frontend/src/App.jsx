import { Routes, Route, Navigate } from "react-router-dom";
import Storefront from "./Storefront";
import Admin from "./admin/Admin";
import ProductDetail from "./ProductDetail";

function App() {
  return (
    <Routes>
      <Route path="/" element={<Storefront />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="/product/:id" element={<ProductDetail />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;