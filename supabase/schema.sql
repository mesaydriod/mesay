-- Step 2: paste the SQL from section 3 of the documentation here.
create table profile (
 id int primary key default 1 check (id = 1),
 full_name text not null,
 title text,
 bio text,
 photo_url text,
 cv_url text,
 email text,
 github_url text,
 linkedin_url text,
 telegram_url text
);
create table projects (
 id bigint generated always as identity primary key,
 title text not null,
 description text not null,
 technologies text[] default '{}',
 github_url text,
 demo_url text,
 status text not null default 'completed'
 check (status in ('completed','in_progress')),
 sort_order int not null default 0,
3 / 8
 image_url text,
 featured boolean not null default false,
 created_at timestamptz not null default now()
);
create table skills (
 id bigint generated always as identity primary key,
 name text not null,
 category text,
 sort_order int not null default 0
);
create table certificates (
 id bigint generated always as identity primary key,
 title text not null,
 issuer text,
 issued_on date,
 credential_url text,
 image_url text,
 sort_order int not null default 0
);
create table education (
 id bigint generated always as identity primary key,
 school text not null,
 program text,
 start_year int,
 end_year int,
 description text,
 sort_order int not null default 0
);
create table messages (
 id bigint generated always as identity primary key,
 name text not null,
 email text not null,
 subject text,
 body text not null,
 is_read boolean not null default false,
 created_at timestamptz not null default now()
);
alter table profile enable row level security;
4 / 8
alter table projects enable row level security;
alter table skills enable row level security;
alter table certificates enable row level security;
alter table education enable row level security;
alter table messages enable row level security;
