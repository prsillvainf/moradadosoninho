import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Pagination, PaginationContent, PaginationEllipsis, PaginationItem, PaginationLink, PaginationNext, PaginationPrevious } from "@/components/ui/pagination";
import { Star, Heart, ExternalLink, Filter, Search, SlidersHorizontal, Scale, Sparkles, Loader2 } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { useFavorites } from "@/hooks/useFavorites";
import { useProductCompare } from "@/contexts/ProductCompareContext";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import GeminiAnalysisModal from "@/components/GeminiAnalysisModal";
import { toast } from "sonner";

const PRODUCTS_PER_PAGE = 8;

interface ExtendedProduct {
  id: number;
  name: string;
  description?: string;
  brand?: string;
  model?: string;
  has_analysis?: boolean;
  category_id?: number;
  categories?: {
    name: string;
  };
  image_url: string;
  price: number;
  affiliate_link?: string;
  created_at?: string;
  product_offers?: Array<{
    id: number;
    store_id: number;
    store_product_url: string;
    price: number;
    original_price?: number;
    rating?: number;
    review_count?: number;
    shipping_cost?: number;
    shipping_time?: string;
    installments?: number;
    installment_value?: number;
    coupon_code?: string;
    coupon_discount?: number;
    stores: {
      name: string;
    };
  }>;
}

interface GeminiAnalysis {
  best_offer_id: number;
  summary: string;
  pros_cons: {
    pros: string[];
    cons: string[];
  };
  price_analysis: {
    lowest_price: number;
    highest_price: number;
    average_price: number;
    best_value_store: string;
    price_difference_percentage: number;
  };
  quality_score: number;
  value_score: number;
  delivery_score: number;
  overall_score: number;
  detailed_comparison: Array<{
    store_name: string;
    total_cost: number;
    pros: string[];
    cons: string[];
    score: number;
  }>;
  recommendation: string;
}

const Products = () => {
  const [products, setProducts] = useState<ExtendedProduct[]>([]);
  const [loading, setLoading] = useState(true);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [analysisLoading, setAnalysisLoading] = useState<number | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<GeminiAnalysis | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<ExtendedProduct | null>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const [categories, setCategories] = useState<Array<{value: string, label: string}>>([]);
  
  const { isFavorite, toggleFavorite } = useFavorites();
  const { addToCompare, isInCompare, compareCount } = useProductCompare();
  const { toast: toastHook } = useToast();

  useEffect(() => {
    loadCategories();
    loadProducts();
  }, [currentPage, selectedCategory, searchQuery, minPrice, maxPrice]);

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (error) throw error;

      const categoryOptions = [
        { value: "all", label: "Todas as Categorias" },
        ...(data || []).map(cat => ({
          value: cat.name,
          label: cat.name
        }))
      ];

      setCategories(categoryOptions);
    } catch (error) {
      console.error("Erro ao carregar categorias:", error);
      // Fallback para categorias padrão
      setCategories([
        { value: "all", label: "Todas as Categorias" },
        { value: "Transporte", label: "Transporte" },
        { value: "Brinquedos", label: "Brinquedos" },
        { value: "Roupas", label: "Roupas" },
        { value: "Móveis", label: "Móveis" },
        { value: "Higiene", label: "Higiene" },
        { value: "Alimentação", label: "Alimentação" },
        { value: "Segurança", label: "Segurança" },
      ]);
    }
  };

  const loadProducts = async () => {
    setLoading(true);
    try {
      // Buscar produtos únicos com suas ofertas
      const { data, error } = await supabase
        .from('products')
        .select(`
          id,
          name,
          description,
          brand,
          model,
          category_id,
          image_url,
          created_at,
          categories!inner(name),
          product_offers(
            id,
            store_id,
            store_product_url,
            price,
            original_price,
            rating,
            review_count,
            shipping_cost,
            shipping_time,
            installments,
            installment_value,
            coupon_code,
            coupon_discount,
            stores(name)
          )
        `)
        .order('created_at', { ascending: false });

      if (error) throw error;

      let productList: ExtendedProduct[] = [];

      if (data && data.length > 0) {
        // Processar produtos para evitar duplicações e calcular preços corretos
        productList = data.map(product => {
          const offers = product.product_offers || [];
          
          // Calcular preço baseado nas ofertas ou usar 0 se não houver ofertas
          let calculatedPrice = 0;
          let hasAnalysis = false;

          if (offers.length > 0) {
            // Pegar o menor preço das ofertas
            const validPrices = offers.filter(offer => offer.price && offer.price > 0);
            if (validPrices.length > 0) {
              calculatedPrice = Math.min(...validPrices.map(offer => offer.price));
              hasAnalysis = offers.length > 1; // Só tem análise se houver múltiplas ofertas
            }
          }

          return {
            id: product.id,
            name: product.name,
            description: product.description,
            brand: product.brand,
            model: product.model,
            category_id: product.category_id,
            categories: product.categories,
            image_url: product.image_url || 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&h=400&fit=crop',
            price: calculatedPrice,
            has_analysis: hasAnalysis,
            created_at: product.created_at,
            product_offers: offers
          };
        });

        // Remover produtos duplicados baseado no ID
        const uniqueProducts = productList.filter((product, index, self) => 
          index === self.findIndex(p => p.id === product.id)
        );

        productList = uniqueProducts;
      }

      // Aplicar filtros
      if (selectedCategory !== "all") {
        productList = productList.filter(p => p.categories?.name === selectedCategory);
      }

      if (searchQuery) {
        productList = productList.filter(p => 
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.brand?.toLowerCase().includes(searchQuery.toLowerCase())
        );
      }

      if (minPrice) {
        productList = productList.filter(p => p.price >= parseFloat(minPrice));
      }

      if (maxPrice) {
        productList = productList.filter(p => p.price <= parseFloat(maxPrice));
      }

      // Paginação
      const startIndex = (currentPage - 1) * PRODUCTS_PER_PAGE;
      const endIndex = startIndex + PRODUCTS_PER_PAGE;
      const paginatedProducts = productList.slice(startIndex, endIndex);
      
      setProducts(paginatedProducts);
      setTotalPages(Math.ceil(productList.length / PRODUCTS_PER_PAGE));
    } catch (error) {
      console.error("Erro ao carregar produtos:", error);
      setProducts([]);
      setTotalPages(1);
      toastHook({
        title: "Erro ao carregar produtos",
        description: "Verifique sua conexão e tente novamente",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCategoryChange = (category: string) => {
    setSelectedCategory(category);
    setCurrentPage(1);
  };

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const clearFilters = () => {
    setSearchQuery("");
    setMinPrice("");
    setMaxPrice("");
    setSelectedCategory("all");
    setCurrentPage(1);
  };

  const handleAnalyzeProduct = async (product: ExtendedProduct) => {
    if (!product.product_offers || product.product_offers.length === 0) {
      toastHook({
        title: "Análise não disponível",
        description: "Este produto não possui ofertas cadastradas para análise",
        variant: "destructive"
      });
      return;
    }

    if (product.product_offers.length < 2) {
      toastHook({
        title: "Análise não disponível",
        description: "É necessário pelo menos 2 ofertas para realizar a análise comparativa",
        variant: "destructive"
      });
      return;
    }

    setAnalysisLoading(product.id);

    try {
      // Chamar a Edge Function do Supabase para análise real
      const { data, error } = await supabase.functions.invoke('analyze-product-offers', {
        body: {
          product_id: product.id,
          product_name: product.name,
          offers: product.product_offers.map(offer => ({
            id: offer.id,
            store_name: offer.stores.name,
            price: offer.price,
            original_price: offer.original_price,
            rating: offer.rating,
            review_count: offer.review_count,
            shipping_cost: offer.shipping_cost || 0,
            shipping_time: offer.shipping_time,
            installments: offer.installments,
            installment_value: offer.installment_value,
            coupon_code: offer.coupon_code,
            coupon_discount: offer.coupon_discount
          }))
        }
      });

      if (error) {
        console.error('Erro na análise:', error);
        throw new Error('Falha na análise do produto');
      }

      if (data && data.analysis) {
        setSelectedAnalysis(data.analysis);
        setSelectedProduct(product);
        setShowAnalysisModal(true);
        
        toastHook({
          title: "Análise concluída!",
          description: "A análise inteligente foi gerada pelo Gemini",
        });
      } else {
        throw new Error('Resposta inválida da análise');
      }
    } catch (error: any) {
      console.error('Erro ao analisar produto:', error);
      toastHook({
        title: "Erro na análise",
        description: error.message || "Não foi possível gerar a análise. Verifique se o Gemini está configurado.",
        variant: "destructive"
      });
    } finally {
      setAnalysisLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-warm">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container max-w-screen-xl mx-auto px-4">
          {/* Header Section */}
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
              Catálogo Completo
            </Badge>
            <h1 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Todos os <span className="text-primary">Produtos</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Explore nossa coleção completa de produtos cuidadosamente selecionados para o bem-estar do seu bebê
            </p>
          </div>

          {/* Search and Filters */}
          <div className="mb-8">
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
              
              <Button
                variant="outline"
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2"
              >
                <SlidersHorizontal className="h-4 w-4" />
                Filtros Avançados
              </Button>

              {compareCount > 0 && (
                <Button
                  variant="secondary"
                  onClick={() => window.location.href = '/comparar'}
                  className="flex items-center gap-2"
                >
                  <Scale className="h-4 w-4" />
                  Comparar ({compareCount})
                </Button>
              )}
            </div>

            {/* Advanced Filters */}
            {showFilters && (
              <Card className="p-4 mb-4">
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Preço Mínimo</label>
                    <Input
                      type="number"
                      placeholder="R$ 0,00"
                      value={minPrice}
                      onChange={(e) => setMinPrice(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Preço Máximo</label>
                    <Input
                      type="number"
                      placeholder="R$ 999,99"
                      value={maxPrice}
                      onChange={(e) => setMaxPrice(e.target.value)}
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium mb-2 block">Categoria</label>
                    <Select value={selectedCategory} onValueChange={handleCategoryChange}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {categories.map(cat => (
                          <SelectItem key={cat.value} value={cat.value}>
                            {cat.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  
                  <div className="flex items-end">
                    <Button variant="outline" onClick={clearFilters} className="w-full">
                      Limpar Filtros
                    </Button>
                  </div>
                </div>
              </Card>
            )}

            {/* Category Filter Pills */}
            <div className="flex items-center gap-2 mb-4">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <span className="font-medium text-foreground">Categorias:</span>
            </div>
            <div className="flex flex-wrap gap-2">
              {categories.map((category) => (
                <Button
                  key={category.value}
                  variant={selectedCategory === category.value ? "default" : "outline"}
                  size="sm"
                  onClick={() => handleCategoryChange(category.value)}
                  className="text-sm"
                >
                  {category.label}
                </Button>
              ))}
            </div>
          </div>

          {/* Products Grid */}
          {loading ? (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {[...Array(8)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <CardContent className="p-0">
                    <div className="h-48 bg-muted rounded-t-lg"></div>
                    <div className="p-6 space-y-3">
                      <div className="h-4 bg-muted rounded"></div>
                      <div className="h-4 bg-muted rounded w-3/4"></div>
                      <div className="h-20 bg-muted rounded"></div>
                      <div className="h-8 bg-muted rounded"></div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground mb-4">Nenhum produto encontrado.</p>
              <p className="text-sm text-muted-foreground">
                Cadastre produtos no painel administrativo para vê-los aqui.
              </p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
              {products.map((product) => {
                const hasOffers = product.product_offers && product.product_offers.length > 0;
                const hasMultipleOffers = hasOffers && product.product_offers.length > 1;
                const category = product.categories?.name;

                return (
                  <Card key={product.id} className="group hover:shadow-gentle transition-all duration-300 border-0 shadow-card bg-card/50 backdrop-blur-sm">
                    <CardContent className="p-0">
                      <div className="relative overflow-hidden rounded-t-lg">
                        <img 
                          src={product.image_url} 
                          alt={product.name}
                          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                        {category && (
                          <Badge 
                            variant="secondary" 
                            className="absolute top-3 left-3"
                          >
                            {category}
                          </Badge>
                        )}
                        
                        {/* Badge de análise disponível */}
                        {hasMultipleOffers && (
                          <Badge 
                            variant="secondary" 
                            className="absolute top-3 left-3 mt-8 bg-purple-100 text-purple-700"
                          >
                            <Sparkles className="h-3 w-3 mr-1" />
                            IA
                          </Badge>
                        )}
                        
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={`absolute top-3 right-3 bg-background/80 hover:bg-background ${
                            isFavorite(product.id) ? 'text-red-500' : ''
                          }`}
                          onClick={() => toggleFavorite({
                            id: product.id,
                            name: product.name,
                            price: product.price,
                            image: product.image_url,
                            affiliate_link: product.affiliate_link || ''
                          })}
                        >
                          <Heart className={`h-4 w-4 ${isFavorite(product.id) ? 'fill-current' : ''}`} />
                        </Button>
                        
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className={`absolute top-3 right-12 bg-background/80 hover:bg-background ${
                            isInCompare(product.id) ? 'text-blue-500' : ''
                          }`}
                          onClick={() => {
                            const result = addToCompare(product);
                            if (!result.success) {
                              toast.error(result.message);
                            } else {
                              toast.success(result.message);
                            }
                          }}
                        >
                          <Scale className={`h-4 w-4 ${isInCompare(product.id) ? 'fill-current' : ''}`} />
                        </Button>
                      </div>
                      
                      <div className="p-6">
                        <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                          {product.name}
                        </h3>
                        
                        <p className="text-sm text-muted-foreground mb-4 leading-relaxed line-clamp-3">
                          {product.description}
                        </p>

                        {product.brand && (
                          <p className="text-xs text-muted-foreground mb-2">
                            Marca: {product.brand}
                          </p>
                        )}
                        
                        <div className="flex items-center justify-between mb-4">
                          <div>
                            {product.price > 0 ? (
                              <div className="text-2xl font-bold text-primary">
                                R$ {product.price.toFixed(2)}
                              </div>
                            ) : (
                              <div className="text-sm text-muted-foreground">
                                Consulte preço
                              </div>
                            )}
                            {hasOffers && product.product_offers.length > 1 && (
                              <p className="text-xs text-muted-foreground">
                                em {product.product_offers.length} lojas
                              </p>
                            )}
                          </div>
                        </div>
                        
                        <div className="space-y-2">
                          {hasMultipleOffers ? (
                            <Button
                              onClick={() => handleAnalyzeProduct(product)}
                              disabled={analysisLoading === product.id}
                              className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
                            >
                              {analysisLoading === product.id ? (
                                <>
                                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                                  Analisando com Gemini...
                                </>
                              ) : (
                                <>
                                  <Sparkles className="h-4 w-4 mr-2" />
                                  Análise Inteligente
                                </>
                              )}
                            </Button>
                          ) : hasOffers && product.product_offers.length === 1 ? (
                            <Button 
                              variant="baby" 
                              className="w-full"
                              onClick={() => window.open(product.product_offers[0].store_product_url, '_blank')}
                            >
                              <ExternalLink className="h-4 w-4 mr-2" />
                              Ver na {product.product_offers[0].stores.name}
                            </Button>
                          ) : (
                            <Button 
                              variant="outline" 
                              className="w-full"
                              disabled
                            >
                              Sem ofertas disponíveis
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center">
              <Pagination>
                <PaginationContent>
                  <PaginationItem>
                    <PaginationPrevious 
                      onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                      className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                  
                  {[...Array(totalPages)].map((_, i) => {
                    const page = i + 1;
                    if (
                      page === 1 ||
                      page === totalPages ||
                      (page >= currentPage - 1 && page <= currentPage + 1)
                    ) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            onClick={() => handlePageChange(page)}
                            isActive={currentPage === page}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    } else if (
                      page === currentPage - 2 ||
                      page === currentPage + 2
                    ) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  })}
                  
                  <PaginationItem>
                    <PaginationNext 
                      onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                      className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                    />
                  </PaginationItem>
                </PaginationContent>
              </Pagination>
            </div>
          )}

          {/* Results Info */}
          <div className="text-center mt-8 text-muted-foreground">
            {!loading && products.length > 0 && (
              <>Mostrando produtos da página {currentPage} de {totalPages}</>
            )}
          </div>
        </div>
      </main>

      <Footer />

      {/* Modal de Análise */}
      <GeminiAnalysisModal
        isOpen={showAnalysisModal}
        onClose={() => {
          setShowAnalysisModal(false);
          setSelectedAnalysis(null);
          setSelectedProduct(null);
        }}
        analysis={selectedAnalysis}
        offers={selectedProduct?.product_offers?.map(offer => ({
          id: offer.id,
          store_name: offer.stores.name,
          store_product_url: offer.store_product_url,
          price: offer.price,
          original_price: offer.original_price,
          rating: offer.rating,
          review_count: offer.review_count,
          shipping_cost: offer.shipping_cost,
          shipping_time: offer.shipping_time,
          installments: offer.installments,
          installment_value: offer.installment_value,
          coupon_code: offer.coupon_code,
          coupon_discount: offer.coupon_discount
        })) || []}
        productName={selectedProduct?.name || ''}
      />
    </div>
  );
};

export default Products;

