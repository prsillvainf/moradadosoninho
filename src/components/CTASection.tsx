import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Heart, ShoppingBag, Star } from "lucide-react";

const CTASection = () => {
  return (
    <section id="guia" className="py-16 lg:py-24 bg-gradient-hero">
      <div className="container max-w-screen-xl mx-auto px-4">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8">
            <div>
              <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
                <Heart className="h-4 w-4 mr-2" />
                Guia Especial
              </Badge>
              <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
                Escolha o <span className="text-primary">melhor produto</span> para seu bebê
              </h2>
              <p className="text-xl text-muted-foreground leading-relaxed">
                Cada bebê é único e merece produtos especiais. Nossa curadoria cuidadosa 
                garante que você encontre exatamente o que precisa para cada fase do desenvolvimento.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="text-center p-4 bg-background/60 backdrop-blur-sm rounded-lg shadow-card">
                <div className="text-2xl font-bold text-primary mb-1">Qualidade</div>
                <div className="text-sm text-muted-foreground">Produtos Premium</div>
              </div>
              <div className="text-center p-4 bg-background/60 backdrop-blur-sm rounded-lg shadow-card">
                <div className="text-2xl font-bold text-primary mb-1">Segurança</div>
                <div className="text-sm text-muted-foreground">Certificados</div>
              </div>
            </div>

            <div className="flex items-center space-x-4 p-4 bg-background/60 backdrop-blur-sm rounded-lg shadow-card">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-5 w-5 text-primary fill-current" />
                ))}
              </div>
              <div>
                <div className="font-semibold text-foreground">Avaliação 4.9/5</div>
                <div className="text-sm text-muted-foreground">Mais de 10.000 mamães satisfeitas</div>
              </div>
            </div>
          </div>

          <Card className="shadow-gentle border-0 bg-background/80 backdrop-blur-sm">
            <CardContent className="p-8">
              <div className="text-center mb-6">
                <Heart className="h-12 w-12 text-primary mx-auto mb-4 animate-soft-pulse" />
                <h3 className="text-2xl font-bold text-foreground mb-2">
                  Dicas de Especialista
                </h3>
                <p className="text-muted-foreground">
                  Conselhos importantes para escolher os melhores produtos
                </p>
              </div>

              <div className="space-y-6">
                <div className="p-4 bg-baby-pink/10 rounded-lg border border-baby-pink/20">
                  <h4 className="font-semibold text-foreground mb-2">🚼 0-6 meses</h4>
                  <p className="text-sm text-muted-foreground">
                    Priorize segurança e conforto. Berços com laterais altas, 
                    carrinhos com sistema de proteção e brinquedos sensoriais.
                  </p>
                </div>
                
                <div className="p-4 bg-baby-blue/10 rounded-lg border border-baby-blue/20">
                  <h4 className="font-semibold text-foreground mb-2">👶 6-12 meses</h4>
                  <p className="text-sm text-muted-foreground">
                    Fase de exploração! Brinquedos educativos, andadores seguros 
                    e produtos que estimulem o desenvolvimento motor.
                  </p>
                </div>
                
                <div className="p-4 bg-baby-yellow/10 rounded-lg border border-baby-yellow/20">
                  <h4 className="font-semibold text-foreground mb-2">🧒 1+ anos</h4>
                  <p className="text-sm text-muted-foreground">
                    Independência crescente. Produtos que incentivem a criatividade, 
                    coordenação e primeiras interações sociais.
                  </p>
                </div>
              </div>

              <div className="mt-8 pt-6 border-t border-border/20">
                <Button 
                  variant="hero" 
                  size="xl" 
                  className="w-full"
                  onClick={() => window.open('https://shopee.com.br/produtos-bebe', '_blank')}
                >
                  <ShoppingBag className="h-5 w-5" />
                  Ver Produtos Recomendados
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </section>
  );
};

export default CTASection;