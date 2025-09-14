import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { 
  Sparkles, 
  Loader2, 
  ExternalLink, 
  Star, 
  TrendingUp, 
  TrendingDown,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Brain,
  Zap
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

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
  // Campos de verificação
  gemini_model_used?: string;
  analysis_timestamp?: string;
  prompt_tokens_used?: number;
  response_tokens_used?: number;
  gemini_request_id?: string;
}

interface ProductOffer {
  id: number;
  store_name: string;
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
}

interface GeminiAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
  analysis: GeminiAnalysis | null;
  offers: ProductOffer[];
  productName: string;
}

const GeminiAnalysisModal = ({ isOpen, onClose, analysis, offers, productName }: GeminiAnalysisModalProps) => {
  if (!analysis) return null;

  const bestOffer = offers.find(offer => offer.id === analysis.best_offer_id);
  
  const getScoreColor = (score: number) => {
    if (score >= 8) return "text-green-600";
    if (score >= 6) return "text-yellow-600";
    return "text-red-600";
  };

  const getScoreIcon = (score: number) => {
    if (score >= 8) return <TrendingUp className="h-4 w-4 text-green-600" />;
    if (score >= 6) return <TrendingUp className="h-4 w-4 text-yellow-600" />;
    return <TrendingDown className="h-4 w-4 text-red-600" />;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Brain className="h-5 w-5 text-purple-600" />
            Análise Inteligente - {productName}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6">
          {/* Verificação do Gemini */}
          {analysis.gemini_model_used && (
            <Alert className="border-green-200 bg-green-50">
              <CheckCircle className="h-4 w-4 text-green-600" />
              <AlertDescription className="text-green-800">
                <strong>✅ Análise confirmada pelo Gemini</strong>
                <br />
                Modelo: {analysis.gemini_model_used} | 
                Tokens: {(analysis.prompt_tokens_used || 0) + (analysis.response_tokens_used || 0)} | 
                ID: {analysis.gemini_request_id?.substring(0, 12)}...
              </AlertDescription>
            </Alert>
          )}

          {/* Resumo da Análise */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Resumo da Análise
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground leading-relaxed">{analysis.summary}</p>
            </CardContent>
          </Card>

          {/* Scores */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  {getScoreIcon(analysis.quality_score)}
                  <span className="text-sm font-medium">Qualidade</span>
                </div>
                <div className={`text-2xl font-bold ${getScoreColor(analysis.quality_score)}`}>
                  {analysis.quality_score.toFixed(1)}/10
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  {getScoreIcon(analysis.value_score)}
                  <span className="text-sm font-medium">Valor</span>
                </div>
                <div className={`text-2xl font-bold ${getScoreColor(analysis.value_score)}`}>
                  {analysis.value_score.toFixed(1)}/10
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  {getScoreIcon(analysis.delivery_score)}
                  <span className="text-sm font-medium">Entrega</span>
                </div>
                <div className={`text-2xl font-bold ${getScoreColor(analysis.delivery_score)}`}>
                  {analysis.delivery_score.toFixed(1)}/10
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4 text-center">
                <div className="flex items-center justify-center gap-2 mb-2">
                  {getScoreIcon(analysis.overall_score)}
                  <span className="text-sm font-medium">Geral</span>
                </div>
                <div className={`text-2xl font-bold ${getScoreColor(analysis.overall_score)}`}>
                  {analysis.overall_score.toFixed(1)}/10
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Análise de Preços */}
          <Card>
            <CardHeader>
              <CardTitle>Análise de Preços</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-sm text-muted-foreground">Menor Preço</p>
                  <p className="text-lg font-bold text-green-600">
                    R$ {analysis.price_analysis.lowest_price.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Maior Preço</p>
                  <p className="text-lg font-bold text-red-600">
                    R$ {analysis.price_analysis.highest_price.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Preço Médio</p>
                  <p className="text-lg font-bold">
                    R$ {analysis.price_analysis.average_price.toFixed(2)}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Diferença</p>
                  <p className="text-lg font-bold text-orange-600">
                    {analysis.price_analysis.price_difference_percentage.toFixed(1)}%
                  </p>
                </div>
              </div>
              
              <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <strong>Melhor custo-benefício:</strong> {analysis.price_analysis.best_value_store}
                </p>
              </div>
            </CardContent>
          </Card>

          {/* Prós e Contras */}
          <div className="grid md:grid-cols-2 gap-4">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <CheckCircle className="h-5 w-5" />
                  Pontos Positivos
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.pros_cons.pros.map((pro, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{pro}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-red-600">
                  <XCircle className="h-5 w-5" />
                  Pontos de Atenção
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {analysis.pros_cons.cons.map((con, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <XCircle className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                      <span className="text-sm">{con}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>

          {/* Comparação Detalhada */}
          <Card>
            <CardHeader>
              <CardTitle>Comparação Detalhada por Loja</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {analysis.detailed_comparison.map((comparison, index) => {
                  const offer = offers.find(o => o.store_name === comparison.store_name);
                  const isBest = comparison.store_name === analysis.price_analysis.best_value_store;
                  
                  return (
                    <div 
                      key={index} 
                      className={`p-4 rounded-lg border-2 ${
                        isBest ? 'border-green-500 bg-green-50' : 'border-gray-200'
                      }`}
                    >
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                          <h4 className="font-semibold">{comparison.store_name}</h4>
                          {isBest && (
                            <Badge className="bg-green-500">
                              <Star className="h-3 w-3 mr-1" />
                              Recomendado
                            </Badge>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="text-lg font-bold">R$ {comparison.total_cost.toFixed(2)}</p>
                          <div className="flex items-center gap-1">
                            {getScoreIcon(comparison.score)}
                            <span className={`text-sm font-medium ${getScoreColor(comparison.score)}`}>
                              {comparison.score.toFixed(1)}/10
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="grid md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="font-medium text-green-600 mb-1">Vantagens:</p>
                          <ul className="space-y-1">
                            {comparison.pros.map((pro, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <CheckCircle className="h-3 w-3 text-green-500 mt-0.5 flex-shrink-0" />
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <p className="font-medium text-red-600 mb-1">Desvantagens:</p>
                          <ul className="space-y-1">
                            {comparison.cons.map((con, i) => (
                              <li key={i} className="flex items-start gap-1">
                                <XCircle className="h-3 w-3 text-red-500 mt-0.5 flex-shrink-0" />
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {offer && (
                        <div className="mt-3 pt-3 border-t">
                          <Button 
                            onClick={() => window.open(offer.store_product_url, '_blank')}
                            variant={isBest ? "default" : "outline"}
                            className="w-full"
                          >
                            <ExternalLink className="h-4 w-4 mr-2" />
                            Comprar na {comparison.store_name}
                          </Button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>

          {/* Recomendação Final */}
          <Card className="border-2 border-blue-500 bg-blue-50">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-blue-700">
                <Zap className="h-5 w-5" />
                Recomendação Final do Gemini
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-800 leading-relaxed">{analysis.recommendation}</p>
              
              {bestOffer && (
                <div className="mt-4">
                  <Button 
                    onClick={() => window.open(bestOffer.store_product_url, '_blank')}
                    className="w-full bg-blue-600 hover:bg-blue-700"
                  >
                    <Star className="h-4 w-4 mr-2" />
                    Ir para a Melhor Oferta
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};

// Hook para usar a análise Gemini
export const useGeminiAnalysis = () => {
  const [loading, setLoading] = useState(false);
  const [analysis, setAnalysis] = useState<GeminiAnalysis | null>(null);
  const { toast } = useToast();

  const analyzeProduct = async (productId: number, productName: string, offers: ProductOffer[]) => {
    if (offers.length < 2) {
      toast({
        title: "Análise não disponível",
        description: "É necessário pelo menos 2 ofertas para realizar a análise comparativa",
        variant: "destructive"
      });
      return null;
    }

    setLoading(true);
    setAnalysis(null);

    try {
      console.log(`🤖 Iniciando análise Gemini para: ${productName}`);
      console.log(`📊 Ofertas a serem analisadas:`, offers);

      const { data, error } = await supabase.functions.invoke('analyze-product-offers', {
        body: {
          product_id: productId,
          product_name: productName,
          offers: offers.map(offer => ({
            id: offer.id,
            store_name: offer.store_name,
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

      console.log(`📥 Resposta recebida:`, { data, error });

      if (error) {
        console.error('❌ Erro na Edge Function:', error);
        throw new Error(`Erro na análise: ${error.message}`);
      }

      if (!data || !data.analysis) {
        console.error('❌ Resposta inválida:', data);
        throw new Error('Resposta inválida da análise');
      }

      console.log(`✅ Análise processada com sucesso:`, data.analysis);
      
      setAnalysis(data.analysis);
      
      toast({
        title: "Análise concluída!",
        description: `Análise gerada pelo ${data.verification?.model_used || 'Gemini'}`,
      });

      return data.analysis;

    } catch (error: any) {
      console.error('❌ Erro completo na análise:', error);
      
      let errorMessage = "Não foi possível gerar a análise.";
      
      if (error.message?.includes('API Key')) {
        errorMessage = "API Key do Gemini não configurada. Verifique as configurações.";
      } else if (error.message?.includes('network')) {
        errorMessage = "Erro de conexão. Verifique sua internet.";
      } else if (error.message?.includes('timeout')) {
        errorMessage = "Timeout na análise. Tente novamente.";
      } else if (error.message) {
        errorMessage = error.message;
      }

      toast({
        title: "Erro na análise",
        description: errorMessage,
        variant: "destructive"
      });

      return null;
    } finally {
      setLoading(false);
    }
  };

  return {
    loading,
    analysis,
    analyzeProduct,
    setAnalysis
  };
};

export default GeminiAnalysisModal;

