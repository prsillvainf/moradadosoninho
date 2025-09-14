-- Add affiliate_link column to products table
ALTER TABLE public.products 
ADD COLUMN affiliate_link TEXT;