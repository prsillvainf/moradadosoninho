import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ProductData {
  title?: string;
  price?: number;
  originalPrice?: number;
  rating?: number;
  reviewCount?: number;
  imageUrl?: string;
  description?: string;
  availability?: boolean;
  seller?: string;
  shippingInfo?: string;
}

// Função para extrair dados básicos de diferentes e-commerces
async function scrapeProductData(url: string): Promise<ProductData> {
  try {
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
      }
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const html = await response.text();
    const domain = new URL(url).hostname.toLowerCase();
    
    let productData: ProductData = {};

    // Mercado Livre
    if (domain.includes('mercadolivre.com')) {
      productData = extractMercadoLivreData(html);
    }
    // Shopee
    else if (domain.includes('shopee.com')) {
      productData = extractShopeeData(html);
    }
    // Amazon
    else if (domain.includes('amazon.com')) {
      productData = extractAmazonData(html);
    }
    // Magazine Luiza
    else if (domain.includes('magazineluiza.com')) {
      productData = extractMagazineLuizaData(html);
    }
    // Casas Bahia
    else if (domain.includes('casasbahia.com')) {
      productData = extractCasasBahiaData(html);
    }
    // Fallback genérico
    else {
      productData = extractGenericData(html);
    }

    return productData;

  } catch (error) {
    console.error('Erro ao fazer scraping:', error);
    throw error;
  }
}

function extractMercadoLivreData(html: string): ProductData {
  const data: ProductData = {};
  
  // Título
  const titleMatch = html.match(/<h1[^>]*class="[^"]*ui-pdp-title[^"]*"[^>]*>([^<]+)<\/h1>/i);
  if (titleMatch) data.title = titleMatch[1].trim();
  
  // Preço
  const priceMatch = html.match(/<span[^>]*class="[^"]*andes-money-amount__fraction[^"]*"[^>]*>([^<]+)<\/span>/i);
  if (priceMatch) {
    data.price = parseFloat(priceMatch[1].replace(/[^\d,]/g, '').replace(',', '.'));
  }
  
  // Avaliação
  const ratingMatch = html.match(/<span[^>]*class="[^"]*ui-pdp-review__rating[^"]*"[^>]*>([^<]+)<\/span>/i);
  if (ratingMatch) {
    data.rating = parseFloat(ratingMatch[1].replace(',', '.'));
  }
  
  // Número de avaliações
  const reviewMatch = html.match(/<span[^>]*class="[^"]*ui-pdp-review__amount[^"]*"[^>]*>\(([^)]+)\)<\/span>/i);
  if (reviewMatch) {
    data.reviewCount = parseInt(reviewMatch[1].replace(/[^\d]/g, ''));
  }
  
  return data;
}

function extractShopeeData(html: string): ProductData {
  const data: ProductData = {};
  
  // Shopee usa muito JavaScript, então tentamos extrair dados de scripts JSON
  const scriptMatch = html.match(/<script[^>]*>window\.__INITIAL_STATE__\s*=\s*({.+?})<\/script>/i);
  if (scriptMatch) {
    try {
      const initialState = JSON.parse(scriptMatch[1]);
      const item = initialState?.item?.item;
      if (item) {
        data.title = item.name;
        data.price = item.price / 100000; // Shopee usa preços em centavos
        data.rating = item.item_rating?.rating_star;
        data.reviewCount = item.item_rating?.rating_count?.[0];
      }
    } catch (e) {
      console.error('Erro ao parsear dados do Shopee:', e);
    }
  }
  
  return data;
}

function extractAmazonData(html: string): ProductData {
  const data: ProductData = {};
  
  // Título
  const titleMatch = html.match(/<span[^>]*id="productTitle"[^>]*>([^<]+)<\/span>/i);
  if (titleMatch) data.title = titleMatch[1].trim();
  
  // Preço
  const priceMatch = html.match(/<span[^>]*class="[^"]*a-price-whole[^"]*"[^>]*>([^<]+)<\/span>/i);
  if (priceMatch) {
    data.price = parseFloat(priceMatch[1].replace(/[^\d,]/g, '').replace(',', '.'));
  }
  
  // Avaliação
  const ratingMatch = html.match(/<span[^>]*class="[^"]*a-icon-alt[^"]*"[^>]*>([^<]+)<\/span>/i);
  if (ratingMatch) {
    const ratingText = ratingMatch[1];
    const ratingNum = ratingText.match(/(\d+[,.]?\d*)/);
    if (ratingNum) data.rating = parseFloat(ratingNum[1].replace(',', '.'));
  }
  
  return data;
}

function extractMagazineLuizaData(html: string): ProductData {
  const data: ProductData = {};
  
  // Título
  const titleMatch = html.match(/<h1[^>]*data-testid="heading-product-title"[^>]*>([^<]+)<\/h1>/i);
  if (titleMatch) data.title = titleMatch[1].trim();
  
  // Preço
  const priceMatch = html.match(/<p[^>]*data-testid="price-value"[^>]*>([^<]+)<\/p>/i);
  if (priceMatch) {
    const priceText = priceMatch[1].replace(/[^\d,]/g, '').replace(',', '.');
    data.price = parseFloat(priceText);
  }
  
  return data;
}

function extractCasasBahiaData(html: string): ProductData {
  const data: ProductData = {};
  
  // Similar ao Magazine Luiza (mesmo grupo)
  const titleMatch = html.match(/<h1[^>]*class="[^"]*product-title[^"]*"[^>]*>([^<]+)<\/h1>/i);
  if (titleMatch) data.title = titleMatch[1].trim();
  
  return data;
}

function extractGenericData(html: string): ProductData {
  const data: ProductData = {};
  
  // Tentativas genéricas usando meta tags e estruturas comuns
  
  // Título - tenta várias abordagens
  let titleMatch = html.match(/<meta[^>]*property="og:title"[^>]*content="([^"]+)"/i);
  if (!titleMatch) titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  if (!titleMatch) titleMatch = html.match(/<h1[^>]*>([^<]+)<\/h1>/i);
  if (titleMatch) data.title = titleMatch[1].trim();
  
  // Preço - busca por padrões comuns
  const pricePatterns = [
    /R\$\s*(\d+[,.]?\d*)/gi,
    /price[^>]*>.*?(\d+[,.]?\d*)/gi,
    /valor[^>]*>.*?(\d+[,.]?\d*)/gi
  ];
  
  for (const pattern of pricePatterns) {
    const match = html.match(pattern);
    if (match) {
      const priceText = match[1].replace(',', '.');
      data.price = parseFloat(priceText);
      break;
    }
  }
  
  // Imagem
  const imageMatch = html.match(/<meta[^>]*property="og:image"[^>]*content="([^"]+)"/i);
  if (imageMatch) data.imageUrl = imageMatch[1];
  
  return data;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { url, offerId } = await req.json()

    if (!url) {
      throw new Error('URL é obrigatória')
    }

    console.log(`Fazendo scraping da URL: ${url}`)
    
    const productData = await scrapeProductData(url)
    
    // Se um offerId foi fornecido, atualiza a oferta no banco
    if (offerId) {
      const supabaseClient = createClient(
        Deno.env.get('SUPABASE_URL') ?? '',
        Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
      )

      const updateData: any = {
        last_updated: new Date().toISOString()
      }

      if (productData.price) updateData.price = productData.price
      if (productData.originalPrice) updateData.original_price = productData.originalPrice
      if (productData.rating) updateData.rating = productData.rating
      if (productData.reviewCount) updateData.review_count = productData.reviewCount
      if (productData.availability !== undefined) updateData.stock_available = productData.availability
      if (productData.seller) updateData.seller_name = productData.seller

      const { error } = await supabaseClient
        .from('product_offers')
        .update(updateData)
        .eq('id', offerId)

      if (error) {
        console.error('Erro ao atualizar oferta:', error)
        throw error
      }
    }

    return new Response(
      JSON.stringify({ 
        success: true, 
        data: productData,
        message: 'Dados coletados com sucesso'
      }),
      { 
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )

  } catch (error) {
    console.error('Erro na função scrape-product-data:', error)
    
    return new Response(
      JSON.stringify({ 
        success: false, 
        error: error.message,
        message: 'Erro ao coletar dados do produto'
      }),
      { 
        status: 400,
        headers: { 
          ...corsHeaders, 
          'Content-Type': 'application/json' 
        } 
      }
    )
  }
})

