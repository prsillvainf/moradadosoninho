import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.57.4";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { productIds } = await req.json();
    const geminiApiKey = Deno.env.get('GEMINI_API_KEY');
    
    if (!geminiApiKey) {
      throw new Error('GEMINI_API_KEY não configurada');
    }

    if (!productIds || productIds.length !== 3) {
      throw new Error('Exatamente 3 produtos devem ser selecionados para comparação');
    }

    // Inicializar cliente Supabase
    const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
    const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
    const supabase = createClient(supabaseUrl, supabaseServiceKey);

    // Buscar dados dos produtos
    const { data: products, error: productsError } = await supabase
      .from('products')
      .select('*')
      .in('id', productIds);

    if (productsError || !products || products.length !== 3) {
      throw new Error('Erro ao buscar produtos para comparação');
    }

    console.log('Comparando produtos:', products.map(p => p.name));

    // Preparar prompt detalhado para o Gemini
    const productsInfo = products.map((product, index) => `
    Produto ${index + 1}:
    Nome: ${product.name}
    Descrição: ${product.description || 'Sem descrição disponível'}
    Preço: R$ ${product.price || 'Não informado'}
    `).join('\n');

    const prompt = `
    Compare estes 3 produtos para bebês de forma detalhada e imparcial:

    ${productsInfo}

    Faça uma análise completa considerando:

    1. **Comparação de Preços**: Analise o custo-benefício de cada produto
    2. **Qualidade e Segurança**: Compare a qualidade e aspectos de segurança
    3. **Adequação por Idade**: Para que faixa etária cada produto é mais adequado
    4. **Funcionalidades**: Compare as características e funcionalidades únicas
    5. **Durabilidade**: Qual produto oferece melhor durabilidade
    6. **Facilidade de Uso**: Qual é mais prático para os pais
    7. **Recomendação Final**: Qual produto você recomendaria para diferentes situações/orçamentos

    Apresente a comparação em formato estruturado com:
    - Resumo executivo
    - Tabela comparativa dos principais pontos
    - Prós e contras de cada produto
    - Recomendação final com justificativa

    Seja imparcial e base suas recomendações em critérios objetivos. Responda em português brasileiro.
    `;

    // Chamar API do Gemini
    const geminiResponse = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${geminiApiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: prompt
              }
            ]
          }
        ],
        generationConfig: {
          temperature: 0.8,
          topK: 1,
          topP: 1,
          maxOutputTokens: 4096,
        },
        safetySettings: [
          {
            category: "HARM_CATEGORY_HARASSMENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_HATE_SPEECH",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          },
          {
            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
            threshold: "BLOCK_MEDIUM_AND_ABOVE"
          }
        ]
      }),
    });

    if (!geminiResponse.ok) {
      const errorText = await geminiResponse.text();
      console.error('Erro na API do Gemini:', errorText);
      throw new Error(`Erro na API do Gemini: ${geminiResponse.status}`);
    }

    const geminiData = await geminiResponse.json();
    
    if (!geminiData.candidates || !geminiData.candidates[0] || !geminiData.candidates[0].content) {
      throw new Error('Resposta inválida da API do Gemini');
    }

    const comparison = geminiData.candidates[0].content.parts[0].text;
    
    console.log('Comparação gerada com sucesso');

    return new Response(JSON.stringify({ 
      comparison,
      products: products.map(p => ({ id: p.id, name: p.name, price: p.price }))
    }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });

  } catch (error) {
    console.error('Erro na função compare-products:', error);
    return new Response(JSON.stringify({ 
      error: error.message 
    }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});