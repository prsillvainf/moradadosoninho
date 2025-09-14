import React, { createContext, useContext, useState, ReactNode } from 'react';
import { Product } from '@/lib/supabase';

interface CompareProduct extends Product {
  // Usando a interface Product do supabase diretamente
}

interface ProductCompareContextType {
  compareProducts: CompareProduct[];
  addToCompare: (product: CompareProduct) => { success: boolean; message: string };
  removeFromCompare: (productId: string) => void;
  clearCompare: () => void;
  isInCompare: (productId: string) => boolean;
  compareCount: number;
}

const ProductCompareContext = createContext<ProductCompareContextType | undefined>(undefined);

export const ProductCompareProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [compareProducts, setCompareProducts] = useState<CompareProduct[]>([]);

  const addToCompare = (product: CompareProduct) => {
    if (compareProducts.length >= 3) {
      return { success: false, message: "Você pode comparar no máximo 3 produtos por vez" };
    }
    
    if (compareProducts.find(p => p.id === product.id)) {
      return { success: false, message: "Produto já está na comparação" };
    }
    
    setCompareProducts([...compareProducts, product]);
    return { success: true, message: "Produto adicionado à comparação" };
  };

  const removeFromCompare = (productId: string) => {
    setCompareProducts(compareProducts.filter(p => p.id !== productId));
  };

  const clearCompare = () => {
    setCompareProducts([]);
  };

  const isInCompare = (productId: string) => {
    return compareProducts.some(p => p.id === productId);
  };

  return (
    <ProductCompareContext.Provider value={{
      compareProducts,
      addToCompare,
      removeFromCompare,
      clearCompare,
      isInCompare,
      compareCount: compareProducts.length
    }}>
      {children}
    </ProductCompareContext.Provider>
  );
};

export const useProductCompare = () => {
  const context = useContext(ProductCompareContext);
  if (context === undefined) {
    throw new Error('useProductCompare must be used within a ProductCompareProvider');
  }
  return context;
};

