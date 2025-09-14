import React, { useState, useEffect } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Plus, Trash2, Store, Package, DollarSign, Star, Truck, CreditCard } from "lucide-react";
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
  store_id: number;
  store_product_url: string;
  price?: number;
  original_price?: number;
  rating?: number;
  review_count?: number;
  shipping_cost?: number;
  shipping_time?: string;
  payment_methods?: string[];
  installments?: number;
  installment_value?: number;
  coupon_code?: string;
  coupon_discount?: number;
  seller_name?: string;
  seller_rating?: number;
}

interface ProductFormData {
  name: string;
  description: string;
  brand: string;
  model: string;
  category_id: number;
  image_url: string;
  specifications: Record<string, any>;
  offers: ProductOffer[];
}

const MultiStoreProductForm: React.FC = () => {
  const { toast } = useToast();
  const [stores, setStores] = useState<Store[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    description: '',
    brand: '',
    model: '',
    category_id: 0,
    image_url: '',
    specifications: {},
    offers: []
  });

  useEffect(() => {
    loadStores();
    loadCategories();
  }, []);

  const loadStores = async () => {
    try {
      const { data, error } = await supabase
        .from('stores')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setStores(data || []);
    } catch (error) {
      console.error('Erro ao carregar lojas:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as lojas",
        variant: "destructive"
      });
    }
  };

  const loadCategories = async () => {
    try {
      const { data, error } = await supabase
        .from('categories')
        .select('*')
        .order('name');
      
      if (error) throw error;
      setCategories(data || []);
    } catch (error) {
      console.error('Erro ao carregar categorias:', error);
      toast({
        title: "Erro",
        description: "Não foi possível carregar as categorias",
        variant: "destructive"
      });
    }
  };

  const addOffer = () => {
    setFormData(prev => ({
      ...prev,
      offers: [...prev.offers, {
        store_id: 0,
        store_product_url: '',
        payment_methods: []
      }]
    }));
  };

  const removeOffer = (index: number) => {
    setFormData(prev => ({
      ...prev,
      offers: prev.offers.filter((_, i) => i !== index)
    }));
  };

  const updateOffer = (index: number, field: keyof ProductOffer, value: any) => {
    setFormData(prev => ({
      ...prev,
      offers: prev.offers.map((offer, i) => 
        i === index ? { ...offer, [field]: value } : offer
      )
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Validações básicas
      if (!formData.name || !formData.category_id || formData.offers.length === 0) {
        throw new Error('Preencha todos os campos obrigatórios');
      }

      // Criar produto
      const { data: product, error: productError } = await supabase
        .from('products')
        .insert({
          name: formData.name,
          description: formData.description,
          brand: formData.brand,
          model: formData.model,
          category_id: formData.category_id,
          image_url: formData.image_url,
          specifications: formData.specifications,
          has_analysis: false
        })
        .select()
        .single();

      if (productError) throw productError;

      // Criar ofertas
      const offersToInsert = formData.offers.map(offer => ({
        ...offer,
        product_id: product.id
      }));

      const { error: offersError } = await supabase
        .from('product_offers')
        .insert(offersToInsert);

      if (offersError) throw offersError;

      toast({
        title: "Sucesso!",
        description: "Produto cadastrado com sucesso",
      });

      // Reset form
      setFormData({
        name: '',
        description: '',
        brand: '',
        model: '',
        category_id: 0,
        image_url: '',
        specifications: {},
        offers: []
      });

    } catch (error: any) {
      console.error('Erro ao salvar produto:', error);
      toast({
        title: "Erro",
        description: error.message || "Erro ao salvar produto",
        variant: "destructive"
      });
    } finally {
      setLoading(false);
    }
  };

  const getStoreName = (storeId: number) => {
    return stores.find(s => s.id === storeId)?.name || 'Loja não encontrada';
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      <Card className="shadow-card bg-card/50 backdrop-blur-sm border-0">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Package className="h-6 w-6 text-primary" />
            Cadastrar Produto Multi-Loja
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Informações Básicas do Produto */}
            <div className="space-y-4">
              <h3 className="text-lg font-semibold flex items-center gap-2">
                <Package className="h-5 w-5" />
                Informações do Produto
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="name">Nome do Produto *</Label>
                  <Input
                    id="name"
                    value={formData.name}
                    onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="Ex: Carrinho de Bebê Premium"
                    required
                  />
                </div>
                
                <div>
                  <Label htmlFor="category">Categoria *</Label>
                  <Select 
                    value={formData.category_id.toString()} 
                    onValueChange={(value) => setFormData(prev => ({ ...prev, category_id: parseInt(value) }))}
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
                  <Label htmlFor="brand">Marca</Label>
                  <Input
                    id="brand"
                    value={formData.brand}
                    onChange={(e) => setFormData(prev => ({ ...prev, brand: e.target.value }))}
                    placeholder="Ex: Safety 1st"
                  />
                </div>
                
                <div>
                  <Label htmlFor="model">Modelo</Label>
                  <Input
                    id="model"
                    value={formData.model}
                    onChange={(e) => setFormData(prev => ({ ...prev, model: e.target.value }))}
                    placeholder="Ex: Travel System"
                  />
                </div>
              </div>
              
              <div>
                <Label htmlFor="description">Descrição</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Descrição detalhada do produto..."
                  rows={3}
                />
              </div>
              
              <div>
                <Label htmlFor="image_url">URL da Imagem</Label>
                <Input
                  id="image_url"
                  value={formData.image_url}
                  onChange={(e) => setFormData(prev => ({ ...prev, image_url: e.target.value }))}
                  placeholder="https://exemplo.com/imagem.jpg"
                />
              </div>
            </div>

            <Separator />

            {/* Ofertas das Lojas */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold flex items-center gap-2">
                  <Store className="h-5 w-5" />
                  Ofertas das Lojas
                </h3>
                <Button type="button" onClick={addOffer} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Adicionar Loja
                </Button>
              </div>

              {formData.offers.length === 0 && (
                <div className="text-center py-8 text-muted-foreground">
                  <Store className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Nenhuma oferta adicionada ainda</p>
                  <p className="text-sm">Clique em "Adicionar Loja" para começar</p>
                </div>
              )}

              {formData.offers.map((offer, index) => (
                <Card key={index} className="border-2 border-dashed">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Store className="h-4 w-4" />
                        <span className="font-medium">
                          {offer.store_id ? getStoreName(offer.store_id) : 'Nova Oferta'}
                        </span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => removeOffer(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <Label>Loja *</Label>
                        <Select 
                          value={offer.store_id.toString()} 
                          onValueChange={(value) => updateOffer(index, 'store_id', parseInt(value))}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="Selecione a loja" />
                          </SelectTrigger>
                          <SelectContent>
                            {stores.map(store => (
                              <SelectItem key={store.id} value={store.id.toString()}>
                                {store.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      
                      <div>
                        <Label>URL do Produto *</Label>
                        <Input
                          value={offer.store_product_url}
                          onChange={(e) => updateOffer(index, 'store_product_url', e.target.value)}
                          placeholder="https://loja.com/produto"
                        />
                      </div>
                      
                      <div>
                        <Label>Preço (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={offer.price || ''}
                          onChange={(e) => updateOffer(index, 'price', parseFloat(e.target.value) || undefined)}
                          placeholder="99.90"
                        />
                      </div>
                      
                      <div>
                        <Label>Preço Original (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={offer.original_price || ''}
                          onChange={(e) => updateOffer(index, 'original_price', parseFloat(e.target.value) || undefined)}
                          placeholder="149.90"
                        />
                      </div>
                      
                      <div>
                        <Label>Avaliação (1-5)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          min="1"
                          max="5"
                          value={offer.rating || ''}
                          onChange={(e) => updateOffer(index, 'rating', parseFloat(e.target.value) || undefined)}
                          placeholder="4.5"
                        />
                      </div>
                      
                      <div>
                        <Label>Número de Avaliações</Label>
                        <Input
                          type="number"
                          value={offer.review_count || ''}
                          onChange={(e) => updateOffer(index, 'review_count', parseInt(e.target.value) || undefined)}
                          placeholder="150"
                        />
                      </div>
                      
                      <div>
                        <Label>Custo do Frete (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={offer.shipping_cost || ''}
                          onChange={(e) => updateOffer(index, 'shipping_cost', parseFloat(e.target.value) || undefined)}
                          placeholder="15.90"
                        />
                      </div>
                      
                      <div>
                        <Label>Prazo de Entrega</Label>
                        <Input
                          value={offer.shipping_time || ''}
                          onChange={(e) => updateOffer(index, 'shipping_time', e.target.value)}
                          placeholder="5-7 dias úteis"
                        />
                      </div>
                      
                      <div>
                        <Label>Parcelas</Label>
                        <Input
                          type="number"
                          value={offer.installments || ''}
                          onChange={(e) => updateOffer(index, 'installments', parseInt(e.target.value) || undefined)}
                          placeholder="12"
                        />
                      </div>
                      
                      <div>
                        <Label>Valor da Parcela (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={offer.installment_value || ''}
                          onChange={(e) => updateOffer(index, 'installment_value', parseFloat(e.target.value) || undefined)}
                          placeholder="8.33"
                        />
                      </div>
                      
                      <div>
                        <Label>Código do Cupom</Label>
                        <Input
                          value={offer.coupon_code || ''}
                          onChange={(e) => updateOffer(index, 'coupon_code', e.target.value)}
                          placeholder="DESCONTO10"
                        />
                      </div>
                      
                      <div>
                        <Label>Desconto do Cupom (R$)</Label>
                        <Input
                          type="number"
                          step="0.01"
                          value={offer.coupon_discount || ''}
                          onChange={(e) => updateOffer(index, 'coupon_discount', parseFloat(e.target.value) || undefined)}
                          placeholder="10.00"
                        />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="flex justify-end gap-4">
              <Button type="button" variant="outline">
                Cancelar
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? 'Salvando...' : 'Salvar Produto'}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
};

export default MultiStoreProductForm;

