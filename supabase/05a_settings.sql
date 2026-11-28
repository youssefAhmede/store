alter table public.store_settings
  add column if not exists about_text text default '',
  add column if not exists return_policy text default '',
  add column if not exists messenger_enabled boolean default true,
  add column if not exists home_template int default 1,
  add column if not exists color_primary text default '#f7f8f4',
  add column if not exists color_secondary text default '#176b50',
  add column if not exists color_accent text default '#d9a441';
alter table public.store_settings alter column whatsapp_number set default '01123456789';
alter table public.store_settings alter column messenger_username set default 'facebook';
update public.store_settings set whatsapp_number='01123456789' where coalesce(whatsapp_number,'')='';
update public.store_settings set messenger_username='facebook' where coalesce(messenger_username,'')='';
