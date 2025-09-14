import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, Upload, Link as LinkIcon } from "lucide-react";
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

const EnhancedProductForm = () => {
  const [formData, setFormData] = useState<ProductFormData>({
    name: "",
    price: "",
    category: "",
    image: "",
    description: "",
    affiliate_link: ""
  });
  const [loading, setLoading] = useState(false);
  const [imagePreview, setImagePreview] = useState("");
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

    if (user && isEditing) {
      loadProduct();
    }
  }, [user, authLoading, navigate, isEditing]);

  useEffect(() => {
    setImagePreview(formData.image);
  }, [formData.image]);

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

  const generateProductDescription = () => {
    const suggestions = [
      `${formData.name} - Um produto essencial para o desenvolvimento do seu bebê.`,
      `Produto de alta qualidade da categoria ${formData.category}.`,
      "Materiais seguros e certificados para a tranquilidade dos pais.",
      "Design pensado no conforto e segurança do bebê.",
      "Fácil de usar e manter, ideal para o dia a dia."
    ];
    
    const description = suggestions.join(" ");
    setFormData(prev => ({ ...prev, description }));
    toast.success("Descrição gerada automaticamente!");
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

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Formulário */}
          <Card>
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
                        <SelectItem value="Transporte">Transporte</SelectItem>
                        <SelectItem value="Alimentação">Alimentação</SelectItem>
                        <SelectItem value="Higiene">Higiene</SelectItem>
                        <SelectItem value="Segurança">Segurança</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="image">URL da Imagem *</Label>
                  <div className="flex gap-2">
                    <Input
                      id="image"
                      value={formData.image}
                      onChange={(e) => handleInputChange("image", e.target.value)}
                      placeholder="https://exemplo.com/imagem.jpg"
                      required
                    />
                    <Button type="button" variant="outline" size="icon">
                      <Upload className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <Label htmlFor="description">Descrição *</Label>
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="sm"
                      onClick={generateProductDescription}
                    >
                      Gerar Automaticamente
                    </Button>
                  </div>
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
                  <div className="flex gap-2">
                    <Input
                      id="affiliate_link"
                      value={formData.affiliate_link}
                      onChange={(e) => handleInputChange("affiliate_link", e.target.value)}
                      placeholder="https://loja.com/produto?ref=affiliate"
                      required
                    />
                    <Button 
                      type="button" 
                      variant="outline" 
                      size="icon"
                      onClick={() => window.open(formData.affiliate_link, '_blank')}
                      disabled={!formData.affiliate_link}
                    >
                      <LinkIcon className="h-4 w-4" />
                    </Button>
                  </div>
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

          {/* Preview */}
          <Card>
            <CardHeader>
              <CardTitle>Preview do Produto</CardTitle>
              <CardDescription>
                Veja como o produto aparecerá na loja
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {imagePreview && (
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-full h-48 object-cover rounded-md"
                    onError={(e) => {
                      e.currentTarget.src = 'https://via.placeholder.com/400x300?text=Imagem+não+encontrada';
                    }}
                  />
                )}
                
                <div>
                  <h3 className="font-semibold text-lg">{formData.name || "Nome do produto"}</h3>
                  {formData.category && (
                    <span className="inline-block bg-secondary text-secondary-foreground px-2 py-1 rounded-md text-xs mt-1">
                      {formData.category}
                    </span>
                  )}
                </div>
                
                <p className="text-sm text-muted-foreground">
                  {formData.description || "Descrição do produto aparecerá aqui..."}
                </p>
                
                {formData.price && (
                  <div className="text-2xl font-bold text-primary">
                    R$ {parseFloat(formData.price || "0").toFixed(2)}
                  </div>
                )}
                
                <Button variant="baby" className="w-full" disabled>
                  Ver Produto
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default EnhancedProductForm;