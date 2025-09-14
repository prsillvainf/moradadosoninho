-- Criar tabela de lojas/e-commerces
CREATE TABLE IF NOT EXISTS stores (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  domain VARCHAR(255) NOT NULL,
  logo_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir lojas padrão
INSERT INTO stores (name, domain) VALUES 
  ('Mercado Livre', 'mercadolivre.com.br'),
  ('Shopee', 'shopee.com.br'),
  ('Amazon', 'amazon.com.br'),
  ('Magazine Luiza', 'magazineluiza.com.br'),
  ('Casas Bahia', 'casasbahia.com.br'),
  ('Extra', 'extra.com.br'),
  ('Americanas', 'americanas.com.br'),
  ('Submarino', 'submarino.com.br')
ON CONFLICT DO NOTHING;

-- Criar tabela de ofertas de produtos (um produto pode ter várias ofertas em diferentes lojas)
CREATE TABLE IF NOT EXISTS product_offers (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  store_id INTEGER REFERENCES stores(id) ON DELETE CASCADE,
  store_product_url TEXT NOT NULL,
  price DECIMAL(10,2),
  original_price DECIMAL(10,2),
  discount_percentage INTEGER,
  rating DECIMAL(3,2),
  review_count INTEGER,
  shipping_cost DECIMAL(10,2),
  shipping_time VARCHAR(100),
  payment_methods TEXT[], -- Array de métodos de pagamento
  installments INTEGER,
  installment_value DECIMAL(10,2),
  coupon_code VARCHAR(100),
  coupon_discount DECIMAL(10,2),
  stock_available BOOLEAN DEFAULT true,
  seller_name VARCHAR(255),
  seller_rating DECIMAL(3,2),
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Criar tabela de análises do Gemini
CREATE TABLE IF NOT EXISTS gemini_analyses (
  id SERIAL PRIMARY KEY,
  product_id INTEGER REFERENCES products(id) ON DELETE CASCADE,
  analysis_data JSONB NOT NULL, -- Dados completos da análise
  best_offer_id INTEGER REFERENCES product_offers(id),
  summary TEXT,
  pros_cons JSONB, -- {pros: [], cons: []}
  price_analysis JSONB, -- Análise de preços
  quality_score INTEGER CHECK (quality_score >= 1 AND quality_score <= 10),
  value_score INTEGER CHECK (value_score >= 1 AND value_score <= 10),
  delivery_score INTEGER CHECK (delivery_score >= 1 AND delivery_score <= 10),
  overall_score INTEGER CHECK (overall_score >= 1 AND overall_score <= 10),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Adicionar campos à tabela products para melhor organização
ALTER TABLE products 
ADD COLUMN IF NOT EXISTS category_id INTEGER,
ADD COLUMN IF NOT EXISTS brand VARCHAR(255),
ADD COLUMN IF NOT EXISTS model VARCHAR(255),
ADD COLUMN IF NOT EXISTS specifications JSONB,
ADD COLUMN IF NOT EXISTS has_analysis BOOLEAN DEFAULT false;

-- Criar tabela de categorias se não existir
CREATE TABLE IF NOT EXISTS categories (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  parent_id INTEGER REFERENCES categories(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Inserir categorias padrão para produtos de bebê
INSERT INTO categories (name, description) VALUES 
  ('Transporte', 'Carrinhos, cadeirinhas e acessórios de transporte'),
  ('Brinquedos', 'Brinquedos educativos e de entretenimento'),
  ('Roupas', 'Roupas e acessórios para bebês'),
  ('Móveis', 'Berços, cômodas e móveis para quarto do bebê'),
  ('Higiene', 'Produtos de higiene e cuidados pessoais'),
  ('Alimentação', 'Mamadeiras, pratos e utensílios para alimentação'),
  ('Segurança', 'Produtos de segurança para casa e bebê')
ON CONFLICT (name) DO NOTHING;

-- Adicionar foreign key para categoria
ALTER TABLE products 
ADD CONSTRAINT fk_products_category 
FOREIGN KEY (category_id) REFERENCES categories(id);

-- Criar índices para melhor performance
CREATE INDEX IF NOT EXISTS idx_product_offers_product_id ON product_offers(product_id);
CREATE INDEX IF NOT EXISTS idx_product_offers_store_id ON product_offers(store_id);
CREATE INDEX IF NOT EXISTS idx_product_offers_price ON product_offers(price);
CREATE INDEX IF NOT EXISTS idx_gemini_analyses_product_id ON gemini_analyses(product_id);
CREATE INDEX IF NOT EXISTS idx_products_category_id ON products(category_id);

