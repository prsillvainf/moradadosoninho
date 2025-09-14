import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Heart, ExternalLink, X } from "lucide-react";
import { useFavorites } from "@/hooks/useFavorites";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const Favorites = () => {
  const { favorites, removeFromFavorites } = useFavorites();

  if (favorites.length === 0) {
    return (
      <div className="min-h-screen bg-gradient-warm">
        <Header />
        <main className="pt-24 pb-16">
          <div className="container max-w-screen-xl mx-auto px-4">
            <div className="text-center py-12">
              <Heart className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-4">Nenhum favorito ainda</h1>
              <p className="text-muted-foreground mb-6">
                Adicione produtos aos seus favoritos para vê-los aqui
              </p>
              <Button variant="baby" onClick={() => window.location.href = "/produtos"}>
                Explorar Produtos
              </Button>
            </div>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-warm">
      <Header />
      <main className="pt-24 pb-16">
        <div className="container max-w-screen-xl mx-auto px-4">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
              <Heart className="h-4 w-4 mr-2" />
              Meus Favoritos
            </Badge>
            <h1 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
              Produtos <span className="text-primary">Favoritos</span>
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              {favorites.length} {favorites.length === 1 ? 'produto salvo' : 'produtos salvos'}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {favorites.map((product) => (
              <Card key={product.id} className="group hover:shadow-gentle transition-all duration-300">
                <CardContent className="p-0">
                  <div className="relative overflow-hidden rounded-t-lg">
                    <img 
                      src={product.image} 
                      alt={product.name}
                      className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    <Button 
                      variant="ghost" 
                      size="icon" 
                      className="absolute top-3 right-3 bg-background/80 hover:bg-background"
                      onClick={() => removeFromFavorites(product.id)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                  
                  <div className="p-6">
                    <h3 className="font-semibold text-lg mb-2 group-hover:text-primary transition-colors">
                      {product.name}
                    </h3>
                    
                    <div className="text-2xl font-bold text-primary mb-4">
                      R$ {product.price.toFixed(2)}
                    </div>
                    
                    <Button 
                      variant="baby" 
                      className="w-full"
                      onClick={() => window.open(product.affiliate_link, '_blank')}
                    >
                      <ExternalLink className="h-4 w-4" />
                      Ver Produto
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Favorites;