import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { productAPI, Product } from "@/lib/supabase";

interface ProductFormData {
  name: string;
  price: string;
  category: string;
  image: string;
  description: string;
  affiliate_link: string;
}

const ProductForm = () => {
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    price: "",
    category: "",
    image: "",
    description: "",
    affiliate_link: ""
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { id } = useParams();
  const { user, loading: authLoading } = useAuth();
  const isEditing = Boolean(id && id !== "novo");

  useEffect(() => {
    // Redirect if not authenticated
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }

    // Se estiver editando, carregar dados do produto
    if (user && isEditing) {
      loadProduct();
    }
  }, [user, authLoading, navigate, isEditing]);

  const loadProduct = async () => {
    if (!id || id === "novo") return;
    
    try {
      const product = await productAPI.getProduct(id);
      setFormData({
        name: product.name,
        price: product.price.toString(),
        category: product.category || '',
        image: product.image_url,
        description: product.description,
        affiliate_link: product.affiliate_link || ''
      });
    } catch (error: any) {
      toast.error("Erro ao carregar produto: " + error.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const productData = {
        name: formData.name,
        price: parseFloat(formData.price),
        category: formData.category,
        image_url: formData.image,
        description: formData.description,
        affiliate_link: formData.affiliate_link
      };

      if (isEditing && id) {
        await productAPI.updateProduct(id, productData);
        toast.success("Produto atualizado com sucesso!");
      } else {
        await productAPI.createProduct(productData);
        toast.success("Produto cadastrado com sucesso!");
      }
      
      navigate("/admin");
    } catch (error: any) {
      toast.error("Erro ao salvar produto: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field: keyof ProductFormData, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="min-h-screen bg-gradient-baby">
      <div className="container mx-auto p-6">
        <div className="mb-6">
          <Button 
            onClick={() => navigate("/admin")} 
            variant="outline" 
            className="mb-4"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar para Admin
          </Button>
          
          <h1 className="text-3xl font-bold text-primary">
            {isEditing ? "Editar Produto" : "Novo Produto"}
          </h1>
          <p className="text-muted-foreground">
            {isEditing ? "Atualize as informações do produto" : "Cadastre um novo produto para a loja"}
          </p>
        </div>

        <Card className="max-w-2xl mx-auto">
          <CardHeader>
            <CardTitle>Informações do Produto</CardTitle>
            <CardDescription>
              Preencha todos os campos obrigatórios
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="name">Nome do Produto *</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) => handleInputChange("name", e.target.value)}
                  placeholder="Ex: Carrinho de Bebê Premium"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="price">Preço (R$) *</Label>
                  <Input
                    id="price"
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => handleInputChange("price", e.target.value)}
                    placeholder="299.99"
                    required
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category">Categoria *</Label>
                  <Select 
                    value={formData.category} 
                    onValueChange={(value) => handleInputChange("category", value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Selecione uma categoria" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Roupas">Roupas</SelectItem>
                      <SelectItem value="Brinquedos">Brinquedos</SelectItem>
                      <SelectItem value="Móveis">Móveis</SelectItem>
                      <SelectItem value="Passeio">Passeio</SelectItem>
                      <SelectItem value="Alimentação">Alimentação</SelectItem>
                      <SelectItem value="Higiene">Higiene</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="image">URL da Imagem *</Label>
                <Input
                  id="image"
                  value={formData.image}
                  onChange={(e) => handleInputChange("image", e.target.value)}
                  placeholder="https://exemplo.com/imagem.jpg"
                  required
                />
                {formData.image && (
                  <img 
                    src={formData.image} 
                    alt="Preview" 
                    className="w-32 h-32 object-cover rounded-md mt-2"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="description">Descrição *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange("description", e.target.value)}
                  placeholder="Descreva o produto, suas características e benefícios..."
                  rows={4}
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="affiliate_link">Link de Afiliado *</Label>
                <Input
                  id="affiliate_link"
                  value={formData.affiliate_link}
                  onChange={(e) => handleInputChange("affiliate_link", e.target.value)}
                  placeholder="https://loja.com/produto?ref=affiliate"
                  required
                />
              </div>

              <div className="flex gap-4">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={() => navigate("/admin")}
                  className="flex-1"
                >
                  Cancelar
                </Button>
                <Button 
                  type="submit" 
                  variant="baby"
                  disabled={loading}
                  className="flex-1"
                >
                  {loading ? "Salvando..." : isEditing ? "Atualizar" : "Cadastrar"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ProductForm;