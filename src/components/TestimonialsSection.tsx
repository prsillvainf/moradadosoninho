import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star, Quote } from "lucide-react";

const testimonials = [
  {
    id: 1,
    name: "Ana Carolina Silva",
    role: "Mãe do Gabriel, 8 meses",
    content: "A Morada do Soninho transformou nossa experiência como pais! Os produtos são de qualidade excepcional e chegaram super rápido. O carrinho que compramos é perfeito - meu bebê adora os passeios e eu me sinto segura sabendo que ele está confortável.",
    rating: 5,
    verified: true,
  },
  {
    id: 2,
    name: "Mariana Santos",
    role: "Mãe da Sofia, 1 ano",
    content: "Comprei o kit de enxoval e fiquei impressionada com a qualidade dos tecidos! São super macios e minha bebê dorme muito melhor. O atendimento é excelente, sempre muito atenciosos e prontos para ajudar. Recomendo de olhos fechados!",
    rating: 5,
    verified: true,
  },
  {
    id: 3,
    name: "Juliana Oliveira",
    role: "Mãe do Pedro, 6 meses",
    content: "Estava procurando brinquedos educativos seguros e encontrei tudo aqui! Os brinquedos são lindos, coloridos e meu filho adora brincar. É visível como eles estimulam o desenvolvimento dele. Já fiz várias compras e sempre fico satisfeita.",
    rating: 5,
    verified: true,
  },
  {
    id: 4,
    name: "Fernanda Costa",
    role: "Mãe da Laura, 4 meses",
    content: "Como mãe de primeira viagem, estava muito insegura sobre quais produtos escolher. A equipe da Morada do Soninho me orientou super bem e todos os produtos superaram minhas expectativas. Preços justos e qualidade incomparável!",
    rating: 5,
    verified: true,
  },
];

const TestimonialsSection = () => {
  return (
    <section id="depoimentos" className="py-16 lg:py-24 bg-baby-pink/30">
      <div className="container max-w-screen-xl mx-auto px-4">
        <div className="text-center mb-16">
          <Badge variant="secondary" className="mb-4 px-4 py-2 text-sm">
            Depoimentos Reais
          </Badge>
          <h2 className="text-3xl lg:text-5xl font-bold text-foreground mb-6">
            O que as <span className="text-primary">mamães dizem</span>
          </h2>
          <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
            Mais de 10.000 mamães já confiam em nossos produtos. Veja alguns depoimentos de quem já faz parte da nossa família
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
          {testimonials.map((testimonial) => (
            <Card key={testimonial.id} className="relative group hover:shadow-gentle transition-all duration-300 border-0 shadow-card bg-background/80 backdrop-blur-sm">
              <CardContent className="p-8">
                <div className="absolute -top-4 left-8">
                  <div className="bg-primary/10 p-3 rounded-full">
                    <Quote className="h-6 w-6 text-primary" />
                  </div>
                </div>
                
                <div className="pt-6">
                  <div className="flex items-center space-x-2 mb-4">
                    <div className="flex">
                      {[...Array(testimonial.rating)].map((_, i) => (
                        <Star key={i} className="h-4 w-4 text-primary fill-current" />
                      ))}
                    </div>
                    {testimonial.verified && (
                      <Badge variant="outline" className="text-xs px-2 py-1">
                        ✓ Compra Verificada
                      </Badge>
                    )}
                  </div>
                  
                  <blockquote className="text-muted-foreground leading-relaxed mb-6 text-base">
                    "{testimonial.content}"
                  </blockquote>
                  
                  <div className="border-t border-border/20 pt-4">
                    <div className="font-semibold text-foreground">{testimonial.name}</div>
                    <div className="text-sm text-muted-foreground">{testimonial.role}</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="text-center mt-12">
          <div className="bg-background/60 backdrop-blur-sm rounded-2xl p-8 max-w-2xl mx-auto shadow-card">
            <div className="flex items-center justify-center space-x-4 mb-4">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="h-6 w-6 text-primary fill-current" />
                ))}
              </div>
              <span className="text-2xl font-bold text-primary">4.9/5</span>
            </div>
            <p className="text-muted-foreground">
              Baseado em mais de <strong>3.500 avaliações</strong> de mamães satisfeitas
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};

export default TestimonialsSection;