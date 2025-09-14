import { supabase } from "@/integrations/supabase/client";

// Função para verificar se o Supabase está configurado  
export const isSupabaseConfigured = (): boolean => {
  return true; // Supabase está configurado
};

export interface Product {
  id: string;
  name: string;
  price: number;
  category?: string;
  image_url: string;
  description: string;
  affiliate_link?: string;
  created_at: string | null;
}

// Product API functions
export const productAPI = {
  // Get all products with pagination
  async getProducts(page = 1, limit = 12, category?: string) {
    if (!isSupabaseConfigured()) {
      // Retorna dados mockados se Supabase não estiver configurado
      return getMockProducts(page, limit, category);
    }

    let query = supabase
      .from('products')
      .select('*', { count: 'exact' })
      .order('created_at', { ascending: false });

    // Remove category filter for now since it's not in the database
    // if (category && category !== 'all') {
    //   query = query.eq('category', category);
    // }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, error, count } = await query.range(from, to);

    if (error) throw error;

    const transformedProducts = data?.map(item => ({
      ...item,
      id: item.id.toString()
    })) || [];

    return {
      products: transformedProducts as Product[],
      total: count || 0,
      totalPages: Math.ceil((count || 0) / limit)
    };
  },

  // Get single product
  async getProduct(id: string) {
    if (!isSupabaseConfigured()) {
      const mockProducts = getMockProductsList();
      const product = mockProducts.find(p => p.id === id);
      if (!product) throw new Error('Produto não encontrado');
      return product;
    }

    const { data, error } = await supabase
      .from('products')
      .select('*')
      .eq('id', parseInt(id))
      .single();

    if (error) throw error;
    return { ...data, id: data.id.toString() } as Product;
  },

  // Create product
  async createProduct(product: Omit<Product, 'id' | 'created_at'>) {
    if (!isSupabaseConfigured()) {
      // Simula criação com localStorage
      const products = getMockProductsList();
      const newProduct: Product = {
        ...product,
        id: Date.now().toString(),
        created_at: new Date().toISOString(),
      };
      products.push(newProduct);
      localStorage.setItem('mockProducts', JSON.stringify(products));
      return newProduct;
    }

    const { data, error } = await supabase
      .from('products')
      .insert([{
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        description: product.description,
        affiliate_link: product.affiliate_link
      }])
      .select()
      .single();

    if (error) throw error;
    return { ...data, id: data.id.toString() } as Product;
  },

  // Update product
  async updateProduct(id: string, product: Partial<Omit<Product, 'id' | 'created_at'>>) {
    if (!isSupabaseConfigured()) {
      // Simula atualização com localStorage
      const products = getMockProductsList();
      const index = products.findIndex(p => p.id === id);
      if (index === -1) throw new Error('Produto não encontrado');
      
      products[index] = {
        ...products[index],
        ...product,
      };
      localStorage.setItem('mockProducts', JSON.stringify(products));
      return products[index];
    }

    const updateData: any = {};
    if (product.name) updateData.name = product.name;
    if (product.price) updateData.price = product.price;
    if (product.image_url) updateData.image_url = product.image_url;
    if (product.description) updateData.description = product.description;
    if (product.affiliate_link !== undefined) updateData.affiliate_link = product.affiliate_link;

    const { data, error } = await supabase
      .from('products')
      .update(updateData)
      .eq('id', parseInt(id))
      .select()
      .single();

    if (error) throw error;
    return { ...data, id: data.id.toString() } as Product;
  },

  // Delete product
  async deleteProduct(id: string) {
    if (!isSupabaseConfigured()) {
      // Simula exclusão com localStorage
      const products = getMockProductsList();
      const filteredProducts = products.filter(p => p.id !== id);
      localStorage.setItem('mockProducts', JSON.stringify(filteredProducts));
      return;
    }

    const { error } = await supabase
      .from('products')
      .delete()
      .eq('id', parseInt(id));

    if (error) throw error;
  }
};

// Auth functions
export const authAPI = {
  // Sign in with email and password
  async signIn(email: string, password: string) {
    if (!isSupabaseConfigured()) {
      // Login mockado para demonstração
      if (email === "admin@moradasoninho.com" && password === "admin123") {
        return { user: { id: "mock-user-id", email } };
      }
      throw new Error('Credenciais inválidas');
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password
    });

    if (error) throw error;
    return data;
  },

  // Sign out
  async signOut() {
    if (!isSupabaseConfigured()) {
      return; // Mock signout
    }

    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  },

  // Get current session
  async getSession() {
    if (!isSupabaseConfigured()) {
      return null; // Mock session
    }

    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  },

  // Listen to auth changes
  onAuthStateChange(callback: (event: string, session: any) => void) {
    if (!isSupabaseConfigured()) {
      return { data: { subscription: null } }; // Mock subscription
    }

    return supabase.auth.onAuthStateChange(callback);
  }
};

// Dados mockados para quando Supabase não estiver configurado
const getMockProductsList = (): Product[] => {
  // Tenta carregar do localStorage primeiro
  const stored = localStorage.getItem('mockProducts');
  if (stored) {
    try {
      return JSON.parse(stored);
    } catch (e) {
      console.error('Erro ao carregar produtos do localStorage:', e);
    }
  }
  
  // Dados padrão se não houver no localStorage
  const defaultProducts: Product[] = [
    {
      id: "1",
      name: "Carrinho de Bebê Premium",
      price: 299.99,
      category: "Transporte",
      image_url: "/src/assets/baby-stroller.jpg",
      description: "Carrinho confortável e seguro para seu bebê",
      affiliate_link: "https://example.com/carrinho",
      created_at: new Date().toISOString(),
    },
    {
      id: "2",
      name: "Berço Convertível",
      price: 599.99,
      category: "Móveis",
      image_url: "/src/assets/baby-crib.jpg",
      description: "Berço que cresce com seu bebê",
      affiliate_link: "https://example.com/berco",
      created_at: new Date().toISOString(),
    },
    {
      id: "3",
      name: "Kit Brinquedos Educativos",
      price: 189.90,
      category: "Brinquedos",
      image_url: "/src/assets/baby-toys.jpg",
      description: "Brinquedos seguros e educativos para bebês",
      affiliate_link: "https://example.com/brinquedos",
      created_at: new Date().toISOString(),
    },
    {
      id: "4",
      name: "Roupinhas de Algodão",
      price: 129.90,
      category: "Roupas",
      image_url: "/src/assets/baby-clothes.jpg",
      description: "Roupas macias e confortáveis para bebês",
      affiliate_link: "https://example.com/roupas",
      created_at: new Date().toISOString(),
    }
  ];
  
  // Salva os dados padrão no localStorage
  localStorage.setItem('mockProducts', JSON.stringify(defaultProducts));
  return defaultProducts;
};

const getMockProducts = (page = 1, limit = 12, category?: string) => {
  let products = getMockProductsList();
  
  if (category && category !== 'all') {
    products = products.filter(p => p.category === category);
  }
  
  const startIndex = (page - 1) * limit;
  const endIndex = startIndex + limit;
  const paginatedProducts = products.slice(startIndex, endIndex);
  
  return {
    products: paginatedProducts,
    total: products.length,
    totalPages: Math.ceil(products.length / limit)
  };
};