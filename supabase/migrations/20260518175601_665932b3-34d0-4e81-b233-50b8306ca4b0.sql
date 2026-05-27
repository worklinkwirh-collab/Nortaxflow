
-- enums
create type public.app_role as enum ('admin','agent','user');
create type public.shipment_stage as enum ('requested','approved','processing','in_transit','customs','delivered','rejected');
create type public.brand_source as enum ('bestdealsautos','safertrips','portal');
create type public.message_kind as enum ('contact','inquiry','lead');
create type public.chat_from as enum ('user','agent');

-- profiles
create table public.profiles (
  id uuid primary key references auth.users on delete cascade,
  email text,
  full_name text,
  created_at timestamptz not null default now()
);
alter table public.profiles enable row level security;

-- user_roles
create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);
alter table public.user_roles enable row level security;

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role in ('admin','agent'))
$$;

create policy "Profiles self read" on public.profiles for select using (auth.uid() = id or public.has_role(auth.uid(),'admin'));
create policy "Profiles self update" on public.profiles for update using (auth.uid() = id);

create policy "Roles self read" on public.user_roles for select using (auth.uid() = user_id or public.has_role(auth.uid(),'admin'));
create policy "Roles admin manage" on public.user_roles for all using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare _is_first boolean;
begin
  insert into public.profiles(id,email,full_name)
    values (new.id, new.email, coalesce(new.raw_user_meta_data->>'full_name', new.email));
  select count(*) = 0 into _is_first from public.user_roles;
  insert into public.user_roles(user_id, role)
    values (new.id, case when _is_first then 'admin'::public.app_role else 'user'::public.app_role end);
  return new;
end $$;

create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- vehicles
create table public.vehicles (
  id uuid primary key default gen_random_uuid(),
  stock text not null unique,
  vin text not null,
  brand text not null,
  model text not null,
  trim text default '',
  year integer not null,
  body_style text default '',
  price numeric not null default 0,
  mileage integer not null default 0,
  exterior_color text default '',
  interior_color text default '',
  drivetrain text default 'AWD',
  transmission text default '',
  engine text default '',
  fuel text default 'Gasoline',
  location text default '',
  image text default '',
  created_at timestamptz not null default now()
);
alter table public.vehicles enable row level security;
create policy "Vehicles public read" on public.vehicles for select using (true);
create policy "Vehicles staff write" on public.vehicles for all using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- shipments
create table public.shipments (
  id uuid primary key default gen_random_uuid(),
  tracking_number text not null unique,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  customer_name text not null,
  customer_email text not null,
  origin text not null,
  destination text not null,
  stage public.shipment_stage not null default 'requested',
  created_at timestamptz not null default now()
);
alter table public.shipments enable row level security;
create policy "Shipments public read" on public.shipments for select using (true);
create policy "Shipments public create" on public.shipments for insert with check (true);
create policy "Shipments staff update" on public.shipments for update using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "Shipments staff delete" on public.shipments for delete using (public.is_staff(auth.uid()));

create table public.shipment_updates (
  id uuid primary key default gen_random_uuid(),
  shipment_id uuid not null references public.shipments(id) on delete cascade,
  stage public.shipment_stage not null,
  note text,
  created_at timestamptz not null default now()
);
alter table public.shipment_updates enable row level security;
create policy "Updates public read" on public.shipment_updates for select using (true);
create policy "Updates staff write" on public.shipment_updates for insert with check (public.is_staff(auth.uid()));
create policy "Updates staff manage" on public.shipment_updates for all using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

create or replace function public.create_initial_shipment_update()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.shipment_updates(shipment_id, stage) values (new.id, new.stage);
  return new;
end $$;
create trigger trg_initial_shipment_update after insert on public.shipments
for each row execute function public.create_initial_shipment_update();

create or replace function public.log_shipment_stage_change()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.stage is distinct from old.stage then
    insert into public.shipment_updates(shipment_id, stage) values (new.id, new.stage);
  end if;
  return new;
end $$;
create trigger trg_log_shipment_stage_change after update on public.shipments
for each row execute function public.log_shipment_stage_change();

-- messages
create table public.messages (
  id uuid primary key default gen_random_uuid(),
  source public.brand_source not null,
  kind public.message_kind not null,
  name text not null,
  email text not null,
  body text not null,
  vehicle_id uuid references public.vehicles(id) on delete set null,
  read boolean not null default false,
  created_at timestamptz not null default now()
);
alter table public.messages enable row level security;
create policy "Messages public create" on public.messages for insert with check (true);
create policy "Messages staff read" on public.messages for select using (public.is_staff(auth.uid()));
create policy "Messages staff update" on public.messages for update using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));

-- chat threads + messages (publicly readable so the floating widget can resume conversations)
create table public.chat_threads (
  id uuid primary key default gen_random_uuid(),
  source public.brand_source not null,
  name text not null,
  email text not null,
  unread integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
alter table public.chat_threads enable row level security;
create policy "Threads public read" on public.chat_threads for select using (true);
create policy "Threads public create" on public.chat_threads for insert with check (true);
create policy "Threads public update" on public.chat_threads for update using (true) with check (true);

create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.chat_threads(id) on delete cascade,
  from_role public.chat_from not null,
  text text not null,
  created_at timestamptz not null default now()
);
alter table public.chat_messages enable row level security;
create policy "Chat msgs public read" on public.chat_messages for select using (true);
create policy "Chat msgs public insert" on public.chat_messages for insert with check (true);

-- realtime
alter table public.vehicles replica identity full;
alter table public.shipments replica identity full;
alter table public.shipment_updates replica identity full;
alter table public.messages replica identity full;
alter table public.chat_threads replica identity full;
alter table public.chat_messages replica identity full;
alter publication supabase_realtime add table public.vehicles;
alter publication supabase_realtime add table public.shipments;
alter publication supabase_realtime add table public.shipment_updates;
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.chat_threads;
alter publication supabase_realtime add table public.chat_messages;

-- storage bucket for vehicle images
insert into storage.buckets (id, name, public) values ('vehicle-images','vehicle-images', true)
on conflict (id) do nothing;
create policy "Vehicle images public read" on storage.objects for select using (bucket_id = 'vehicle-images');
create policy "Vehicle images staff insert" on storage.objects for insert with check (bucket_id = 'vehicle-images' and public.is_staff(auth.uid()));
create policy "Vehicle images staff update" on storage.objects for update using (bucket_id = 'vehicle-images' and public.is_staff(auth.uid()));
create policy "Vehicle images staff delete" on storage.objects for delete using (bucket_id = 'vehicle-images' and public.is_staff(auth.uid()));

-- seed
insert into public.vehicles (stock,vin,brand,model,trim,year,body_style,price,mileage,exterior_color,interior_color,drivetrain,transmission,engine,fuel,location,image) values
('BDA-24001','WP0AB2A99RS220114','Porsche','911 Carrera S','Coupe',2024,'Coupe',152400,1240,'GT Silver Metallic','Black/Bordeaux Red','RWD','8-Speed PDK','3.0L Twin-Turbo Flat-6','Gasoline','Miami, FL','https://images.unsplash.com/photo-1543870157-8f90092e98a2?w=1200&q=80&auto=format&fit=crop'),
('BDA-24002','W1K6G7GB1RA230418','Mercedes-Benz','S 580','4MATIC Sedan',2024,'Sedan',138900,3210,'Obsidian Black','Macchiato Beige Nappa','AWD','9-Speed Automatic','4.0L Twin-Turbo V8 + EQ Boost','Gasoline','Los Angeles, CA','https://images.unsplash.com/photo-1764089859662-a0be6d20f1a9?w=1200&q=80&auto=format&fit=crop'),
('BDA-24003','SALGS5SE6RA712930','Land Rover','Range Rover','Autobiography LWB',2024,'SUV',189500,4500,'Santorini Black','Ebony/Ivory Semi-Aniline','4WD','8-Speed Automatic','4.4L Twin-Turbo V8','Gasoline','Dallas, TX','https://images.unsplash.com/photo-1555941543-f8d372e7f4d7?w=1200&q=80&auto=format&fit=crop'),
('BDA-24004','WBS83CH08RCN82147','BMW','M5','Competition Sedan',2024,'Sedan',119500,2860,'Marina Bay Blue Metallic','Black Merino','AWD','8-Speed M Steptronic','4.4L Twin-Turbo V8','Gasoline','Atlanta, GA','https://images.unsplash.com/photo-1749618989665-16c9b7ea6094?w=1200&q=80&auto=format&fit=crop'),
('BDA-24005','1GYS4DKL3RR318472','Cadillac','Escalade','Premium Luxury Platinum',2024,'SUV',112295,1800,'Crystal White Tricoat','Whisper Beige Semi-Aniline','4WD','10-Speed Automatic','6.2L V8','Gasoline','Houston, TX','https://images.unsplash.com/photo-1537922937-281e6e6de84a?w=1200&q=80&auto=format&fit=crop'),
('BDA-24006','1FA6P8CF1R5104782','Ford','Mustang GT','Premium Coupe',2024,'Coupe',47990,3100,'Rapid Red Metallic','Ebony Leather','RWD','10-Speed Automatic','5.0L Coyote V8','Gasoline','Chicago, IL','https://images.unsplash.com/photo-1494905998402-395d579af36f?w=1200&q=80&auto=format&fit=crop')
on conflict (stock) do nothing;
