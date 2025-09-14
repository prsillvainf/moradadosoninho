-- Drop the unsafe public insert policy
DROP POLICY IF EXISTS "public_insert" ON public.products;

-- Create a secure policy that only allows authenticated users to insert products
CREATE POLICY "authenticated_insert" ON public.products
FOR INSERT 
WITH CHECK (auth.uid() IS NOT NULL);

-- Also ensure update and delete policies require authentication
DROP POLICY IF EXISTS "auth_update" ON public.products;
DROP POLICY IF EXISTS "auth_delete" ON public.products;

CREATE POLICY "authenticated_update" ON public.products
FOR UPDATE 
USING (auth.uid() IS NOT NULL);

CREATE POLICY "authenticated_delete" ON public.products
FOR DELETE 
USING (auth.uid() IS NOT NULL);