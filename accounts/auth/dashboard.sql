-- Existing owner-only policies apply. No public bucket or extra table access.
alter table public.profiles add column photo_webp text
  check (octet_length(photo_webp) between 48 and 180000 and
    photo_webp collate "C" ~ '^data:image/webp;base64,UklGR[A-Za-z0-9+/]+=*$');
grant update(photo_webp) on public.profiles to authenticated;
alter table public.wishlist
  add column product_name text check (length(product_name) between 1 and 512),
  add column image_url text check (length(image_url)<=512 and
    image_url collate "C" ~ '^https://d2j6dbq0eux0bg[.]cloudfront[.]net/images/126092259/[A-Za-z0-9_./-]+$');
grant insert(product_name,image_url) on public.wishlist to authenticated;
