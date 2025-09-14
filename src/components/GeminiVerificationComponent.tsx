import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  CheckCircle, 
  XCircle, 
  AlertTriangle, 
  Brain, 
  Clock, 
  Zap, 
  BarChart3,
  RefreshCw,
  Eye,
  Activity
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface GeminiLog {
  id: number;
  product_id: number;
  product_name: string;
  offers_analyzed: number;
  best_offer_id?: number;
  overall_score?: number;
  model_used: string;
  tokens_used: number;
  request_id: string;
  created_at: string;
}

interface GeminiStats {
  total_analyses: number;
  total_tokens_used: number;
  average_score: number;
  analyses_today: number;
  analyses_this_week: number;
  most_analyzed_product: string;
}

const GeminiVerificationComponent = () => {
  const [logs, setLogs] = useState<GeminiLog[]>([]);
  const [stats, setStats] = useState<GeminiStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [testingConnection, setTestingConnection] = useState(false);
  const [connectionStatus, setConnectionStatus] = useState<'unknown' | 'connected' | 'error'>('unknown');
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Carregar logs das análises
      const { data: logsData, error: logsError } = await supabase
        .from('gemini_analysis_logs')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(50);

      if (logsError && logsError.code !== 'PGRST116') { // Ignorar erro de tabela não encontrada
        console.error('Erro ao carregar logs:', logsError);
      } else {
        setLogs(logsData || []);
      }

      // Calcular estatísticas
      if (logsData && logsData.length > 0) {
        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);

        const analysesToday = logsData.filter(log => 
          new Date(log.created_at) >= today
        ).length;

        const analysesThisWeek = logsData.filter(log => 
          new Date(log.created_at) >= weekAgo
        ).length;

        const totalTokens = logsData.reduce((sum, log) => sum + (log.tokens_used || 0), 0);
        const validScores = logsData.filter(log => log.overall_score !== null);
        const averageScore = validScores.length > 0 
          ? validScores.reduce((sum, log) => sum + (log.overall_score || 0), 0) / validScores.length
          : 0;

        // Produto mais analisado
        const productCounts = logsData.reduce((acc, log) => {
          acc[log.product_name] = (acc[log.product_name] || 0) + 1;
          return acc;
        }, {} as Record<string, number>);

        const mostAnalyzedProduct = Object.entries(productCounts)
          .sort(([,a], [,b]) => b - a)[0]?.[0] || 'Nenhum';

        setStats({
          total_analyses: logsData.length,
          total_tokens_used: totalTokens,
          average_score: averageScore,
          analyses_today: analysesToday,
          analyses_this_week: analysesThisWeek,
          most_analyzed_product: mostAnalyzedProduct
        });
      } else {
        setStats({
          total_analyses: 0,
          total_tokens_used: 0,
          average_score: 0,
          analyses_today: 0,
          analyses_this_week: 0,
          most_analyzed_product: 'Nenhum'
        });
      }

    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados de verificação",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const testGeminiConnection = async () => {
    setTestingConnection(true);
    setConnectionStatus('unknown');

    try {
      // Criar ofertas de teste
      const testOffers = [
        {
          id: 1,
          store_name: "Loja Teste A",
          price: 100.00,
          rating: 4.5,
          review_count: 100,
          shipping_cost: 10.00,
          shipping_time: "5-7 dias"
        },
        {
          id: 2,
          store_name: "Loja Teste B", 
          price: 95.00,
          rating: 4.8,
          review_count: 200,
          shipping_cost: 0,
          shipping_time: "3-5 dias"
        }
      ];

      console.log('🧪 Iniciando teste de conexão com Gemini...');

      const { data, error } = await supabase.functions.invoke('analyze-product-offers', {
        body: {
          product_id: 999999, // ID de teste
          product_name: "Produto Teste - Verificação Gemini",
          offers: testOffers
        }
      });

      if (error) {
        console.error('❌ Erro no teste:', error);
        setConnectionStatus('error');
        toast({
          title: "Erro na conexão",
          description: `Falha ao conectar com Gemini: ${error.message}`,
          variant: "destructive"
        });
        return;
      }

      if (data && data.verification && data.verification.gemini_confirmed) {
        console.log('✅ Teste bem-sucedido:', data.verification);
        setConnectionStatus('connected');
        toast({
          title: "Conexão confirmada!",
          description: `Gemini está funcionando. Modelo: ${data.verification.model_used}`,
        });

        // Recarregar dados para mostrar o novo log
        setTimeout(() => loadData(), 1000);
      } else {
        console.warn('⚠️ Resposta inesperada:', data);
        setConnectionStatus('error');
        toast({
          title: "Resposta inesperada",
          description: "A resposta não confirma o uso do Gemini",
          variant: "destructive"
        });
      }

    } catch (error: any) {
      console.error('❌ Erro no teste de conexão:', error);
      setConnectionStatus('error');
      toast({
        title: "Erro no teste",
        description: error.message || "Falha ao testar conexão com Gemini",
        variant: "destructive"
      });
    } finally {
      setTestingConnection(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR');
  };

  const getStatusIcon = () => {
    switch (connectionStatus) {
      case 'connected':
        return <CheckCircle className="h-5 w-5 text-green-600" />;
      case 'error':
        return <XCircle className="h-5 w-5 text-red-600" />;
      default:
        return <AlertTriangle className="h-5 w-5 text-yellow-600" />;
    }
  };

  const getStatusText = () => {
    switch (connectionStatus) {
      case 'connected':
        return 'Gemini Conectado';
      case 'error':
        return 'Erro na Conexão';
      default:
        return 'Status Desconhecido';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando verificação do Gemini...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Brain className="h-6 w-6" />
            Verificação do Gemini
          </h2>
          <p className="text-muted-foreground">
            Monitore o uso e verifique a conexão com a IA
          </p>
        </div>
        
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            {getStatusIcon()}
            <span className="font-medium">{getStatusText()}</span>
          </div>
          
          <Button 
            onClick={testGeminiConnection}
            disabled={testingConnection}
            className="flex items-center gap-2"
          >
            {testingConnection ? (
              <RefreshCw className="h-4 w-4 animate-spin" />
            ) : (
              <Activity className="h-4 w-4" />
            )}
            Testar Conexão
          </Button>
        </div>
      </div>

      {/* Status Alert */}
      <Alert className={
        connectionStatus === 'connected' ? 'border-green-200 bg-green-50' :
        connectionStatus === 'error' ? 'border-red-200 bg-red-50' :
        'border-yellow-200 bg-yellow-50'
      }>
        <Brain className="h-4 w-4" />
        <AlertDescription>
          {connectionStatus === 'connected' && (
            "✅ Gemini está funcionando corretamente. Todas as análises estão sendo processadas pela IA."
          )}
          {connectionStatus === 'error' && (
            "❌ Há problemas na conexão com o Gemini. Verifique a configuração da API Key."
          )}
          {connectionStatus === 'unknown' && (
            "⚠️ Status da conexão não verificado. Clique em 'Testar Conexão' para verificar."
          )}
        </AlertDescription>
      </Alert>

      <Tabs defaultValue="stats" className="space-y-4">
        <TabsList>
          <TabsTrigger value="stats">Estatísticas</TabsTrigger>
          <TabsTrigger value="logs">Logs de Análise</TabsTrigger>
        </TabsList>

        <TabsContent value="stats">
          {stats && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <BarChart3 className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Total de Análises</p>
                      <p className="text-2xl font-bold">{stats.total_analyses}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Tokens Usados</p>
                      <p className="text-2xl font-bold">{stats.total_tokens_used.toLocaleString()}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <Clock className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Hoje</p>
                      <p className="text-2xl font-bold">{stats.analyses_today}</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardContent className="p-6">
                  <div className="flex items-center gap-2">
                    <Eye className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="text-sm text-muted-foreground">Score Médio</p>
                      <p className="text-2xl font-bold">{stats.average_score.toFixed(1)}/10</p>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="md:col-span-2">
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Resumo Semanal</h3>
                  <p className="text-sm text-muted-foreground mb-2">
                    {stats.analyses_this_week} análises nos últimos 7 dias
                  </p>
                  <p className="text-sm">
                    <strong>Produto mais analisado:</strong> {stats.most_analyzed_product}
                  </p>
                </CardContent>
              </Card>
            </div>
          )}
        </TabsContent>

        <TabsContent value="logs">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Logs de Análise ({logs.length})</span>
                <Button variant="outline" size="sm" onClick={loadData}>
                  <RefreshCw className="h-4 w-4 mr-2" />
                  Atualizar
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {logs.length === 0 ? (
                <div className="text-center py-8">
                  <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground mb-4">
                    Nenhuma análise registrada ainda.
                  </p>
                  <p className="text-sm text-muted-foreground">
                    As análises aparecerão aqui quando os usuários usarem a funcionalidade de IA.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Data/Hora</TableHead>
                        <TableHead>Produto</TableHead>
                        <TableHead>Ofertas</TableHead>
                        <TableHead>Score</TableHead>
                        <TableHead>Modelo</TableHead>
                        <TableHead>Tokens</TableHead>
                        <TableHead>Request ID</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {logs.map((log) => (
                        <TableRow key={log.id}>
                          <TableCell className="text-sm">
                            {formatDate(log.created_at)}
                          </TableCell>
                          <TableCell className="font-medium">
                            {log.product_name}
                          </TableCell>
                          <TableCell>
                            <Badge variant="secondary">
                              {log.offers_analyzed} ofertas
                            </Badge>
                          </TableCell>
                          <TableCell>
                            {log.overall_score ? (
                              <Badge variant={log.overall_score >= 8 ? "default" : "secondary"}>
                                {log.overall_score.toFixed(1)}/10
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </TableCell>
                          <TableCell className="text-sm">
                            {log.model_used}
                          </TableCell>
                          <TableCell className="text-sm">
                            {log.tokens_used.toLocaleString()}
                          </TableCell>
                          <TableCell className="text-xs font-mono">
                            {log.request_id.substring(0, 12)}...
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default GeminiVerificationComponent;

