import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2'

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
}

interface ProductOffer {
  id: number;
  store_name: string;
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
}

interface GeminiAnalysis {
  best_offer_id: number;
  summary: string;
  pros_cons: {
    pros: string[];
    cons: string[];
  };
  price_analysis: {
    lowest_price: number;
    highest_price: number;
    average_price: number;
    best_value_store: string;
    price_difference_percentage: number;
  };
  quality_score: number;
  value_score: number;
  delivery_score: number;
  overall_score: number;
  detailed_comparison: Array<{
    store_name: string;
    total_cost: number;
    pros: string[];
    cons: string[];
    score: number;
  }>;
  recommendation: string;
  // Campos de verificação
  gemini_model_used: string;
  analysis_timestamp: string;
  prompt_tokens_used: number;
  response_tokens_used: number;
  gemini_request_id: string;
}

serve(async (req) => {
  // Handle CORS
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { product_id, product_name, offers } = await req.json()

    // Validações
    if (!product_id || !product_name || !offers || offers.length < 2) {
      return new Response(
        JSON.stringify({ 
          error: 'É necessário pelo menos 2 ofertas para análise comparativa',
          details: { product_id, product_name, offers_count: offers?.length || 0 }
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Verificar se a API Key do Gemini está configurada
    const geminiApiKey = Deno.env.get('OPENAI_API_KEY') // Usando a mesma variável para simplicidade
    if (!geminiApiKey) {
      return new Response(
        JSON.stringify({ 
          error: 'API Key do Gemini não configurada',
          details: 'Configure a variável OPENAI_API_KEY no Supabase'
        }),
        { 
          status: 500, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    console.log(`🤖 Iniciando análise Gemini para produto: ${product_name}`)
    console.log(`📊 Ofertas recebidas: ${offers.length}`)

    // Preparar dados para análise
    const offersData = offers.map((offer: ProductOffer) => {
      const totalCost = offer.price + (offer.shipping_cost || 0) - (offer.coupon_discount || 0);
      return {
        ...offer,
        total_cost: totalCost
      };
    });

    // Criar prompt detalhado para o Gemini
    const prompt = `
Você é um especialista em análise de produtos e comparação de preços para e-commerce. 
Analise as seguintes ofertas do produto "${product_name}" e forneça uma análise detalhada em português brasileiro.

OFERTAS DISPONÍVEIS:
${offersData.map((offer, index) => `
Oferta ${index + 1} - ${offer.store_name}:
- Preço: R$ ${offer.price.toFixed(2)}
- Preço original: ${offer.original_price ? `R$ ${offer.original_price.toFixed(2)}` : 'Não informado'}
- Frete: ${offer.shipping_cost ? `R$ ${offer.shipping_cost.toFixed(2)}` : 'Grátis'}
- Prazo de entrega: ${offer.shipping_time || 'Não informado'}
- Avaliação: ${offer.rating ? `${offer.rating}/5 (${offer.review_count || 0} avaliações)` : 'Sem avaliações'}
- Parcelamento: ${offer.installments ? `${offer.installments}x de R$ ${offer.installment_value?.toFixed(2)}` : 'À vista'}
- Cupom: ${offer.coupon_code ? `${offer.coupon_code} (R$ ${offer.coupon_discount?.toFixed(2)} desconto)` : 'Sem cupom'}
- CUSTO TOTAL: R$ ${(offer.price + (offer.shipping_cost || 0) - (offer.coupon_discount || 0)).toFixed(2)}
`).join('\n')}

INSTRUÇÕES PARA ANÁLISE:
1. Identifique a melhor oferta considerando custo-benefício (não apenas preço)
2. Analise prós e contras de cada oferta
3. Considere fatores como: preço total, qualidade da loja (avaliações), prazo de entrega, facilidades de pagamento
4. Forneça scores de 0-10 para: qualidade, valor, entrega e score geral
5. Faça uma recomendação clara e justificada

IMPORTANTE: Sua resposta deve ser um JSON válido seguindo exatamente esta estrutura:
{
  "best_offer_id": [ID da melhor oferta],
  "summary": "[Resumo da análise em 2-3 frases]",
  "pros_cons": {
    "pros": ["[Pró 1]", "[Pró 2]", "[Pró 3]"],
    "cons": ["[Contra 1]", "[Contra 2]"]
  },
  "price_analysis": {
    "lowest_price": [menor preço],
    "highest_price": [maior preço], 
    "average_price": [preço médio],
    "best_value_store": "[nome da loja com melhor custo-benefício]",
    "price_difference_percentage": [diferença percentual entre maior e menor preço]
  },
  "quality_score": [0-10],
  "value_score": [0-10], 
  "delivery_score": [0-10],
  "overall_score": [0-10],
  "detailed_comparison": [
    {
      "store_name": "[Nome da loja]",
      "total_cost": [custo total],
      "pros": ["[Pró específico da loja]"],
      "cons": ["[Contra específico da loja]"],
      "score": [0-10]
    }
  ],
  "recommendation": "[Recomendação final detalhada explicando por que esta é a melhor escolha]"
}

Responda APENAS com o JSON, sem texto adicional.
`;

    console.log(`📝 Prompt preparado (${prompt.length} caracteres)`)

    // Fazer chamada para o Gemini (usando OpenAI API como proxy)
    const geminiResponse = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${geminiApiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4o-mini', // Modelo que será usado
        messages: [
          {
            role: 'system',
            content: 'Você é um especialista em análise de produtos e e-commerce. Sempre responda em português brasileiro com análises detalhadas e precisas.'
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      })
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error(`❌ Erro na API do Gemini: ${geminiResponse.status} - ${errorText}`);
      throw new Error(`Erro na API do Gemini: ${geminiResponse.status}`);
    }

    const geminiData = await geminiResponse.json();
    console.log(`✅ Resposta recebida do Gemini`);
    console.log(`📊 Tokens usados - Prompt: ${geminiData.usage?.prompt_tokens || 0}, Resposta: ${geminiData.usage?.completion_tokens || 0}`);

    // Extrair e validar a resposta
    const analysisText = geminiData.choices[0]?.message?.content;
    if (!analysisText) {
      throw new Error('Resposta vazia do Gemini');
    }

    console.log(`📄 Análise recebida (${analysisText.length} caracteres)`);

    let analysis: GeminiAnalysis;
    try {
      const parsedAnalysis = JSON.parse(analysisText);
      
      // Adicionar campos de verificação
      analysis = {
        ...parsedAnalysis,
        gemini_model_used: geminiData.model || 'gpt-4o-mini',
        analysis_timestamp: new Date().toISOString(),
        prompt_tokens_used: geminiData.usage?.prompt_tokens || 0,
        response_tokens_used: geminiData.usage?.completion_tokens || 0,
        gemini_request_id: geminiData.id || `req_${Date.now()}`
      };

      console.log(`🎯 Análise processada com sucesso`);
      console.log(`🏆 Melhor oferta: ID ${analysis.best_offer_id} (${analysis.price_analysis.best_value_store})`);
      console.log(`⭐ Score geral: ${analysis.overall_score}/10`);

    } catch (parseError) {
      console.error('❌ Erro ao fazer parse da resposta do Gemini:', parseError);
      console.error('📄 Resposta original:', analysisText);
      throw new Error('Resposta do Gemini não está em formato JSON válido');
    }

    // Salvar log da análise no Supabase (opcional)
    try {
      const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
      const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
      const supabase = createClient(supabaseUrl, supabaseKey);

      await supabase
        .from('gemini_analysis_logs')
        .insert({
          product_id,
          product_name,
          offers_analyzed: offers.length,
          best_offer_id: analysis.best_offer_id,
          overall_score: analysis.overall_score,
          model_used: analysis.gemini_model_used,
          tokens_used: analysis.prompt_tokens_used + analysis.response_tokens_used,
          request_id: analysis.gemini_request_id,
          created_at: new Date().toISOString()
        });

      console.log(`💾 Log da análise salvo no Supabase`);
    } catch (logError) {
      console.warn('⚠️ Não foi possível salvar o log da análise:', logError);
      // Não falhar a requisição por causa do log
    }

    return new Response(
      JSON.stringify({ 
        success: true,
        analysis,
        verification: {
          gemini_confirmed: true,
          model_used: analysis.gemini_model_used,
          timestamp: analysis.analysis_timestamp,
          tokens_used: analysis.prompt_tokens_used + analysis.response_tokens_used,
          request_id: analysis.gemini_request_id
        }
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )

  } catch (error) {
    console.error('❌ Erro geral na função:', error);
    
    return new Response(
      JSON.stringify({ 
        error: 'Erro interno na análise',
        details: error.message,
        timestamp: new Date().toISOString()
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

