import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { 
  Plus, 
  Edit, 
  Trash2, 
  LogOut, 
  Search, 
  BarChart3, 
  Package, 
  DollarSign, 
  TrendingUp, 
  Filter,
  Grid3X3,
  List,
  Eye,
  ExternalLink,
  ShoppingCart,
  Heart,
  Star,
  Sparkles,
  Bot
} from "lucide-react";
import { toast } from "sonner";
import { productAPI, Product } from "@/lib/supabase";
import { supabase } from "@/integrations/supabase/client";

const ModernAdminDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [bulkSelected, setBulkSelected] = useState<string[]>([]);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [generatingReview, setGeneratingReview] = useState<string | null>(null);
  const navigate = useNavigate();
  const { user, signOut, loading: authLoading } = useAuth();

  const categories = ["all", "Transporte", "Brinquedos", "Roupas", "Móveis", "Higiene", "Alimentação", "Segurança"];

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }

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

  const generateAIReview = async (productId: string) => {
    setGeneratingReview(productId);
    try {
      const { data, error } = await supabase.functions.invoke('generate-product-review', {
        body: { productId }
      });

      if (error) throw error;

      toast.success("Avaliação IA gerada com sucesso!", {
        description: "Uma avaliação detalhada foi criada usando inteligência artificial.",
        duration: 5000,
      });

      // Show the review in a dialog or modal
      const reviewWindow = window.open('', '_blank', 'width=800,height=600');
      if (reviewWindow) {
        reviewWindow.document.write(`
          <html>
            <head>
              <title>Avaliação IA - ${data.productName}</title>
              <style>
                body { font-family: Arial, sans-serif; padding: 20px; line-height: 1.6; }
                h1 { color: #333; border-bottom: 2px solid #f0a5c4; padding-bottom: 10px; }
                .review { background: #f9f9f9; padding: 20px; border-radius: 8px; margin-top: 20px; }
                .header { background: linear-gradient(135deg, #a8e6cf, #ffd3e1); padding: 15px; border-radius: 8px; margin-bottom: 20px; }
              </style>
            </head>
            <body>
              <div class="header">
                <h1>📊 Avaliação Inteligente do Produto</h1>
                <p><strong>Produto:</strong> ${data.productName}</p>
                <p><em>Gerado automaticamente por IA Gemini</em></p>
              </div>
              <div class="review">
                ${data.review.replace(/\n/g, '<br>')}
              </div>
            </body>
          </html>
        `);
      }

    } catch (error: any) {
      toast.error("Erro ao gerar avaliação IA: " + error.message);
    } finally {
      setGeneratingReview(null);
    }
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
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-baby-blue/20 via-baby-pink/20 to-baby-yellow/20">
        <div className="text-center space-y-4">
          <div className="relative">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin mx-auto"></div>
            <div className="w-12 h-12 border-4 border-baby-blue/30 border-t-baby-blue rounded-full animate-spin mx-auto absolute top-2 left-1/2 transform -translate-x-1/2 animate-pulse"></div>
          </div>
          <p className="text-lg font-medium text-muted-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-baby-blue/10 via-baby-pink/10 to-baby-yellow/10">
      {/* Header moderno */}
      <div className="bg-white/80 backdrop-blur-lg border-b border-border/50 sticky top-0 z-50">
        <div className="container mx-auto px-6 py-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="space-y-1">
              <h1 className="text-2xl lg:text-3xl font-bold bg-gradient-to-r from-primary via-baby-pink to-baby-blue bg-clip-text text-transparent">
                Dashboard Administrativo
              </h1>
              <p className="text-sm text-muted-foreground">
                Gerencie produtos da Morada do Soninho • {totalProducts} produtos cadastrados
              </p>
            </div>
            
            <div className="flex flex-col sm:flex-row gap-2">
              <Button 
                onClick={() => navigate("/admin/produto/novo")} 
                className="bg-gradient-to-r from-primary to-baby-pink hover:from-primary/90 hover:to-baby-pink/90 text-white shadow-lg"
                size="lg"
              >
                <Plus className="w-4 h-4 mr-2" />
                Novo Produto
              </Button>
              <Button onClick={handleLogout} variant="outline" size="lg">
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </div>

      <div className="container mx-auto p-6 space-y-8">
        {/* Estatísticas melhoradas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-primary">Total de Produtos</CardTitle>
              <div className="p-2 bg-primary/10 rounded-full">
                <Package className="h-5 w-5 text-primary" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-primary">{totalProducts}</div>
              <p className="text-xs text-muted-foreground mt-1">produtos cadastrados</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-baby-blue/10 to-baby-blue/5 border-baby-blue/20 shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-baby-blue">Preço Médio</CardTitle>
              <div className="p-2 bg-baby-blue/10 rounded-full">
                <DollarSign className="h-5 w-5 text-baby-blue" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-baby-blue">R$ {averagePrice.toFixed(2)}</div>
              <p className="text-xs text-muted-foreground mt-1">preço médio dos produtos</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-baby-pink/10 to-baby-pink/5 border-baby-pink/20 shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-baby-pink">Categoria Popular</CardTitle>
              <div className="p-2 bg-baby-pink/10 rounded-full">
                <TrendingUp className="h-5 w-5 text-baby-pink" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-xl font-bold text-baby-pink">
                {categoryStats.length > 0 ? categoryStats.reduce((a, b) => a.count > b.count ? a : b).category : "N/A"}
              </div>
              <p className="text-xs text-muted-foreground mt-1">categoria com mais produtos</p>
            </CardContent>
          </Card>
          
          <Card className="bg-gradient-to-br from-baby-yellow/10 to-baby-yellow/5 border-baby-yellow/20 shadow-lg hover:shadow-xl transition-all">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-baby-yellow">Resultados</CardTitle>
              <div className="p-2 bg-baby-yellow/10 rounded-full">
                <BarChart3 className="h-5 w-5 text-baby-yellow" />
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-baby-yellow">{filteredProducts.length}</div>
              <p className="text-xs text-muted-foreground mt-1">produtos filtrados</p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros modernos */}
        <Card className="shadow-lg bg-white/80 backdrop-blur-sm">
          <CardHeader>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="h-5 w-5 text-primary" />
                <CardTitle>Filtros e Ações</CardTitle>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant={viewMode === 'grid' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('grid')}
                >
                  <Grid3X3 className="h-4 w-4" />
                </Button>
                <Button
                  variant={viewMode === 'list' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setViewMode('list')}
                >
                  <List className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Buscar produtos por nome ou descrição..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 bg-white/50"
                  />
                </div>
              </div>
              
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger className="w-full lg:w-56 bg-white/50">
                  <SelectValue placeholder="Selecionar categoria" />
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

            {/* Ações em massa melhoradas */}
            {bulkSelected.length > 0 && (
              <>
                <Separator />
                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 bg-destructive/5 border border-destructive/20 rounded-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-destructive rounded-full animate-pulse"></div>
                    <span className="font-medium text-destructive">
                      {bulkSelected.length} produto{bulkSelected.length > 1 ? 's' : ''} selecionado{bulkSelected.length > 1 ? 's' : ''}
                    </span>
                  </div>
                  <div className="flex gap-2">
                    <Button size="sm" variant="destructive" onClick={handleBulkDelete}>
                      <Trash2 className="w-4 h-4 mr-1" />
                      Excluir Selecionados
                    </Button>
                    <Button size="sm" variant="outline" onClick={clearSelection}>
                      Limpar Seleção
                    </Button>
                  </div>
                </div>
              </>
            )}

            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={selectAllFiltered}>
                Selecionar Todos Visíveis ({filteredProducts.length})
              </Button>
              {bulkSelected.length > 0 && (
                <Button size="sm" variant="outline" onClick={clearSelection}>
                  Limpar Seleção
                </Button>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Lista de Produtos */}
        {viewMode === 'grid' ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredProducts.map((product) => (
              <Card key={product.id} className={`group shadow-lg hover:shadow-xl transition-all duration-300 bg-white/80 backdrop-blur-sm ${bulkSelected.includes(product.id) ? 'ring-2 ring-primary shadow-primary/20' : ''}`}>
                <CardContent className="p-0">
                  <div className="relative">
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-full h-48 object-cover rounded-t-lg group-hover:scale-105 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    
                    {/* Checkbox e Badge */}
                    <div className="absolute top-3 left-3 flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={bulkSelected.includes(product.id)}
                        onChange={() => toggleBulkSelect(product.id)}
                        className="w-4 h-4 rounded border-2 border-white/50 bg-white/20 backdrop-blur-sm"
                      />
                      {product.category && (
                        <Badge variant="secondary" className="bg-white/90 text-primary">
                          {product.category}
                        </Badge>
                      )}
                    </div>

                    {/* Preço */}
                    <div className="absolute bottom-3 right-3">
                      <div className="bg-white/90 backdrop-blur-sm rounded-full px-3 py-1">
                        <span className="text-lg font-bold text-primary">
                          R$ {product.price.toFixed(2)}
                        </span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-4 space-y-3">
                    <div>
                      <h3 className="font-semibold text-lg group-hover:text-primary transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                        {product.description}
                      </p>
                    </div>

                    {product.affiliate_link && (
                      <div className="flex items-center gap-1 text-xs text-baby-blue">
                        <ExternalLink className="h-3 w-3" />
                        <span>Link de afiliado disponível</span>
                      </div>
                    )}
                    
                    <div className="flex gap-2 pt-2">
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
                        variant="secondary"
                        onClick={() => generateAIReview(product.id)}
                        disabled={generatingReview === product.id}
                        className="bg-gradient-to-r from-baby-blue to-baby-pink text-white"
                      >
                        {generatingReview === product.id ? (
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        ) : (
                          <Sparkles className="w-4 h-4" />
                        )}
                      </Button>
                      <Button 
                        size="sm" 
                        variant="destructive"
                        onClick={() => handleDeleteProduct(product.id)}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        ) : (
          <Card className="shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="p-0">
              <div className="divide-y divide-border/50">
                {filteredProducts.map((product) => (
                  <div key={product.id} className={`p-6 hover:bg-baby-blue/5 transition-colors ${bulkSelected.includes(product.id) ? 'bg-primary/5 border-l-4 border-l-primary' : ''}`}>
                    <div className="flex items-center gap-4">
                      <input
                        type="checkbox"
                        checked={bulkSelected.includes(product.id)}
                        onChange={() => toggleBulkSelect(product.id)}
                        className="w-4 h-4 rounded"
                      />
                      
                      <img 
                        src={product.image_url} 
                        alt={product.name}
                        className="w-16 h-16 object-cover rounded-lg"
                      />
                      
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-foreground">
                              {product.name}
                            </h3>
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {product.description}
                            </p>
                            <div className="flex items-center gap-4 mt-2">
                              {product.category && (
                                <Badge variant="outline" className="text-xs">
                                  {product.category}
                                </Badge>
                              )}
                              {product.affiliate_link && (
                                <div className="flex items-center gap-1 text-xs text-baby-blue">
                                  <ExternalLink className="h-3 w-3" />
                                  <span>Com afiliado</span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <div className="text-right">
                            <div className="text-2xl font-bold text-primary">
                              R$ {product.price.toFixed(2)}
                            </div>
                            <div className="flex gap-2 mt-2">
                              <Button 
                                size="sm" 
                                variant="outline"
                                onClick={() => navigate(`/admin/produto/${product.id}`)}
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
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}

        {filteredProducts.length === 0 && !loading && (
          <Card className="shadow-lg bg-white/80 backdrop-blur-sm">
            <CardContent className="py-16 text-center">
              <div className="space-y-4">
                <div className="w-16 h-16 mx-auto bg-baby-blue/10 rounded-full flex items-center justify-center">
                  <Package className="h-8 w-8 text-baby-blue" />
                </div>
                <div>
                  <h3 className="text-lg font-semibold mb-2">
                    {searchQuery || selectedCategory !== "all" 
                      ? "Nenhum produto encontrado" 
                      : "Nenhum produto cadastrado"
                    }
                  </h3>
                  <p className="text-muted-foreground mb-6">
                    {searchQuery || selectedCategory !== "all" 
                      ? "Tente ajustar os filtros para encontrar produtos." 
                      : "Comece adicionando seu primeiro produto à loja."
                    }
                  </p>
                </div>
                <Button 
                  onClick={() => navigate("/admin/produto/novo")} 
                  className="bg-gradient-to-r from-primary to-baby-pink hover:from-primary/90 hover:to-baby-pink/90 text-white shadow-lg"
                  size="lg"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  {searchQuery || selectedCategory !== "all" ? "Cadastrar Novo Produto" : "Cadastrar Primeiro Produto"}
                </Button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default ModernAdminDashboard;