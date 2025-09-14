import { useState, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Upload, Download, FileText, CheckCircle, XCircle, AlertCircle, Eye, Info } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface CSVProduct {
  nome: string;
  descricao: string;
  marca: string;
  modelo: string;
  categoria: string;
  imagem_url: string;
  loja_1_nome?: string;
  loja_1_url?: string;
  loja_1_preco?: number;
  loja_1_preco_original?: number;
  loja_1_avaliacao?: number;
  loja_1_num_avaliacoes?: number;
  loja_1_frete?: number;
  loja_1_prazo_entrega?: string;
  loja_1_parcelas?: number;
  loja_1_valor_parcela?: number;
  loja_1_cupom?: string;
  loja_1_desconto_cupom?: number;
  loja_2_nome?: string;
  loja_2_url?: string;
  loja_2_preco?: number;
  loja_2_preco_original?: number;
  loja_2_avaliacao?: number;
  loja_2_num_avaliacoes?: number;
  loja_2_frete?: number;
  loja_2_prazo_entrega?: string;
  loja_2_parcelas?: number;
  loja_2_valor_parcela?: number;
  loja_2_cupom?: string;
  loja_2_desconto_cupom?: number;
  loja_3_nome?: string;
  loja_3_url?: string;
  loja_3_preco?: number;
  loja_3_preco_original?: number;
  loja_3_avaliacao?: number;
  loja_3_num_avaliacoes?: number;
  loja_3_frete?: number;
  loja_3_prazo_entrega?: string;
  loja_3_parcelas?: number;
  loja_3_valor_parcela?: number;
  loja_3_cupom?: string;
  loja_3_desconto_cupom?: number;
}

interface ProcessResult {
  success: boolean;
  productName: string;
  error?: string;
  offersCreated?: number;
}

const CSVUploadComponent = () => {
  const [file, setFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [results, setResults] = useState<ProcessResult[]>([]);
  const [previewData, setPreviewData] = useState<CSVProduct[]>([]);
  const [showPreview, setShowPreview] = useState(false);
  const [showInstructions, setShowInstructions] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  // Template CSV com dados de exemplo
  const csvTemplate = `nome,descricao,marca,modelo,categoria,imagem_url,loja_1_nome,loja_1_url,loja_1_preco,loja_1_preco_original,loja_1_avaliacao,loja_1_num_avaliacoes,loja_1_frete,loja_1_prazo_entrega,loja_1_parcelas,loja_1_valor_parcela,loja_1_cupom,loja_1_desconto_cupom,loja_2_nome,loja_2_url,loja_2_preco,loja_2_preco_original,loja_2_avaliacao,loja_2_num_avaliacoes,loja_2_frete,loja_2_prazo_entrega,loja_2_parcelas,loja_2_valor_parcela,loja_2_cupom,loja_2_desconto_cupom,loja_3_nome,loja_3_url,loja_3_preco,loja_3_preco_original,loja_3_avaliacao,loja_3_num_avaliacoes,loja_3_frete,loja_3_prazo_entrega,loja_3_parcelas,loja_3_valor_parcela,loja_3_cupom,loja_3_desconto_cupom
"Carrinho de Bebê Premium Confort","Carrinho ultra confortável com suspensão e rodas grandes para todos os terrenos. Inclui capa de chuva e mosquiteiro.","Baby Confort","Premium 2024","Transporte","https://images.unsplash.com/photo-1544717302-de2939b7ef71?w=500","Mercado Livre","https://mercadolivre.com.br/carrinho-premium",899.90,1299.90,4.8,150,15.90,"5-7 dias úteis",12,74.99,"DESCONTO10",50.00,"Shopee","https://shopee.com.br/carrinho-premium",849.90,1199.90,4.9,200,0,"3-5 dias úteis",10,84.99,"FRETEGRATIS",0,"Amazon","https://amazon.com.br/carrinho-premium",929.90,1399.90,4.7,89,25.00,"7-10 dias úteis",18,51.66,"PRIME15",75.00
"Kit Berço Doce Sonho Completo","Kit completo para berço com edredom, travesseiro, protetor e lençóis. Material 100% algodão hipoalergênico.","Doce Sonho","Nuvem Azul","Móveis","https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=500","Magazine Luiza","https://magazineluiza.com.br/kit-berco",189.90,249.90,4.6,320,12.90,"3-5 dias úteis",6,31.65,"MAGALU10",18.99,"Americanas","https://americanas.com.br/kit-berco",199.90,279.90,4.5,180,8.90,"4-6 dias úteis",8,24.99,"AMER15",29.99,"Casas Bahia","https://casasbahia.com.br/kit-berco",179.90,239.90,4.7,95,15.90,"5-8 dias úteis",10,17.99,"CASA20",35.98`;

  // Dados de exemplo para demonstração
  const exampleData = [
    {
      nome: "Carrinho de Bebê Premium Confort",
      categoria: "Transporte",
      marca: "Baby Confort",
      lojas: ["Mercado Livre (R$ 899,90)", "Shopee (R$ 849,90)", "Amazon (R$ 929,90)"]
    },
    {
      nome: "Kit Berço Doce Sonho Completo", 
      categoria: "Móveis",
      marca: "Doce Sonho",
      lojas: ["Magazine Luiza (R$ 189,90)", "Americanas (R$ 199,90)", "Casas Bahia (R$ 179,90)"]
    }
  ];

  const downloadTemplate = () => {
    const blob = new Blob([csvTemplate], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', 'template_produtos_multiloja_exemplo.csv');
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    toast({
      title: "Template baixado!",
      description: "Use este arquivo como base para seus produtos",
    });
  };

  const parseCSV = (csvText: string): CSVProduct[] => {
    const lines = csvText.split('\n');
    const headers = lines[0].split(',').map(h => h.trim().replace(/"/g, ''));
    const data: CSVProduct[] = [];

    for (let i = 1; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line) continue;

      const values = line.split(',').map(v => v.trim().replace(/"/g, ''));
      const product: any = {};

      headers.forEach((header, index) => {
        const value = values[index];
        if (value && value !== '') {
          // Converter números
          if (header.includes('preco') || header.includes('avaliacao') || header.includes('frete') || 
              header.includes('parcelas') || header.includes('valor_parcela') || header.includes('desconto')) {
            product[header] = parseFloat(value) || 0;
          } else if (header.includes('num_avaliacoes')) {
            product[header] = parseInt(value) || 0;
          } else {
            product[header] = value;
          }
        }
      });

      data.push(product as CSVProduct);
    }

    return data;
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile && selectedFile.type === 'text/csv') {
      setFile(selectedFile);
      
      // Preview do arquivo
      const reader = new FileReader();
      reader.onload = (e) => {
        const csvText = e.target?.result as string;
        try {
          const parsed = parseCSV(csvText);
          setPreviewData(parsed.slice(0, 5)); // Mostrar apenas os primeiros 5 para preview
        } catch (error) {
          console.error('Erro ao fazer preview do CSV:', error);
          toast({
            title: "Erro no arquivo",
            description: "Não foi possível fazer o preview do arquivo CSV",
            variant: "destructive"
          });
        }
      };
      reader.readAsText(selectedFile);
    } else {
      toast({
        title: "Arquivo inválido",
        description: "Por favor, selecione um arquivo CSV válido",
        variant: "destructive"
      });
    }
  };

  const findOrCreateStore = async (storeName: string): Promise<number> => {
    // Buscar loja existente
    const { data: existingStore } = await supabase
      .from('stores')
      .select('id')
      .eq('name', storeName)
      .single();

    if (existingStore) {
      return existingStore.id;
    }

    // Criar nova loja
    const { data: newStore, error } = await supabase
      .from('stores')
      .insert({
        name: storeName,
        domain: storeName.toLowerCase().replace(/\s+/g, '') + '.com.br'
      })
      .select('id')
      .single();

    if (error) throw error;
    return newStore.id;
  };

  const findOrCreateCategory = async (categoryName: string): Promise<number> => {
    // Buscar categoria existente
    const { data: existingCategory } = await supabase
      .from('categories')
      .select('id')
      .eq('name', categoryName)
      .single();

    if (existingCategory) {
      return existingCategory.id;
    }

    // Criar nova categoria
    const { data: newCategory, error } = await supabase
      .from('categories')
      .insert({
        name: categoryName,
        description: `Categoria ${categoryName}`
      })
      .select('id')
      .single();

    if (error) throw error;
    return newCategory.id;
  };

  const processProduct = async (productData: CSVProduct): Promise<ProcessResult> => {
    try {
      // Validações básicas
      if (!productData.nome || !productData.categoria) {
        return {
          success: false,
          productName: productData.nome || 'Produto sem nome',
          error: 'Nome e categoria são obrigatórios'
        };
      }

      // Encontrar ou criar categoria
      const categoryId = await findOrCreateCategory(productData.categoria);

      // Criar produto
      const { data: product, error: productError } = await supabase
        .from('products')
        .insert({
          name: productData.nome,
          description: productData.descricao || '',
          brand: productData.marca || '',
          model: productData.modelo || '',
          category_id: categoryId,
          image_url: productData.imagem_url || '',
          has_analysis: false
        })
        .select()
        .single();

      if (productError) throw productError;

      // Processar ofertas das lojas
      const offers = [];
      let offersCreated = 0;

      for (let i = 1; i <= 3; i++) {
        const storeNameKey = `loja_${i}_nome` as keyof CSVProduct;
        const storeUrlKey = `loja_${i}_url` as keyof CSVProduct;
        const priceKey = `loja_${i}_preco` as keyof CSVProduct;

        const storeName = productData[storeNameKey] as string;
        const storeUrl = productData[storeUrlKey] as string;
        const price = productData[priceKey] as number;

        if (storeName && storeUrl && price) {
          try {
            const storeId = await findOrCreateStore(storeName);

            const offer = {
              product_id: product.id,
              store_id: storeId,
              store_product_url: storeUrl,
              price: price,
              original_price: productData[`loja_${i}_preco_original` as keyof CSVProduct] as number || undefined,
              rating: productData[`loja_${i}_avaliacao` as keyof CSVProduct] as number || undefined,
              review_count: productData[`loja_${i}_num_avaliacoes` as keyof CSVProduct] as number || undefined,
              shipping_cost: productData[`loja_${i}_frete` as keyof CSVProduct] as number || undefined,
              shipping_time: productData[`loja_${i}_prazo_entrega` as keyof CSVProduct] as string || undefined,
              installments: productData[`loja_${i}_parcelas` as keyof CSVProduct] as number || undefined,
              installment_value: productData[`loja_${i}_valor_parcela` as keyof CSVProduct] as number || undefined,
              coupon_code: productData[`loja_${i}_cupom` as keyof CSVProduct] as string || undefined,
              coupon_discount: productData[`loja_${i}_desconto_cupom` as keyof CSVProduct] as number || undefined
            };

            offers.push(offer);
            offersCreated++;
          } catch (storeError) {
            console.error(`Erro ao processar loja ${i}:`, storeError);
          }
        }
      }

      // Inserir ofertas
      if (offers.length > 0) {
        const { error: offersError } = await supabase
          .from('product_offers')
          .insert(offers);

        if (offersError) throw offersError;

        // Atualizar produto para indicar se tem análise disponível
        if (offers.length > 1) {
          await supabase
            .from('products')
            .update({ has_analysis: true })
            .eq('id', product.id);
        }
      }

      return {
        success: true,
        productName: productData.nome,
        offersCreated
      };

    } catch (error: any) {
      console.error('Erro ao processar produto:', error);
      return {
        success: false,
        productName: productData.nome || 'Produto sem nome',
        error: error.message || 'Erro desconhecido'
      };
    }
  };

  const handleUpload = async () => {
    if (!file) return;

    setUploading(true);
    setProgress(0);
    setResults([]);

    try {
      const reader = new FileReader();
      reader.onload = async (e) => {
        const csvText = e.target?.result as string;
        const products = parseCSV(csvText);

        const processResults: ProcessResult[] = [];

        for (let i = 0; i < products.length; i++) {
          const result = await processProduct(products[i]);
          processResults.push(result);
          setProgress(((i + 1) / products.length) * 100);
        }

        setResults(processResults);
        
        const successCount = processResults.filter(r => r.success).length;
        const errorCount = processResults.filter(r => !r.success).length;

        toast({
          title: "Upload concluído!",
          description: `${successCount} produtos processados com sucesso, ${errorCount} erros`,
        });
      };

      reader.readAsText(file);
    } catch (error) {
      console.error('Erro no upload:', error);
      toast({
        title: "Erro no upload",
        description: "Não foi possível processar o arquivo",
        variant: "destructive"
      });
    } finally {
      setUploading(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setProgress(0);
    setResults([]);
    setPreviewData([]);
    setShowPreview(false);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="upload" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="upload">Upload CSV</TabsTrigger>
          <TabsTrigger value="example">Exemplo</TabsTrigger>
          <TabsTrigger value="instructions">Instruções</TabsTrigger>
        </TabsList>

        <TabsContent value="upload" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Upload className="h-5 w-5" />
                Upload em Massa de Produtos
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Template Download */}
              <Alert>
                <FileText className="h-4 w-4" />
                <AlertDescription>
                  Baixe o template CSV com dados de exemplo para garantir que seus dados estejam no formato correto.
                  <Button 
                    variant="link" 
                    className="p-0 ml-2 h-auto"
                    onClick={downloadTemplate}
                  >
                    <Download className="h-4 w-4 mr-1" />
                    Baixar Template com Exemplos
                  </Button>
                </AlertDescription>
              </Alert>

              {/* File Upload */}
              <div className="space-y-4">
                <Label>Arquivo CSV</Label>
                <Input
                  ref={fileInputRef}
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  disabled={uploading}
                />
                
                {file && (
                  <div className="flex items-center gap-4">
                    <Badge variant="secondary">
                      {file.name} ({(file.size / 1024).toFixed(1)} KB)
                    </Badge>
                    
                    {previewData.length > 0 && (
                      <Dialog open={showPreview} onOpenChange={setShowPreview}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-2" />
                            Preview
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>Preview dos Dados</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <p className="text-sm text-muted-foreground">
                              Mostrando os primeiros 5 produtos do arquivo:
                            </p>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Nome</TableHead>
                                  <TableHead>Categoria</TableHead>
                                  <TableHead>Marca</TableHead>
                                  <TableHead>Lojas</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {previewData.map((product, index) => {
                                  const stores = [
                                    product.loja_1_nome,
                                    product.loja_2_nome,
                                    product.loja_3_nome
                                  ].filter(Boolean);

                                  return (
                                    <TableRow key={index}>
                                      <TableCell>{product.nome}</TableCell>
                                      <TableCell>{product.categoria}</TableCell>
                                      <TableCell>{product.marca || '-'}</TableCell>
                                      <TableCell>{stores.join(', ') || '-'}</TableCell>
                                    </TableRow>
                                  );
                                })}
                              </TableBody>
                            </Table>
                          </div>
                        </DialogContent>
                      </Dialog>
                    )}
                  </div>
                )}
              </div>

              {/* Upload Progress */}
              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Processando produtos...</span>
                    <span>{Math.round(progress)}%</span>
                  </div>
                  <Progress value={progress} />
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex gap-4">
                <Button 
                  onClick={handleUpload} 
                  disabled={!file || uploading}
                  className="flex-1"
                >
                  {uploading ? 'Processando...' : 'Fazer Upload'}
                </Button>
                
                {(file || results.length > 0) && (
                  <Button 
                    variant="outline" 
                    onClick={resetUpload}
                    disabled={uploading}
                  >
                    Limpar
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Results */}
          {results.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  Resultados do Processamento
                  <Badge variant="secondary">
                    {results.filter(r => r.success).length} / {results.length} sucessos
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-96 overflow-y-auto">
                  {results.map((result, index) => (
                    <div 
                      key={index}
                      className={`flex items-center gap-3 p-3 rounded-lg border ${
                        result.success 
                          ? 'bg-green-50 border-green-200' 
                          : 'bg-red-50 border-red-200'
                      }`}
                    >
                      {result.success ? (
                        <CheckCircle className="h-5 w-5 text-green-600" />
                      ) : (
                        <XCircle className="h-5 w-5 text-red-600" />
                      )}
                      
                      <div className="flex-1">
                        <p className="font-medium">{result.productName}</p>
                        {result.success ? (
                          <p className="text-sm text-muted-foreground">
                            {result.offersCreated} oferta(s) criada(s)
                          </p>
                        ) : (
                          <p className="text-sm text-red-600">{result.error}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="example" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Exemplo de Produtos Multi-Loja
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Veja como os produtos ficam após o processamento do CSV:
              </p>
              
              <div className="space-y-4">
                {exampleData.map((product, index) => (
                  <Card key={index} className="border-l-4 border-l-blue-500">
                    <CardContent className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">{product.nome}</h4>
                        <Badge variant="secondary">{product.categoria}</Badge>
                      </div>
                      <p className="text-sm text-muted-foreground mb-2">
                        Marca: {product.marca}
                      </p>
                      <div className="space-y-1">
                        <p className="text-sm font-medium">Ofertas disponíveis:</p>
                        {product.lojas.map((loja, i) => (
                          <div key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {loja}
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Alert className="mt-4">
                <Info className="h-4 w-4" />
                <AlertDescription>
                  <strong>Análise IA Automática:</strong> Produtos com 2 ou mais ofertas recebem automaticamente 
                  o badge "IA Disponível" e podem ser analisados pelo Gemini para comparação de custo-benefício.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="instructions" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <AlertCircle className="h-5 w-5" />
                Como Usar o Upload CSV
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div>
                  <h4 className="font-semibold mb-2">1. Baixe o Template</h4>
                  <p className="text-sm text-muted-foreground">
                    Clique em "Baixar Template com Exemplos" para obter um arquivo CSV com a estrutura correta e dados de exemplo.
                  </p>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">2. Preencha os Dados</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Edite o arquivo CSV com seus produtos. Campos obrigatórios:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• <strong>nome:</strong> Nome do produto</li>
                    <li>• <strong>categoria:</strong> Categoria do produto</li>
                    <li>• <strong>loja_X_nome:</strong> Nome da loja</li>
                    <li>• <strong>loja_X_url:</strong> Link do produto na loja</li>
                    <li>• <strong>loja_X_preco:</strong> Preço do produto</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">3. Campos Opcionais</h4>
                  <p className="text-sm text-muted-foreground mb-2">
                    Para cada loja (1, 2 ou 3), você pode incluir:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4">
                    <li>• <strong>preco_original:</strong> Preço sem desconto</li>
                    <li>• <strong>avaliacao:</strong> Nota de 0 a 5</li>
                    <li>• <strong>num_avaliacoes:</strong> Número de avaliações</li>
                    <li>• <strong>frete:</strong> Valor do frete</li>
                    <li>• <strong>prazo_entrega:</strong> Prazo de entrega</li>
                    <li>• <strong>parcelas:</strong> Número de parcelas</li>
                    <li>• <strong>valor_parcela:</strong> Valor de cada parcela</li>
                    <li>• <strong>cupom:</strong> Código do cupom</li>
                    <li>• <strong>desconto_cupom:</strong> Valor do desconto</li>
                  </ul>
                </div>

                <div>
                  <h4 className="font-semibold mb-2">4. Faça o Upload</h4>
                  <p className="text-sm text-muted-foreground">
                    Selecione seu arquivo CSV preenchido e clique em "Fazer Upload". O sistema processará automaticamente:
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 ml-4 mt-2">
                    <li>• Criação de categorias (se não existirem)</li>
                    <li>• Criação de lojas (se não existirem)</li>
                    <li>• Cadastro de produtos com todas as ofertas</li>
                    <li>• Ativação automática da análise IA (para produtos com 2+ ofertas)</li>
                  </ul>
                </div>
              </div>

              <Alert>
                <CheckCircle className="h-4 w-4" />
                <AlertDescription>
                  <strong>Dica:</strong> Você pode processar até 100 produtos por vez. Para lotes maiores, 
                  divida em múltiplos arquivos CSV.
                </AlertDescription>
              </Alert>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default CSVUploadComponent;

