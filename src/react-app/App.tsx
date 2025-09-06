import { BrowserRouter as Router, Routes, Route } from "react-router";
import HomePage from "@/react-app/pages/Home";
import AdminPage from "@/react-app/pages/Admin";
import CategoryPage from "@/react-app/pages/Category";

export default function App() {
  return (
    <Router basename="">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/categoria/:categoryKey" element={<CategoryPage />} />
        <Route path="/admin" element={<AdminPage />} />
      </Routes>
    </Router>
  );
}
