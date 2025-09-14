import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Separator } from "@/components/ui/separator";
import { Edit, Trash2, Plus, Store, Eye, Sparkles, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface Store {
  id: number;
  name: string;
  domain: string;
  logo_url?: string;
}

interface Category {
  id: number;
  name: string;
  description?: string;
}

interface ProductOffer {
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
}

interface Product {
  id: number;
  name: string;
  description?: string;
  brand?: string;
  model?: string;
  category_id: number;
  image_url?: string;
  created_at: string;
  categories: {
    name: string;
  };
  product_offers: ProductOffer[];
}

interface EditProductData {
  name: string;
  description: string;
  brand: string;
  model: string;
  category_id: number;
  image_url: string;
}

const ProductMultiStoreList = () => {
  const [products, setProducts] = useState<Product[]>([]);
  const [stores, setStores] = useState<Store[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editProductData, setEditProductData] = useState<EditProductData>({
    name: '',
    description: '',
    brand: '',
    model: '',
    category_id: 0,
    image_url: ''
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const { toast } = useToast();

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    setLoading(true);
    try {
      // Carregar produtos com ofertas
      const { data: productsData, error: productsError } = await supabase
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
          categories(name),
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

      if (productsError) throw productsError;

      // Carregar lojas
      const { data: storesData, error: storesError } = await supabase
        .from('stores')
        .select('*')
        .order('name');

      if (storesError) throw storesError;

      // Carregar categorias
      const { data: categoriesData, error: categoriesError } = await supabase
        .from('categories')
        .select('*')
        .order('name');

      if (categoriesError) throw categoriesError;

      setProducts(productsData || []);
      setStores(storesData || []);
      setCategories(categoriesData || []);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar os dados",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setEditProductData({
      name: product.name,
      description: product.description || '',
      brand: product.brand || '',
      model: product.model || '',
      category_id: product.category_id,
      image_url: product.image_url || ''
    });
  };

  const handleUpdateProduct = async () => {
    if (!editingProduct) return;

    try {
      const { error } = await supabase
        .from('products')
        .update(editProductData)
        .eq('id', editingProduct.id);

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Produto atualizado com sucesso",
      });

      setEditingProduct(null);
      loadData();
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      toast({
        title: "Erro",
        description: "Não foi possível atualizar o produto",
        variant: "destructive"
      });
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm('Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita.')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('products')
        .delete()
        .eq('id', productId);

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Produto excluído com sucesso",
      });

      loadData();
    } catch (error) {
      console.error('Erro ao excluir produto:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir o produto",
        variant: "destructive"
      });
    }
  };

  const handleDeleteOffer = async (offerId: number) => {
    if (!confirm('Tem certeza que deseja excluir esta oferta?')) {
      return;
    }

    try {
      const { error } = await supabase
        .from('product_offers')
        .delete()
        .eq('id', offerId);

      if (error) throw error;

      toast({
        title: "Sucesso!",
        description: "Oferta excluída com sucesso",
      });

      loadData();
    } catch (error) {
      console.error('Erro ao excluir oferta:', error);
      toast({
        title: "Erro",
        description: "Não foi possível excluir a oferta",
        variant: "destructive"
      });
    }
  };

  const filteredProducts = products.filter(product => {
    const matchesSearch = !searchQuery || 
      product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      product.brand?.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesCategory = selectedCategory === "all" || 
      product.categories.name === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getLowestPrice = (offers: ProductOffer[]) => {
    if (offers.length === 0) return 0;
    return Math.min(...offers.map(offer => offer.price));
  };

  const getHighestPrice = (offers: ProductOffer[]) => {
    if (offers.length === 0) return 0;
    return Math.max(...offers.map(offer => offer.price));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center p-8">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
          <p>Carregando produtos...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Produtos Multi-Loja</h2>
          <p className="text-muted-foreground">
            Gerencie produtos cadastrados com ofertas de múltiplas lojas
          </p>
        </div>
        <Button onClick={() => window.location.href = '/admin/produto-multi-loja'}>
          <Plus className="h-4 w-4 mr-2" />
          Novo Produto
        </Button>
      </div>

      {/* Filtros */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <Input
                placeholder="Buscar por nome ou marca..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="w-full md:w-48">
              <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                <SelectTrigger>
                  <SelectValue placeholder="Categoria" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas as Categorias</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.name}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Lista de Produtos */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Store className="h-5 w-5" />
            Produtos Cadastrados ({filteredProducts.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-muted-foreground mb-4">
                {searchQuery || selectedCategory !== "all" 
                  ? "Nenhum produto encontrado com os filtros aplicados."
                  : "Nenhum produto cadastrado ainda."
                }
              </p>
              <Button onClick={() => window.location.href = '/admin/produto-multi-loja'}>
                <Plus className="h-4 w-4 mr-2" />
                Cadastrar Primeiro Produto
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredProducts.map((product) => (
                <Card key={product.id} className="border-l-4 border-l-primary">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="text-lg font-semibold">{product.name}</h3>
                          <Badge variant="secondary">{product.categories.name}</Badge>
                          {product.product_offers.length > 1 && (
                            <Badge variant="secondary" className="bg-purple-100 text-purple-700">
                              <Sparkles className="h-3 w-3 mr-1" />
                              IA Disponível
                            </Badge>
                          )}
                        </div>
                        
                        {product.brand && (
                          <p className="text-sm text-muted-foreground mb-2">
                            Marca: {product.brand}
                          </p>
                        )}
                        
                        {product.description && (
                          <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
                            {product.description}
                          </p>
                        )}

                        <div className="flex items-center gap-4 text-sm">
                          <span className="font-medium">
                            {product.product_offers.length} oferta(s)
                          </span>
                          {product.product_offers.length > 0 && (
                            <>
                              <span>
                                Preço: R$ {getLowestPrice(product.product_offers).toFixed(2)}
                                {product.product_offers.length > 1 && 
                                  ` - R$ ${getHighestPrice(product.product_offers).toFixed(2)}`
                                }
                              </span>
                            </>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button variant="outline" size="sm">
                              <Eye className="h-4 w-4" />
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle>Detalhes do Produto</DialogTitle>
                            </DialogHeader>
                            <div className="space-y-4">
                              <div className="grid grid-cols-2 gap-4">
                                <div>
                                  <Label>Nome</Label>
                                  <p className="font-medium">{product.name}</p>
                                </div>
                                <div>
                                  <Label>Categoria</Label>
                                  <p>{product.categories.name}</p>
                                </div>
                                {product.brand && (
                                  <div>
                                    <Label>Marca</Label>
                                    <p>{product.brand}</p>
                                  </div>
                                )}
                                {product.model && (
                                  <div>
                                    <Label>Modelo</Label>
                                    <p>{product.model}</p>
                                  </div>
                                )}
                              </div>
                              
                              {product.description && (
                                <div>
                                  <Label>Descrição</Label>
                                  <p className="text-sm text-muted-foreground">{product.description}</p>
                                </div>
                              )}

                              <Separator />

                              <div>
                                <Label className="text-base font-semibold">
                                  Ofertas ({product.product_offers.length})
                                </Label>
                                <div className="mt-3 space-y-3">
                                  {product.product_offers.map((offer) => (
                                    <Card key={offer.id} className="p-4">
                                      <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                          <div className="flex items-center gap-2 mb-2">
                                            <h4 className="font-medium">{offer.stores.name}</h4>
                                            <Badge variant="outline">R$ {offer.price.toFixed(2)}</Badge>
                                          </div>
                                          
                                          <div className="grid grid-cols-2 gap-2 text-sm text-muted-foreground">
                                            {offer.original_price && (
                                              <span>Preço original: R$ {offer.original_price.toFixed(2)}</span>
                                            )}
                                            {offer.rating && (
                                              <span>Avaliação: {offer.rating}/5</span>
                                            )}
                                            {offer.review_count && (
                                              <span>{offer.review_count} avaliações</span>
                                            )}
                                            {offer.shipping_cost !== undefined && (
                                              <span>Frete: {offer.shipping_cost === 0 ? 'Grátis' : `R$ ${offer.shipping_cost.toFixed(2)}`}</span>
                                            )}
                                            {offer.shipping_time && (
                                              <span>Entrega: {offer.shipping_time}</span>
                                            )}
                                            {offer.installments && (
                                              <span>{offer.installments}x de R$ {offer.installment_value?.toFixed(2)}</span>
                                            )}
                                            {offer.coupon_code && (
                                              <span>Cupom: {offer.coupon_code}</span>
                                            )}
                                          </div>
                                        </div>
                                        
                                        <div className="flex items-center gap-2">
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => window.open(offer.store_product_url, '_blank')}
                                          >
                                            <ExternalLink className="h-4 w-4" />
                                          </Button>
                                          <Button
                                            variant="outline"
                                            size="sm"
                                            onClick={() => handleDeleteOffer(offer.id)}
                                          >
                                            <Trash2 className="h-4 w-4" />
                                          </Button>
                                        </div>
                                      </div>
                                    </Card>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </DialogContent>
                        </Dialog>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditProduct(product)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>

                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteProduct(product.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>

                    {/* Resumo das ofertas */}
                    <div className="flex flex-wrap gap-2">
                      {product.product_offers.slice(0, 3).map((offer) => (
                        <Badge key={offer.id} variant="outline" className="text-xs">
                          {offer.stores.name}: R$ {offer.price.toFixed(2)}
                        </Badge>
                      ))}
                      {product.product_offers.length > 3 && (
                        <Badge variant="outline" className="text-xs">
                          +{product.product_offers.length - 3} mais
                        </Badge>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Modal de Edição */}
      <Dialog open={!!editingProduct} onOpenChange={() => setEditingProduct(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Editar Produto</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Nome *</Label>
              <Input
                value={editProductData.name}
                onChange={(e) => setEditProductData(prev => ({ ...prev, name: e.target.value }))}
                placeholder="Nome do produto"
              />
            </div>

            <div>
              <Label>Descrição</Label>
              <Textarea
                value={editProductData.description}
                onChange={(e) => setEditProductData(prev => ({ ...prev, description: e.target.value }))}
                placeholder="Descrição do produto"
                rows={3}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Marca</Label>
                <Input
                  value={editProductData.brand}
                  onChange={(e) => setEditProductData(prev => ({ ...prev, brand: e.target.value }))}
                  placeholder="Marca"
                />
              </div>

              <div>
                <Label>Modelo</Label>
                <Input
                  value={editProductData.model}
                  onChange={(e) => setEditProductData(prev => ({ ...prev, model: e.target.value }))}
                  placeholder="Modelo"
                />
              </div>
            </div>

            <div>
              <Label>Categoria *</Label>
              <Select 
                value={editProductData.category_id.toString()} 
                onValueChange={(value) => setEditProductData(prev => ({ ...prev, category_id: parseInt(value) }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Selecione uma categoria" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map(category => (
                    <SelectItem key={category.id} value={category.id.toString()}>
                      {category.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label>URL da Imagem</Label>
              <Input
                value={editProductData.image_url}
                onChange={(e) => setEditProductData(prev => ({ ...prev, image_url: e.target.value }))}
                placeholder="https://exemplo.com/imagem.jpg"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setEditingProduct(null)}>
                Cancelar
              </Button>
              <Button onClick={handleUpdateProduct}>
                Salvar Alterações
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default ProductMultiStoreList;

