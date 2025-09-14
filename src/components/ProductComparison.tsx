import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { X, Heart, ExternalLink, ShoppingCart } from "lucide-react";
import { Product } from "@/lib/supabase";

interface CompareProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  category?: string;
  description: string;
  affiliate_link?: string;
  selected?: boolean;
}

interface ProductComparisonProps {
  products: CompareProduct[];
  onRemoveProduct: (productId: string) => void;
  onClearAll: () => void;
}

const ProductComparison = ({ products, onRemoveProduct, onClearAll }: ProductComparisonProps) => {
  if (products.length === 0) {
    return (
      <div className="text-center py-8">
        <ShoppingCart className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
        <p className="text-muted-foreground">Nenhum produto para comparar</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold">Comparação de Produtos</h2>
        <Button variant="outline" onClick={onClearAll}>
          Limpar Todos
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Card key={product.id} className="relative">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 z-10"
              onClick={() => onRemoveProduct(product.id)}
            >
              <X className="h-4 w-4" />
            </Button>

            <CardHeader>
              <img 
                src={product.image} 
                alt={product.name}
                className="w-full h-48 object-cover rounded-md mb-4"
              />
              <CardTitle className="text-lg pr-8">{product.name}</CardTitle>
            </CardHeader>

            <CardContent className="space-y-4">
              <Badge variant="secondary">{product.category}</Badge>
              
              <div className="text-2xl font-bold text-primary">
                R$ {product.price.toFixed(2)}
              </div>
              
              <p className="text-sm text-muted-foreground line-clamp-3">
                {product.description}
              </p>
              
              <div className="space-y-2 pt-4">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Categoria:</span>
                  <span>{product.category}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Preço:</span>
                  <span className="font-medium">R$ {product.price.toFixed(2)}</span>
                </div>
              </div>
              
              <Button 
                variant="baby" 
                className="w-full"
                onClick={() => window.open(product.affiliate_link, '_blank')}
              >
                <ExternalLink className="h-4 w-4" />
                Ver Produto
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Comparison Table */}
      {products.length > 1 && (
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Comparação Detalhada</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="border-b">
                    <th className="text-left p-4 font-medium">Características</th>
                    {products.map((product) => (
                      <th key={product.id} className="text-left p-4 font-medium min-w-[200px]">
                        {product.name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr className="border-b">
                    <td className="p-4 text-muted-foreground">Preço</td>
                    {products.map((product) => (
                      <td key={product.id} className="p-4 font-bold text-primary">
                        R$ {product.price.toFixed(2)}
                      </td>
                    ))}
                  </tr>
                  <tr className="border-b">
                    <td className="p-4 text-muted-foreground">Categoria</td>
                    {products.map((product) => (
                      <td key={product.id} className="p-4">
                        <Badge variant="secondary">{product.category}</Badge>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td className="p-4 text-muted-foreground">Ação</td>
                    {products.map((product) => (
                      <td key={product.id} className="p-4">
                        <Button 
                          size="sm"
                          variant="baby"
                          onClick={() => window.open(product.affiliate_link, '_blank')}
                        >
                          Ver Produto
                        </Button>
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ProductComparison;