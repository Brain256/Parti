import { Navigate, Route, Routes } from "react-router-dom";
import { Layout } from "./components/Layout";
import { Home } from "./pages/Home";
import { Brief } from "./pages/Brief";
import { Search } from "./pages/Search";
import { ProjectDetail } from "./pages/ProjectDetail";
import { Compare } from "./pages/Compare";
import { CollectionBoard } from "./pages/CollectionBoard";
import { NotFound } from "./pages/NotFound";

export function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="brief" element={<Brief />} />
        <Route path="search" element={<Search />} />
        <Route path="p/:slug" element={<ProjectDetail />} />
        <Route path="compare" element={<Compare />} />
        <Route path="collections" element={<Navigate to="/collections/arch-392" replace />} />
        <Route path="collections/:id" element={<CollectionBoard />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  );
}
