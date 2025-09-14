import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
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
  Users, 
  Tag,
  Settings,
  Home,
  Upload,
  Brain,
  ShoppingCart
} from "lucide-react";
import { toast } from "sonner";
import { productAPI, Product } from "@/lib/supabase";
import MultiStoreProductForm from "./MultiStoreProductForm";
import CSVUploadComponent from "@/components/CSVUploadComponent";
import GeminiVerificationComponent from "@/components/GeminiVerificationComponent";
import ProductMultiStoreList from "./ProductMultiStoreList";

const ImprovedAdminDashboard = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<string[]>([
    "Transporte", "Brinquedos", "Roupas", "Móveis", "Higiene", "Alimentação", "Segurança"
  ]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [activeTab, setActiveTab] = useState("dashboard");
  const navigate = useNavigate();
  const { user, signOut, loading: authLoading } = useAuth();

  // Estados para formulários
  const [newCategory, setNewCategory] = useState("");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);
  const [editCategoryValue, setEditCategoryValue] = useState("");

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

  // Funções para gerenciar categorias
  const handleAddCategory = () => {
    if (!newCategory.trim()) {
      toast.error("Nome da categoria é obrigatório");
      return;
    }
    
    if (categories.includes(newCategory)) {
      toast.error("Categoria já existe");
      return;
    }
    
    setCategories([...categories, newCategory]);
    setNewCategory("");
    toast.success("Categoria adicionada com sucesso!");
  };

  const handleEditCategory = (oldCategory: string) => {
    setEditingCategory(oldCategory);
    setEditCategoryValue(oldCategory);
  };

  const handleSaveCategory = () => {
    if (!editCategoryValue.trim()) {
      toast.error("Nome da categoria é obrigatório");
      return;
    }
    
    if (categories.includes(editCategoryValue) && editCategoryValue !== editingCategory) {
      toast.error("Categoria já existe");
      return;
    }
    
    setCategories(categories.map(cat => cat === editingCategory ? editCategoryValue : cat));
    setEditingCategory(null);
    setEditCategoryValue("");
    toast.success("Categoria atualizada com sucesso!");
  };

  const handleDeleteCategory = (category: string) => {
    if (!confirm(`Tem certeza que deseja excluir a categoria "${category}"?`)) return;
    
    setCategories(categories.filter(cat => cat !== category));
    toast.success("Categoria excluída com sucesso!");
  };

  // Estatísticas
  const totalProducts = products.length;
  const averagePrice = products.reduce((sum, p) => sum + p.price, 0) / products.length || 0;
  const categoryStats = categories.map(cat => ({
    category: cat,
    count: products.filter(p => p.category === cat).length
  }));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-warm">
        <div className="text-center">
          <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary mx-auto"></div>
          <p className="mt-4 text-foreground">Carregando dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-warm">
      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-primary">Painel Administrativo</h1>
            <p className="text-muted-foreground">Gerencie produtos, categorias e usuários da Bebê Mama Cantinho</p>
          </div>
          <div className="flex gap-2">
            <Button onClick={() => navigate("/")} variant="outline">
              <Home className="w-4 h-4 mr-2" />
              Início
            </Button>
            <Button onClick={handleLogout} variant="outline">
              <LogOut className="w-4 h-4 mr-2" />
              Sair
            </Button>
          </div>
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card className="shadow-card hover:shadow-gentle transition-shadow bg-card/50 backdrop-blur-sm border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total de Produtos</CardTitle>
              <Package className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{totalProducts}</div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card hover:shadow-gentle transition-shadow bg-card/50 backdrop-blur-sm border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Preço Médio</CardTitle>
              <DollarSign className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">R$ {averagePrice.toFixed(2)}</div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card hover:shadow-gentle transition-shadow bg-card/50 backdrop-blur-sm border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Categorias</CardTitle>
              <Tag className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{categories.length}</div>
            </CardContent>
          </Card>
          
          <Card className="shadow-card hover:shadow-gentle transition-shadow bg-card/50 backdrop-blur-sm border-0">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Produtos Filtrados</CardTitle>
              <BarChart3 className="h-4 w-4 text-primary" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-primary">{filteredProducts.length}</div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-7 mb-6">
            <TabsTrigger value="dashboard" className="flex items-center gap-2">
              <BarChart3 className="h-4 w-4" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="h-4 w-4" />
              Produtos
            </TabsTrigger>
            <TabsTrigger value="categories" className="flex items-center gap-2">
              <Tag className="h-4 w-4" />
              Categorias
            </TabsTrigger>
            <TabsTrigger value="users" className="flex items-center gap-2">
              <Users className="h-4 w-4" />
              Usuários
            </TabsTrigger>
            <TabsTrigger value="multi-store" className="flex items-center gap-2">
              <ShoppingCart className="h-4 w-4" />
              Multi-Loja
            </TabsTrigger>
            <TabsTrigger value="csv-upload" className="flex items-center gap-2">
              <Upload className="h-4 w-4" />
              Upload CSV
            </TabsTrigger>
            <TabsTrigger value="gemini-check" className="flex items-center gap-2">
              <Brain className="h-4 w-4" />
              Verificar IA
            </TabsTrigger>
          </TabsList>

          {/* Tab Dashboard */}
          <TabsContent value="dashboard">
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Package className="h-5 w-5" />
                    Produtos por Categoria
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    {categoryStats.map(stat => (
                      <div key={stat.category} className="flex justify-between items-center">
                        <span className="text-sm">{stat.category}</span>
                        <Badge variant="secondary">{stat.count}</Badge>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="h-5 w-5" />
                    Ações Rápidas
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    onClick={() => navigate("/admin/produto/novo")} 
                    variant="baby" 
                    className="w-full justify-start"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Produto
                  </Button>
                  <Button 
                    onClick={() => setActiveTab("multi-store")} 
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <ShoppingCart className="w-4 h-4 mr-2" />
                    Produto Multi-Loja
                  </Button>
                  <Button 
                    onClick={() => setActiveTab("csv-upload")} 
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Upload className="w-4 h-4 mr-2" />
                    Upload em Massa
                  </Button>
                  <Button 
                    onClick={() => setActiveTab("gemini-check")} 
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Brain className="w-4 h-4 mr-2" />
                    Verificar IA
                  </Button>
                </CardContent>
              </Card>

              <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Settings className="h-5 w-5" />
                    Configurações
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <Button 
                    onClick={() => setActiveTab("categories")} 
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Tag className="w-4 h-4 mr-2" />
                    Gerenciar Categorias
                  </Button>
                  <Button 
                    onClick={() => setActiveTab("users")} 
                    variant="outline" 
                    className="w-full justify-start"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Gerenciar Usuários
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Tab de Produtos */}
          <TabsContent value="products">
            {/* Filtros e Busca */}
            <Card className="mb-6 shadow-card bg-card/50 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle>Gerenciar Produtos</CardTitle>
                <CardDescription>Adicione, edite ou remova produtos do catálogo</CardDescription>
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
                      <SelectItem value="all">Todas as Categorias</SelectItem>
                      {categories.map(cat => (
                        <SelectItem key={cat} value={cat}>{cat}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>

                  <Button onClick={() => navigate("/admin/produto/novo")} variant="baby">
                    <Plus className="w-4 h-4 mr-2" />
                    Novo Produto
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Lista de Produtos */}
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="shadow-card hover:shadow-gentle transition-all duration-300 border-0 bg-card/50 backdrop-blur-sm">
                  <CardHeader>
                    <img 
                      src={product.image_url} 
                      alt={product.name}
                      className="w-full h-48 object-cover rounded-md mb-4"
                    />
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
          </TabsContent>

          {/* Tab de Categorias */}
          <TabsContent value="categories">
            <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle>Gerenciar Categorias</CardTitle>
                <CardDescription>Adicione, edite ou remova categorias de produtos</CardDescription>
              </CardHeader>
              <CardContent>
                {/* Adicionar nova categoria */}
                <div className="flex gap-2 mb-6">
                  <Input
                    placeholder="Nome da nova categoria"
                    value={newCategory}
                    onChange={(e) => setNewCategory(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleAddCategory()}
                  />
                  <Button onClick={handleAddCategory} variant="baby">
                    <Plus className="w-4 h-4 mr-2" />
                    Adicionar
                  </Button>
                </div>

                {/* Lista de categorias */}
                <div className="space-y-2">
                  {categories.map((category) => (
                    <div key={category} className="flex items-center justify-between p-3 bg-muted/50 rounded-lg">
                      {editingCategory === category ? (
                        <div className="flex gap-2 flex-1">
                          <Input
                            value={editCategoryValue}
                            onChange={(e) => setEditCategoryValue(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleSaveCategory()}
                          />
                          <Button size="sm" onClick={handleSaveCategory} variant="baby">
                            Salvar
                          </Button>
                          <Button size="sm" onClick={() => setEditingCategory(null)} variant="outline">
                            Cancelar
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-center gap-3">
                            <span className="font-medium">{category}</span>
                            <Badge variant="secondary">
                              {categoryStats.find(stat => stat.category === category)?.count || 0} produtos
                            </Badge>
                          </div>
                          <div className="flex gap-2">
                            <Button size="sm" onClick={() => handleEditCategory(category)} variant="outline">
                              <Edit className="w-4 h-4" />
                            </Button>
                            <Button size="sm" onClick={() => handleDeleteCategory(category)} variant="destructive">
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab de Usuários */}
          <TabsContent value="users">
            <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle>Gerenciar Usuários</CardTitle>
                <CardDescription>Visualize e gerencie usuários do sistema</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Funcionalidade de gerenciamento de usuários em desenvolvimento.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    Em breve você poderá visualizar, editar e gerenciar todos os usuários da plataforma.
                  </p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Multi-Loja */}
          <TabsContent value="multi-store">
            <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle>Produtos Multi-Loja</CardTitle>
                <CardDescription>Gerencie produtos com ofertas de múltiplas lojas</CardDescription>
              </CardHeader>
              <CardContent>
                <Tabs defaultValue="list" className="w-full">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="list">Lista de Produtos</TabsTrigger>
                    <TabsTrigger value="new">Novo Produto</TabsTrigger>
                  </TabsList>
                  
                  <TabsContent value="list" className="mt-6">
                    <ProductMultiStoreList />
                  </TabsContent>
                  
                  <TabsContent value="new" className="mt-6">
                    <MultiStoreProductForm />
                  </TabsContent>
                </Tabs>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Upload CSV */}
          <TabsContent value="csv-upload">
            <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
              <CardHeader>
                <CardTitle>Upload em Massa</CardTitle>
                <CardDescription>Importe produtos via arquivo CSV</CardDescription>
              </CardHeader>
              <CardContent>
                <CSVUploadComponent />
              </CardContent>
            </Card>
          </TabsContent>

          {/* Tab Verificação Gemini */}
          <TabsContent value="gemini-check">
            <GeminiVerificationComponent />
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
};

export default ImprovedAdminDashboard;

