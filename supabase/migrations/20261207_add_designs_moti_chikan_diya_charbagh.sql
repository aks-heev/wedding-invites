-- Four original designs (drawn in SVG/CSS, no third-party artwork): Moti, Chikan, Diya, Charbagh.
-- Apply AFTER the site with themes/<key>/, landing/<key>.webp and the sample pages is deployed,
-- because /start lists every active row straight away and shows landing/<key>.webp for it.
-- ad_weight 0: none of them enters the ad rotation until you raise it.
insert into public.designs (key, label, sort, ad_weight) values
  ('moti', 'Moti', 11, 0),
  ('chikan', 'Chikan', 12, 0),
  ('diya', 'Diya', 13, 0),
  ('charbagh', 'Charbagh', 14, 0)
on conflict (key) do nothing;
