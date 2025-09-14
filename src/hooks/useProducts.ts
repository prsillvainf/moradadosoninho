import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

export interface ProductOffer {
  id: number;
  store_id: number;
  store_product_url: string;
  price: number;
  original_price?: number;
  rating?: number;
  review_count?: number;
  shipping_cost?: number;
  shipping_time?: string;
  installments?: number;
  installment_value?: number;
  coupon_code?: string;
  coupon_discount?: number;
  stores: {
    name: string;
    domain: string;
  };
}

export interface Product {
  id: number;
  name: string;
  description?: string;
  brand?: string;
  model?: string;
  category_id?: number;
  image_url: string;
  created_at?: string;
  categories?: {
    name: string;
  };
  product_offers?: ProductOffer[];
  // Campos calculados
  price: number;
  has_analysis: boolean;
  average_rating: number;
  total_reviews: number;
  lowest_price: number;
  highest_price: number;
  store_count: number;
}

interface UseProductsOptions {
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  limit?: number;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'rating' | 'reviews';
  onlyWithOffers?: boolean;
  onlyWithMultipleOffers?: boolean;
}

interface UseProductsReturn {
  products: Product[];
  loading: boolean;
  error: string | null;
  totalCount: number;
  refresh: () => void;
}

export const useProducts = (options: UseProductsOptions = {}): UseProductsReturn => {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const {
    category,
    search,
    minPrice,
    maxPrice,
    limit,
    sortBy = 'newest',
    onlyWithOffers = false,
    onlyWithMultipleOffers = false
  } = options;

  const loadProducts = async () => {
    setLoading(true);
    setError(null);

    try {
      // Query base para produtos
      let query = supabase
        .from('products')
        .select(`
          id,
          name,
          description,
          brand,
          model,
          category_id,
          image_url,
          created_at,
          categories!inner(name),
          product_offers(
            id,
            store_id,
            store_product_url,
            price,
            original_price,
            rating,
            review_count,
            shipping_cost,
            shipping_time,
            installments,
            installment_value,
            coupon_code,
            coupon_discount,
            stores(name, domain)
          )
        `);

      // Aplicar filtros
      if (category && category !== 'all') {
        query = query.eq('categories.name', category);
      }

      // Executar query
      const { data, error: queryError } = await query.order('created_at', { ascending: false });

      if (queryError) throw queryError;

      if (!data) {
        setProducts([]);
        setTotalCount(0);
        return;
      }

      // Processar produtos
      let processedProducts: Product[] = data.map(product => {
        const offers = product.product_offers || [];
        
        // Calcular métricas
        const validOffers = offers.filter(offer => offer.price && offer.price > 0);
        const prices = validOffers.map(offer => offer.price);
        const ratings = offers.filter(offer => offer.rating && offer.rating > 0);
        
        const lowestPrice = prices.length > 0 ? Math.min(...prices) : 0;
        const highestPrice = prices.length > 0 ? Math.max(...prices) : 0;
        const averageRating = ratings.length > 0 
          ? ratings.reduce((sum, offer) => sum + (offer.rating || 0), 0) / ratings.length 
          : 0;
        const totalReviews = offers.reduce((sum, offer) => sum + (offer.review_count || 0), 0);

        return {
          id: product.id,
          name: product.name,
          description: product.description,
          brand: product.brand,
          model: product.model,
          category_id: product.category_id,
          image_url: product.image_url || 'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?w=400&h=400&fit=crop',
          created_at: product.created_at,
          categories: product.categories,
          product_offers: offers,
          // Campos calculados
          price: lowestPrice,
          has_analysis: offers.length > 1,
          average_rating: averageRating,
          total_reviews: totalReviews,
          lowest_price: lowestPrice,
          highest_price: highestPrice,
          store_count: offers.length
        };
      });

      // Aplicar filtros adicionais
      if (onlyWithOffers) {
        processedProducts = processedProducts.filter(p => p.product_offers && p.product_offers.length > 0);
      }

      if (onlyWithMultipleOffers) {
        processedProducts = processedProducts.filter(p => p.product_offers && p.product_offers.length > 1);
      }

      if (search) {
        const searchLower = search.toLowerCase();
        processedProducts = processedProducts.filter(p => 
          p.name.toLowerCase().includes(searchLower) ||
          p.description?.toLowerCase().includes(searchLower) ||
          p.brand?.toLowerCase().includes(searchLower)
        );
      }

      if (minPrice !== undefined) {
        processedProducts = processedProducts.filter(p => p.price >= minPrice);
      }

      if (maxPrice !== undefined) {
        processedProducts = processedProducts.filter(p => p.price <= maxPrice);
      }

      // Aplicar ordenação
      switch (sortBy) {
        case 'price_asc':
          processedProducts.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          processedProducts.sort((a, b) => b.price - a.price);
          break;
        case 'rating':
          processedProducts.sort((a, b) => b.average_rating - a.average_rating);
          break;
        case 'reviews':
          processedProducts.sort((a, b) => b.total_reviews - a.total_reviews);
          break;
        case 'newest':
        default:
          // Já ordenado por created_at desc
          break;
      }

      // Aplicar limite
      if (limit) {
        processedProducts = processedProducts.slice(0, limit);
      }

      setProducts(processedProducts);
      setTotalCount(processedProducts.length);

    } catch (err: any) {
      console.error('Erro ao carregar produtos:', err);
      setError(err.message || 'Erro ao carregar produtos');
      setProducts([]);
      setTotalCount(0);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, [category, search, minPrice, maxPrice, limit, sortBy, onlyWithOffers, onlyWithMultipleOffers]);

  return {
    products,
    loading,
    error,
    totalCount,
    refresh: loadProducts
  };
};

// Hook específico para produtos em destaque (mais bem avaliados)
export const useFeaturedProducts = (limit: number = 6) => {
  return useProducts({
    limit,
    sortBy: 'rating',
    onlyWithOffers: true
  });
};

// Hook específico para produtos com análise IA
export const useAIProducts = (limit?: number) => {
  return useProducts({
    limit,
    onlyWithMultipleOffers: true,
    sortBy: 'rating'
  });
};

// Hook específico para produtos por categoria
export const useProductsByCategory = (category: string, limit?: number) => {
  return useProducts({
    category,
    limit,
    sortBy: 'rating'
  });
};

