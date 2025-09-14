-- Drop the existing restrictive insert policy
DROP POLICY IF EXISTS "auth_insert" ON public.products;

-- Create a new policy that allows public inserts for products
CREATE POLICY "public_insert" ON public.products
FOR INSERT 
WITH CHECK (true);