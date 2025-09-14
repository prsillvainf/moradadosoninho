import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Heart, ExternalLink, Sparkles, Loader2 } from "lucide-react";
import { useFeaturedProducts } from "@/hooks/useProducts";
import { useFavorites } from "@/hooks/useFavorites";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import GeminiAnalysisModal from "@/components/GeminiAnalysisModal";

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

const ProductsSection = () => {
  const { products, loading, error } = useFeaturedProducts(4);
  const { isFavorite, toggleFavorite } = useFavorites();
  const [analysisLoading, setAnalysisLoading] = useState<number | null>(null);
  const [selectedAnalysis, setSelectedAnalysis] = useState<GeminiAnalysis | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any>(null);
  const [showAnalysisModal, setShowAnalysisModal] = useState(false);
  const { toast } = useToast();

  const handleAnalyzeProduct = async (product: any) => {
    if (!product.product_offers || product.product_offers.length < 2) {
      toast({
        title: "Análise não disponível",
        description: "É necessário pelo menos 2 ofertas para realizar a análise comparativa",
        variant: "destructive"
      });
      return;
    }

    setAnalysisLoading(product.id);

    try {
      const { data, error } = await supabase.functions.invoke('analyze-product-offers', {
        body: {
          product_id: product.id,
          product_name: product.name,
          offers: product.product_offers.map((offer: any) => ({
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
        
        toast({
          title: "Análise concluída!",
          description: "A análise inteligente foi gerada pelo Gemini",
        });
      } else {
        throw new Error('Resposta inválida da análise');
      }
    } catch (error: any) {
      console.error('Erro ao analisar produto:', error);
      toast({
        title: "Erro na análise",
        description: error.message || "Não foi possível gerar a análise. Verifique se o Gemini está configurado.",
        variant: "destructive"
      });
    } finally {
      setAnalysisLoading(null);
    }
  };

  const getBadgeForProduct = (product: any) => {
    if (product.average_rating >= 4.8) return { text: "Mais Avaliado", variant: "default" as const };
    if (product.has_analysis) return { text: "IA Disponível", variant: "secondary" as const };
    if (product.store_count > 2) return { text: "Multi-Loja", variant: "secondary" as const };
    return { text: "Destaque", variant: "secondary" as const };
  };

  const renderStars = (rating: number) => {
    return [...Array(5)].map((_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < Math.floor(rating) ? 'text-primary fill-current' : 'text-muted-foreground'}`} 
      />
    ));
  };

  if (loading) {
    return (
      <section id="produtos" className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
              Produtos Selecionados
            </Badge>
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Tudo que seu <span className="text-primary">bebê precisa</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Produtos cuidadosamente selecionados para garantir segurança, conforto e desenvolvimento saudável do seu pequeno
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {[...Array(4)].map((_, i) => (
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
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section id="produtos" className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container max-w-screen-xl mx-auto px-4">
          <div className="text-center">
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Tudo que seu <span className="text-primary">bebê precisa</span>
            </h2>
            <p className="text-muted-foreground mb-8">
              Não foi possível carregar os produtos no momento. Tente novamente mais tarde.
            </p>
            <Button onClick={() => window.location.reload()}>
              Tentar Novamente
            </Button>
          </div>
        </div>
      </section>
    );
  }

  if (products.length === 0) {
    return (
      <section id="produtos" className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container max-w-screen-xl mx-auto px-4">
          <div className="text-center">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
              Produtos Selecionados
            </Badge>
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Tudo que seu <span className="text-primary">bebê precisa</span>
            </h2>
            <p className="text-muted-foreground mb-8">
              Em breve teremos produtos incríveis para você e seu bebê!
            </p>
            <Button onClick={() => window.location.href = '/admin'}>
              Cadastrar Produtos
            </Button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <>
      <section id="produtos" className="py-16 lg:py-24 bg-gradient-warm">
        <div className="container max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
              Produtos Selecionados
            </Badge>
            <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Tudo que seu <span className="text-primary">bebê precisa</span>
            </h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Produtos cuidadosamente selecionados para garantir segurança, conforto e desenvolvimento saudável do seu pequeno
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {products.map((product) => {
              const badge = getBadgeForProduct(product);
              const hasMultipleOffers = product.product_offers && product.product_offers.length > 1;
              const singleOffer = product.product_offers && product.product_offers.length === 1 ? product.product_offers[0] : null;

              return (
                <Card key={product.id} className="group hover:shadow-gentle transition-all duration-300 border-0 shadow-card bg-card/50 backdrop-blur-sm">
                  <CardContent className="p-0">
                    <div className="relative overflow-hidden rounded-t-lg">
                      <img 
                        src={product.image_url} 
                        alt={product.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <Badge 
                        variant={badge.variant}
                        className="absolute top-3 left-3"
                      >
                        {badge.text}
                      </Badge>
                      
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
                          affiliate_link: singleOffer?.store_product_url || ''
                        })}
                      >
                        <Heart className={`h-4 w-4 ${isFavorite(product.id) ? 'fill-current' : ''}`} />
                      </Button>
                    </div>
                    
                    <div className="p-6">
                      {product.average_rating > 0 && (
                        <div className="flex items-center space-x-2 mb-2">
                          <div className="flex">
                            {renderStars(product.average_rating)}
                          </div>
                          <span className="text-sm text-muted-foreground">
                            {product.average_rating.toFixed(1)} ({product.total_reviews})
                          </span>
                        </div>
                      )}
                      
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
                        <div className="space-y-1">
                          {product.price > 0 ? (
                            <div className="text-2xl font-bold text-primary">
                              R$ {product.price.toFixed(2)}
                            </div>
                          ) : (
                            <div className="text-sm text-muted-foreground">
                              Consulte preço
                            </div>
                          )}
                          {hasMultipleOffers && product.highest_price > product.lowest_price && (
                            <div className="text-sm text-muted-foreground">
                              até R$ {product.highest_price.toFixed(2)}
                            </div>
                          )}
                          {product.store_count > 1 && (
                            <p className="text-xs text-muted-foreground">
                              em {product.store_count} lojas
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
                        ) : singleOffer ? (
                          <Button 
                            variant="baby" 
                            className="w-full"
                            onClick={() => window.open(singleOffer.store_product_url, '_blank')}
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Comprar na {singleOffer.stores.name}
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

          <div className="text-center mt-12">
            <Button 
              variant="hero" 
              size="xl"
              onClick={() => window.location.href = '/produtos'}
            >
              Ver Todos os Produtos
            </Button>
          </div>
        </div>
      </section>

      {/* Modal de Análise */}
      <GeminiAnalysisModal
        isOpen={showAnalysisModal}
        onClose={() => {
          setShowAnalysisModal(false);
          setSelectedAnalysis(null);
          setSelectedProduct(null);
        }}
        analysis={selectedAnalysis}
        offers={selectedProduct?.product_offers?.map((offer: any) => ({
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
    </>
  );
};

export default ProductsSection;

