import { Heart, Instagram, Facebook, Youtube } from "lucide-react";
import { Button } from "@/components/ui/button";

const Footer = () => {
  return (
    <footer className="bg-foreground text-background py-12">
      <div className="container max-w-screen-xl mx-auto px-4">
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center space-x-2">
              <Heart className="h-8 w-8 text-primary animate-soft-pulse" />
              <div>
                <h3 className="text-xl font-bold">Morada do Soninho</h3>
                <p className="text-sm text-background/70">Brasil</p>
              </div>
            </div>
            <p className="text-background/80 leading-relaxed">
              Há mais de 10 anos cuidando do que você tem de mais precioso. 
              Produtos de qualidade, segurança e muito amor para seu bebê.
            </p>
            <div className="flex space-x-3">
              <Button variant="ghost" size="icon" className="text-background hover:text-primary hover:bg-background/10">
                <Instagram className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-background hover:text-primary hover:bg-background/10">
                <Facebook className="h-5 w-5" />
              </Button>
              <Button variant="ghost" size="icon" className="text-background hover:text-primary hover:bg-background/10">
                <Youtube className="h-5 w-5" />
              </Button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-lg">Produtos</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Carrinhos de Bebê</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Enxoval e Berço</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Brinquedos Educativos</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Roupas para Bebê</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Acessórios</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Higiene e Banho</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-lg">Guias Úteis</h4>
            <ul className="space-y-2">
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Como Escolher Carrinho</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Segurança do Bebê</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Idade dos Brinquedos</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Primeiros Cuidados</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Dicas de Compra</a></li>
              <li><a href="#" className="text-background/80 hover:text-background transition-colors">Avaliações</a></li>
            </ul>
          </div>

          <div>
            <h4 className="font-semibold mb-4 text-lg">Benefícios</h4>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Heart className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-background/80">Produtos</p>
                  <p className="font-medium">Cuidadosamente Selecionados</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Heart className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-background/80">Qualidade</p>
                  <p className="font-medium">Garantida pelos Fabricantes</p>
                </div>
              </div>
              <div className="flex items-center space-x-3">
                <Heart className="h-5 w-5 text-primary" />
                <div>
                  <p className="text-background/80">Recomendações</p>
                  <p className="font-medium">De Mães Experientes</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="border-t border-background/20 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <p className="text-background/60 text-sm">
              © 2024 Morada do Soninho - Brasil. Todos os direitos reservados.
            </p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-background/60 hover:text-background text-sm transition-colors">
                Política de Privacidade
              </a>
              <a href="#" className="text-background/60 hover:text-background text-sm transition-colors">
                Termos de Uso
              </a>
              <a href="#" className="text-background/60 hover:text-background text-sm transition-colors">
                Cookies
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;