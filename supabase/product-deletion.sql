drop policy if exists "Vendors and admins delete products" on public.products;
create policy "Vendors and admins delete products"
  on public.products for delete to authenticated
  using (
    public.is_marketplace_admin()
    or vendor_id = auth.uid()
  );
