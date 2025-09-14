import { useState } from "react";

export interface CompareProduct {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  description: string;
  affiliate_link: string;
}

export const useProductCompare = () => {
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

  return {
    compareProducts,
    addToCompare,
    removeFromCompare,
    clearCompare,
    isInCompare,
    compareCount: compareProducts.length
  };
};