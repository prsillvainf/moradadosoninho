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

interface AnalysisRequest {
  product_id?: number;
  product_name: string;
  offers: ProductOffer[];
  test_mode?: boolean;
}

// Função para análise inteligente sem IA (fallback)
function generateSmartAnalysis(productName: string, offers: ProductOffer[]) {
  console.log(`🧠 Gerando análise inteligente (sem IA) para: ${productName}`)
  
  // Calcular custos totais
  const offersWithTotal = offers.map((offer, index) => ({
    ...offer,
    index: index + 1,
    totalCost: offer.price + (offer.shipping_cost || 0) - (offer.coupon_discount || 0),
    hasDiscount: (offer.original_price || 0) > offer.price,
    discountPercent: offer.original_price ? ((offer.original_price - offer.price) / offer.original_price) * 100 : 0
  }))

  // Encontrar melhor oferta baseado em algoritmo
  const bestOffer = offersWithTotal.reduce((best, current) => {
    const bestScore = calculateOfferScore(best)
    const currentScore = calculateOfferScore(current)
    return currentScore > bestScore ? current : best
  })

  // Análise de preços
  const prices = offersWithTotal.map(o => o.totalCost)
  const lowestPrice = Math.min(...prices)
  const highestPrice = Math.max(...prices)
  const averagePrice = prices.reduce((a, b) => a + b, 0) / prices.length
  const priceDifference = ((highestPrice - lowestPrice) / lowestPrice) * 100

  // Gerar prós e contras inteligentes
  const pros = []
  const cons = []

  if (offersWithTotal.some(o => o.hasDiscount)) {
    pros.push("Algumas ofertas têm descontos significativos")
  }
  if (offersWithTotal.some(o => (o.shipping_cost || 0) === 0)) {
    pros.push("Frete grátis disponível em algumas lojas")
  }
  if (offersWithTotal.some(o => (o.rating || 0) >= 4.5)) {
    pros.push("Lojas com excelente avaliação dos clientes")
  }
  if (offersWithTotal.some(o => (o.installments || 1) > 6)) {
    pros.push("Opções de parcelamento facilitado")
  }

  if (priceDifference > 20) {
    cons.push("Grande variação de preços entre as lojas")
  }
  if (offersWithTotal.some(o => (o.shipping_cost || 0) > 20)) {
    cons.push("Algumas lojas cobram frete alto")
  }
  if (offersWithTotal.some(o => (o.rating || 5) < 4.0)) {
    cons.push("Algumas lojas têm avaliações mais baixas")
  }

  // Comparação detalhada
  const detailedComparison = offersWithTotal.map(offer => {
    const score = calculateOfferScore(offer)
    const offerPros = []
    const offerCons = []

    if (offer.totalCost === lowestPrice) offerPros.push("Menor preço total")
    if ((offer.shipping_cost || 0) === 0) offerPros.push("Frete grátis")
    if (offer.hasDiscount) offerPros.push(`Desconto de ${offer.discountPercent.toFixed(0)}%`)
    if ((offer.rating || 0) >= 4.5) offerPros.push("Excelente avaliação")
    if ((offer.installments || 1) > 6) offerPros.push("Bom parcelamento")

    if (offer.totalCost === highestPrice) offerCons.push("Preço mais alto")
    if ((offer.shipping_cost || 0) > 15) offerCons.push("Frete caro")
    if ((offer.rating || 5) < 4.0) offerCons.push("Avaliação baixa")

    return {
      store_name: offer.store_name,
      total_cost: offer.totalCost,
      pros: offerPros.length > 0 ? offerPros : ["Opção disponível"],
      cons: offerCons.length > 0 ? offerCons : ["Verificar condições"],
      score: score
    }
  })

  // Scores baseados em algoritmo
  const qualityScore = calculateQualityScore(offersWithTotal)
  const valueScore = calculateValueScore(offersWithTotal)
  const deliveryScore = calculateDeliveryScore(offersWithTotal)
  const overallScore = (qualityScore + valueScore + deliveryScore) / 3

  return {
    best_offer_id: bestOffer.index,
    summary: `Análise de ${offers.length} ofertas para ${productName}. A melhor opção é ${bestOffer.store_name} com custo total de R$ ${bestOffer.totalCost.toFixed(2)}, oferecendo o melhor custo-benefício considerando preço, frete e condições.`,
    pros_cons: { pros, cons },
    price_analysis: {
      lowest_price: lowestPrice,
      highest_price: highestPrice,
      average_price: averagePrice,
      best_value_store: bestOffer.store_name,
      price_difference_percentage: priceDifference
    },
    quality_score: qualityScore,
    value_score: valueScore,
    delivery_score: deliveryScore,
    overall_score: overallScore,
    detailed_comparison: detailedComparison,
    recommendation: `Recomendo ${bestOffer.store_name} como a melhor opção, pois oferece ${bestOffer.totalCost === lowestPrice ? 'o menor preço total' : 'excelente custo-benefício'} com ${(bestOffer.rating || 0) >= 4.5 ? 'ótima' : 'boa'} avaliação dos clientes. ${(bestOffer.shipping_cost || 0) === 0 ? 'Além disso, o frete é grátis.' : ''}`
  }
}

function calculateOfferScore(offer: any): number {
  let score = 5.0 // Base score

  // Fator preço (40% do score)
  const priceScore = offer.hasDiscount ? 2.0 : 1.0
  score += priceScore

  // Fator frete (20% do score)
  const shippingScore = (offer.shipping_cost || 0) === 0 ? 1.5 : (offer.shipping_cost || 0) < 10 ? 1.0 : 0.5
  score += shippingScore

  // Fator avaliação (30% do score)
  const ratingScore = ((offer.rating || 4.0) - 3.0) * 1.5
  score += ratingScore

  // Fator parcelamento (10% do score)
  const installmentScore = (offer.installments || 1) > 6 ? 0.5 : 0.2
  score += installmentScore

  return Math.min(10, Math.max(0, score))
}

function calculateQualityScore(offers: any[]): number {
  const avgRating = offers.reduce((sum, o) => sum + (o.rating || 4.0), 0) / offers.length
  const avgReviews = offers.reduce((sum, o) => sum + (o.review_count || 50), 0) / offers.length
  
  const ratingScore = (avgRating / 5) * 6
  const reviewScore = Math.min(4, avgReviews / 100)
  
  return Math.min(10, ratingScore + reviewScore)
}

function calculateValueScore(offers: any[]): number {
  const hasDiscounts = offers.some(o => o.hasDiscount)
  const hasFreeShipping = offers.some(o => (o.shipping_cost || 0) === 0)
  const hasGoodInstallments = offers.some(o => (o.installments || 1) > 6)
  
  let score = 5.0
  if (hasDiscounts) score += 2.0
  if (hasFreeShipping) score += 1.5
  if (hasGoodInstallments) score += 1.5
  
  return Math.min(10, score)
}

function calculateDeliveryScore(offers: any[]): number {
  const avgShipping = offers.reduce((sum, o) => sum + (o.shipping_cost || 0), 0) / offers.length
  const hasFreeShipping = offers.some(o => (o.shipping_cost || 0) === 0)
  const hasFastDelivery = offers.some(o => (o.shipping_time || '').includes('1-3') || (o.shipping_time || '').includes('2-4'))
  
  let score = 5.0
  if (hasFreeShipping) score += 2.5
  if (hasFastDelivery) score += 1.5
  if (avgShipping < 10) score += 1.0
  
  return Math.min(10, score)
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    const { product_id, product_name, offers, test_mode }: AnalysisRequest = await req.json()

    console.log(`🤖 Iniciando análise para: ${product_name}`)
    console.log(`📊 Ofertas recebidas:`, offers)

    if (!product_name || !offers || offers.length < 2) {
      throw new Error('É necessário pelo menos 2 ofertas para análise comparativa')
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL')!
    const supabaseKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    const supabase = createClient(supabaseUrl, supabaseKey)

    let analysis
    let verification
    let usedGemini = false

    // Tentar usar Gemini primeiro
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY')
    
    if (geminiApiKey && !test_mode) {
      try {
        console.log(`🤖 Tentando usar Gemini...`)
        
        // Prompt otimizado e mais curto para economizar tokens
        const prompt = `Analise as ofertas do produto "${product_name}":

${offers.map((offer, i) => `${i+1}. ${offer.store_name}: R$ ${offer.price} + frete R$ ${offer.shipping_cost || 0} = R$ ${offer.price + (offer.shipping_cost || 0)} (avaliação: ${offer.rating || 'N/A'})`).join('\n')}

Responda APENAS com JSON válido:
{
  "best_offer_id": [1-${offers.length}],
  "summary": "[análise em 1 frase]",
  "pros_cons": {"pros": ["[2 pontos]"], "cons": ["[1 ponto]"]},
  "price_analysis": {"lowest_price": [menor], "highest_price": [maior], "average_price": [média], "best_value_store": "[loja]", "price_difference_percentage": [%]},
  "quality_score": [0-10], "value_score": [0-10], "delivery_score": [0-10], "overall_score": [0-10],
  "detailed_comparison": [{"store_name": "[loja]", "total_cost": [valor], "pros": ["[vantagem]"], "cons": ["[desvantagem]"], "score": [0-10]}],
  "recommendation": "[recomendação em 1 frase]"
}`

        const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              temperature: 0.3,
              topK: 20,
              topP: 0.8,
              maxOutputTokens: 1024, // Reduzido para economizar
            }
          })
        })

        if (geminiResponse.ok) {
          const geminiData = await geminiResponse.json()
          const responseText = geminiData.candidates?.[0]?.content?.parts?.[0]?.text

          if (responseText) {
            const jsonMatch = responseText.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              analysis = JSON.parse(jsonMatch[0])
              usedGemini = true
              
              const promptTokens = Math.ceil(prompt.length / 4)
              const responseTokens = Math.ceil(responseText.length / 4)
              
              verification = {
                gemini_confirmed: true,
                model_used: 'gemini-1.5-flash',
                prompt_tokens: promptTokens,
                response_tokens: responseTokens,
                total_tokens: promptTokens + responseTokens,
                request_id: crypto.randomUUID(),
                timestamp: new Date().toISOString()
              }
              
              console.log(`✅ Gemini usado com sucesso (${verification.total_tokens} tokens)`)
            }
          }
        } else {
          console.log(`⚠️ Gemini falhou, usando análise inteligente`)
        }
      } catch (geminiError) {
        console.log(`⚠️ Erro no Gemini, usando fallback:`, geminiError.message)
      }
    }

    // Se Gemini falhou ou não está disponível, usar análise inteligente
    if (!analysis) {
      analysis = generateSmartAnalysis(product_name, offers)
      verification = {
        gemini_confirmed: false,
        model_used: 'smart-analysis-v1',
        prompt_tokens: 0,
        response_tokens: 0,
        total_tokens: 0,
        request_id: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        fallback_reason: usedGemini ? 'gemini_failed' : 'gemini_unavailable'
      }
      console.log(`🧠 Análise inteligente gerada com sucesso`)
    }

    // Adicionar campos de verificação
    analysis.gemini_model_used = verification.model_used
    analysis.analysis_timestamp = verification.timestamp
    analysis.prompt_tokens_used = verification.prompt_tokens
    analysis.response_tokens_used = verification.response_tokens
    analysis.gemini_request_id = verification.request_id

    // Salvar log
    if (!test_mode && product_id) {
      try {
        await supabase.from('gemini_analysis_logs').insert({
          product_id: product_id,
          product_name: product_name,
          offers_analyzed: offers.length,
          best_offer_id: analysis.best_offer_id,
          overall_score: analysis.overall_score,
          model_used: verification.model_used,
          tokens_used: verification.total_tokens,
          request_id: verification.request_id
        })
        console.log(`💾 Log salvo no banco`)
      } catch (logError) {
        console.error('⚠️ Erro ao salvar log:', logError)
      }
    }

    return new Response(
      JSON.stringify({ analysis, verification }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      },
    )

  } catch (error) {
    console.error('❌ Erro na análise:', error)
    
    return new Response(
      JSON.stringify({
        error: error.message,
        details: 'Erro no processamento da análise'
      }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 500,
      },
    )
  }
})

