import { Button } from "@/components/ui/button";
import { Heart, Star, ShoppingBag } from "lucide-react";
import heroImage from "@/assets/hero-mae-bebe-brasileiro.jpg";

const HeroSection = () => {
  return (
    <section className="relative min-h-[90vh] bg-gradient-hero overflow-hidden">
      <div className="container max-w-screen-xl mx-auto px-4 py-12 lg:py-20">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 text-center lg:text-left">
            <div className="space-y-4">
              <div className="flex items-center justify-center lg:justify-start space-x-2 mb-4">
                <div className="flex">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="h-5 w-5 text-primary fill-current" />
                  ))}
                </div>
                <span className="text-sm text-muted-foreground font-medium">
                  Confiança de mais de 10.000 mamães
                </span>
              </div>
              
              <h1 className="text-4xl lg:text-6xl font-bold text-foreground leading-tight">
                Amor e cuidado em cada
                <span className="text-primary"> produto</span>
              </h1>
              
              <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl">
                Na Morada do Soninho, oferecemos produtos cuidadosamente selecionados 
                para acompanhar cada momento especial do seu pequeno. Qualidade, 
                segurança e carinho em cada detalhe.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <Button variant="hero" size="xl" className="animate-bounce-gentle">
                <ShoppingBag className="h-5 w-5" />
                Ver Nossos Produtos
              </Button>
              <Button variant="soft" size="xl">
                <Heart className="h-5 w-5" />
                Falar com Especialista
              </Button>
            </div>

            <div className="grid grid-cols-3 gap-8 pt-8 border-t border-border/20">
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">10.000+</div>
                <div className="text-sm text-muted-foreground">Mamães Satisfeitas</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">50.000+</div>
                <div className="text-sm text-muted-foreground">Produtos Entregues</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-primary">99%</div>
                <div className="text-sm text-muted-foreground">Recomendação</div>
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="relative rounded-2xl overflow-hidden shadow-gentle animate-gentle-float">
              <img 
                src={heroImage} 
                alt="Mãe feliz segurando seu bebê - Morada do Soninho" 
                className="w-full h-[600px] object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-primary/10 to-transparent"></div>
            </div>
            
            {/* Elementos decorativos */}
            <div className="absolute -top-4 -right-4 w-20 h-20 bg-baby-pink rounded-full animate-soft-pulse"></div>
            <div className="absolute -bottom-6 -left-6 w-16 h-16 bg-baby-blue rounded-full animate-gentle-float"></div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default HeroSection;