-- Focus the directory on three categories: Food, Accommodation & Tourism, Shops & Products.
-- Existing listings are moved to the closest remaining category; old categories are
-- deactivated (not deleted) so no history is lost.

insert into public.categories (name, slug, icon) values
  ('Shops and Products', 'shops', 'shops')
on conflict (slug) do update set name = excluded.name, icon = excluded.icon, is_active = true;

update public.categories
set name = 'Accommodation and Tourism', icon = 'accommodation', is_active = true
where slug = 'accommodation';

update public.categories
set name = 'Food and Restaurants', icon = 'food', is_active = true
where slug = 'food';

do $$
declare
  food_id uuid := (select id from public.categories where slug = 'food');
  stay_id uuid := (select id from public.categories where slug = 'accommodation');
  shops_id uuid := (select id from public.categories where slug = 'shops');
begin
  -- tourism -> accommodation & tourism
  update public.businesses set category_id = stay_id
    where category_id in (select id from public.categories where slug = 'tourism');
  update public.products set category_id = stay_id
    where category_id in (select id from public.categories where slug = 'tourism');
  update public.seller_applications set category_id = stay_id
    where category_id in (select id from public.categories where slug = 'tourism');

  -- everything else -> shops & products
  update public.businesses set category_id = shops_id
    where category_id in (select id from public.categories where slug in ('grocery','fashion','pasalubong','beauty','electronics','home','services'));
  update public.products set category_id = shops_id
    where category_id in (select id from public.categories where slug in ('grocery','fashion','pasalubong','beauty','electronics','home','services'));
  update public.seller_applications set category_id = shops_id
    where category_id in (select id from public.categories where slug in ('grocery','fashion','pasalubong','beauty','electronics','home','services'));
end $$;

update public.categories
set is_active = false
where slug not in ('food', 'accommodation', 'shops');
