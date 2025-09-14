import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ExternalLink, Scale, X, Sparkles, Bot } from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";
import { useProductCompare } from "@/contexts/ProductCompareContext";
import ProductComparison from "@/components/ProductComparison";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const Compare = () => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [generatingAnalysis, setGeneratingAnalysis] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();
  const { compareProducts, removeFromCompare, clearCompare } = useProductCompare();

  const generateAIComparison = async () => {
    if (compareProducts.length !== 3) {
      toast.error("Selecione exatamente 3 produtos para comparação com IA");
      return;
    }

    setGeneratingAnalysis(true);
    try {
      const { data, error } = await supabase.functions.invoke('compare-products', {
        body: { 
          productIds: compareProducts.map(p => p.id)
        }
      });

      if (error) throw error;

      setAiAnalysis(data.comparison);
      toast.success("Análise comparativa gerada com sucesso!", {
        description: "A IA analisou os 3 produtos e gerou uma comparação detalhada.",
        duration: 5000,
      });

    } catch (error: any) {
      toast.error("Erro ao gerar análise IA: " + error.message);
    } finally {
      setGeneratingAnalysis(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-warm">
      <Header />
      
      <main className="pt-24 pb-16">
        <div className="container max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
              <Scale className="h-4 w-4 mr-2" />
              Comparação
            </Badge>
            <h1 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Compare <span className="text-primary">Produtos</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Compare até 3 produtos lado a lado para fazer a melhor escolha
            </p>
          </div>

          <ProductComparison 
            products={compareProducts.map(p => ({
              ...p,
              image: p.image_url
            }))}
            onRemoveProduct={removeFromCompare}
            onClearAll={() => {
              clearCompare();
              setAiAnalysis(null);
            }}
          />

          {/* AI Analysis Button */}
          {compareProducts.length === 3 && (
            <div className="mt-8 text-center">
              <Button 
                onClick={generateAIComparison}
                disabled={generatingAnalysis}
                size="lg"
                className="bg-gradient-to-r from-primary via-baby-pink to-baby-blue hover:from-primary/90 hover:via-baby-pink/90 hover:to-baby-blue/90 text-white shadow-lg"
              >
                {generatingAnalysis ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin mr-2" />
                    Gerando Análise IA...
                  </>
                ) : (
                  <>
                    <Bot className="w-5 h-5 mr-2" />
                    <Sparkles className="w-4 h-4 mr-1" />
                    Análise Comparativa com IA
                  </>
                )}
              </Button>
              <p className="text-sm text-muted-foreground mt-2">
                Gemini AI irá analisar os 3 produtos e gerar uma comparação detalhada
              </p>
            </div>
          )}

          {/* AI Analysis Results */}
          {aiAnalysis && (
            <Card className="mt-8 shadow-xl bg-gradient-to-br from-primary/5 to-baby-blue/5 border-primary/20">
              <CardHeader className="text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  <Bot className="h-6 w-6 text-primary" />
                  <Sparkles className="h-5 w-5 text-baby-pink" />
                </div>
                <CardTitle className="text-2xl bg-gradient-to-r from-primary via-baby-pink to-baby-blue bg-clip-text text-transparent">
                  Análise Comparativa por IA
                </CardTitle>
                <p className="text-muted-foreground">Análise detalhada gerada pelo Gemini AI</p>
              </CardHeader>
              <CardContent>
                <div className="prose prose-sm max-w-none">
                  <div className="bg-white/50 rounded-lg p-6 border border-primary/10">
                    {aiAnalysis.split('\n').map((paragraph, index) => (
                      <p key={index} className="mb-3 last:mb-0">
                        {paragraph}
                      </p>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Instructions */}
          {compareProducts.length === 0 && (
            <Card className="mt-8">
              <CardContent className="text-center py-8">
                <Scale className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Como usar a comparação</h3>
                <p className="text-muted-foreground mb-4">
                  Vá para a página de produtos e clique no ícone de comparação para adicionar produtos aqui
                </p>
                <Button variant="baby" onClick={() => window.location.href = '/produtos'}>
                  Ver Produtos
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Compare;