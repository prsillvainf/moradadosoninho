import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";
import { ProductCompareProvider } from "./contexts/ProductCompareContext";
import Index from "./pages/Index";
import Products from "./pages/Products";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import AdminDashboard from "./pages/AdminDashboard";
import ModernAdminDashboard from "./pages/ModernAdminDashboard";
import ImprovedAdminDashboard from "./pages/ImprovedAdminDashboard";
import UserManagement from "./pages/UserManagement";
import ProductForm from "./pages/ProductForm";
import EnhancedProductForm from "./pages/EnhancedProductForm";
import MultiStoreProductForm from "./pages/MultiStoreProductForm";
import Favorites from "./pages/Favorites";
import Compare from "./pages/Compare";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <AuthProvider>
      <ProductCompareProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="/produtos" element={<Products />} />
              <Route path="/favoritos" element={<Favorites />} />
              <Route path="/comparar" element={<Compare />} />
              <Route path="/login" element={<Login />} />
              <Route path="/admin" element={<ImprovedAdminDashboard />} />
              <Route path="/admin/dashboard" element={<AdminDashboard />} />
              <Route path="/admin/modern" element={<ModernAdminDashboard />} />
              <Route path="/admin/improved" element={<ImprovedAdminDashboard />} />
              <Route path="/admin/usuarios" element={<UserManagement />} />
              <Route path="/admin/produto/novo" element={<ProductForm />} />
              <Route path="/admin/produto/:id" element={<EnhancedProductForm />} />
              <Route path="/admin/produto-multi-loja" element={<MultiStoreProductForm />} />
              {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </ProductCompareProvider>
    </AuthProvider>
  </QueryClientProvider>
);

export default App;