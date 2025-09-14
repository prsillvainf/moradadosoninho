import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Edit, Trash2, LogOut, Search, BarChart3, Package, DollarSign, TrendingUp, Upload, FileUp } from "lucide-react";
import { toast } from "sonner";
import { productAPI, Product } from "@/lib/supabase";

const AdminDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);
  const navigate = useNavigate();
  const { user, signOut, loading: authLoading } = useAuth();

  const categories = ["all", "Transporte", "Brinquedos", "Roupas", "Móveis", "Higiene", "Alimentação", "Segurança"];

  useEffect(() => {
    // Redirect if not authenticated
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }

    // Load products if authenticated
    if (user) {
      loadProducts();
    }
  }, [user, authLoading, navigate]);

  useEffect(() => {
    filterProducts();
  }, [products, searchQuery, selectedCategory]);

  const loadProducts = async () => {
    try {
      const { products: productList } = await productAPI.getProducts(1, 100);
      setProducts(productList);
    } catch (error: any) {
      toast.error("Erro ao carregar produtos: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const filterProducts = () => {
    let filtered = products;
    
    if (searchQuery) {
      filtered = filtered.filter(p => 
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }
    
    if (selectedCategory !== "all") {
      filtered = filtered.filter(p => p.category === selectedCategory);
    }
    
    setFilteredProducts(filtered);
  };

  const handleLogout = async () => {
    try {
      await signOut();
      navigate("/");
      toast.success("Logout realizado com sucesso!");
    } catch (error: any) {
      toast.error("Erro ao fazer logout: " + error.message);
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Tem certeza que deseja excluir este produto?")) return;
    
    try {
      await productAPI.deleteProduct(id);
      setProducts(products.filter(p => p.id !== id));
      toast.success("Produto excluído com sucesso!");
    } catch (error: any) {
      toast.error("Erro ao excluir produto: " + error.message);
    }
  };

  const handleBulkDelete = async () => {
    if (bulkSelected.length === 0) return;
    if (!confirm(`Tem certeza que deseja excluir ${bulkSelected.length} produtos?`)) return;
    
    try {
      for (const id of bulkSelected) {
        await productAPI.deleteProduct(id);
      }
      setProducts(products.filter(p => !bulkSelected.includes(p.id)));
      setBulkSelected([]);
      toast.success(`${bulkSelected.length} produtos excluídos com sucesso!`);
    } catch (error: any) {
      toast.error("Erro ao excluir produtos: " + error.message);
    }
  };

  const toggleBulkSelect = (id: string) => {
    setBulkSelected(prev => 
      prev.includes(id) 
        ? prev.filter(selectedId => selectedId !== id)
        : [...prev, id]
    );
  };

  const selectAllFiltered = () => {
    const allIds = filteredProducts.map(p => p.id);
    setBulkSelected(allIds);
  };

  const clearSelection = () => {
    setBulkSelected([]);
  };

  // Estatísticas
  const totalProducts = products.length;
  const averagePrice = products.reduce((sum, p) => sum + p.price, 0) / products.length || 0;
  const categoryStats = categories.slice(1).map(cat => ({
    category: cat,
    count: products.filter(p => p.category === cat).length
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-baby">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">Dashboard Administrativo</h1>
            <p className="text-muted-foreground">Gerencie produtos da Morada do Soninho</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate("/admin/produto/novo")} variant="baby">
              <Plus className="w-4 h-4 mr-2" />
              Novo Produto
            </Button>
            <Button onClick={handleLogout} variant="outline">
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
              <Package className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{totalProducts}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Preço Médio</CardTitle>
              <DollarSign className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">R$ {averagePrice.toFixed(2)}</div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Categoria Mais Popular</CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                {categoryStats.length > 0 ? categoryStats.reduce((a, b) => a.count > b.count ? a : b).category : "N/A"}
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Produtos Filtrados</CardTitle>
              <BarChart3 className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{filteredProducts.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Filtros e Busca */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Filtros e Ações</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex flex-col md:flex-row gap-4 mb-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar produtos..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-48">
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(cat => (
                    <SelectItem key={cat} value={cat}>
                      {cat === "all" ? "Todas as Categorias" : cat}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {/* Ações em massa */}
            {bulkSelected.length > 0 && (
              <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                <span className="text-sm">{bulkSelected.length} produtos selecionados</span>
                <Button size="sm" variant="destructive" onClick={handleBulkDelete}>
                  <Trash2 className="w-4 h-4 mr-1" />
                  Excluir Selecionados
                </Button>
                <Button size="sm" variant="outline" onClick={clearSelection}>
                  Limpar Seleção
                </Button>
              </div>
            )}

            <div className="flex gap-2">
              <Button size="sm" variant="outline" onClick={selectAllFiltered}>
                Selecionar Todos Filtrados
              </Button>
              <Button size="sm" variant="outline" onClick={clearSelection}>
                Limpar Seleção
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Lista de Produtos */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredProducts.map((product) => (
            <Card key={product.id} className={`shadow-card hover:shadow-soft transition-shadow ${bulkSelected.includes(product.id) ? 'ring-2 ring-primary' : ''}`}>
              <CardHeader>
                <div className="flex items-start justify-between">
                  <input
                    type="checkbox"
                    checked={bulkSelected.includes(product.id)}
                    onChange={() => toggleBulkSelect(product.id)}
                    className="mt-1"
                  />
                  <img 
                    src={product.image_url} 
                    alt={product.name}
                    className="w-full h-48 object-cover rounded-md mb-4"
                  />
                </div>
                <CardTitle className="text-lg">{product.name}</CardTitle>
                <CardDescription className="line-clamp-2">{product.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="flex justify-between items-center mb-4">
                  <Badge variant="secondary">{product.category}</Badge>
                  <span className="text-xl font-bold text-primary">
                    R$ {product.price.toFixed(2)}
                  </span>
                </div>
                <div className="flex gap-2">
                  <Button 
                    size="sm" 
                    variant="outline"
                    onClick={() => navigate(`/admin/produto/${product.id}`)}
                    className="flex-1"
                  >
                    <Edit className="w-4 h-4 mr-1" />
                    Editar
                  </Button>
                  <Button 
                    size="sm" 
                    variant="destructive"
                    onClick={() => handleDeleteProduct(product.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredProducts.length === 0 && !loading && (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">
              {searchQuery || selectedCategory !== "all" 
                ? "Nenhum produto encontrado com os filtros aplicados." 
                : "Nenhum produto cadastrado ainda."
              }
            </p>
            <Button onClick={() => navigate("/admin/produto/novo")} variant="baby">
              <Plus className="w-4 h-4 mr-2" />
              Cadastrar Primeiro Produto
            </Button>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboard;