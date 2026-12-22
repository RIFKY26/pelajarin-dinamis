-- =====================================================================
-- PELAJARIN — skema awal Supabase (PostgreSQL)
-- Jalankan sekali di Supabase Dashboard > SQL Editor (atau `supabase db push`).
-- Ringkasan:
--   1. Tabel, constraint, indeks, trigger
--   2. Fungsi gamifikasi (sinkron dengan src/lib/gamification.ts)
--   3. Fungsi RPC atomik (submit_practice_attempt, join_class, dst.)
--   4. Row Level Security di SEMUA tabel schema public
-- =====================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------
-- 0. Utilitas umum
-- ---------------------------------------------------------------------

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Tanggal "hari ini" menurut zona waktu pengguna (Indonesia, WIB).
create or replace function public.today_wib()
returns date
language sql
stable
as $$ select (now() at time zone 'Asia/Jakarta')::date $$;

-- Label semester berjalan: Jul-Des = S1, Jan-Jun = S2 (satu semester = 6 bulan, PRD 16).
create or replace function public.current_semester()
returns text
language sql
stable
as $$
  select to_char(now() at time zone 'Asia/Jakarta', 'YYYY') ||
         case when extract(month from now() at time zone 'Asia/Jakarta') >= 7 then '-S1' else '-S2' end
$$;

-- ---------------------------------------------------------------------
-- 1. Tabel
-- ---------------------------------------------------------------------

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  role text not null default 'student' check (role in ('student', 'teacher', 'parent')),
  full_name text not null check (char_length(full_name) between 1 and 80),
  email text,
  school text check (school is null or char_length(school) <= 120),
  level text check (level is null or level in ('SMP', 'SMA')),
  grade text check (grade is null or grade in ('7', '8', '9', '10', '11', '12')),
  goal text check (goal is null or char_length(goal) <= 80),
  interests text[] not null default '{}',
  habit text check (habit is null or char_length(habit) <= 80),
  onboarded boolean not null default false,
  alias text check (alias is null or char_length(alias) between 2 and 24),
  leaderboard_opt_in boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index profiles_role_idx on public.profiles (role);
create trigger profiles_set_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- Pengaturan tampilan/adaptasi dipisah dari profiles agar TIDAK terlihat guru/orang tua (PRD DG-10, OT-8).
create table public.user_settings (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  theme text not null default 'light' check (theme in ('light', 'dark', 'auto')),
  text_size text not null default 'md' check (text_size in ('sm', 'md', 'lg')),
  home_mode text not null default 'seimbang' check (home_mode in ('seimbang', 'fokus', 'eksplorasi')),
  adaptations jsonb not null default '{"theme": true, "layout": true, "content": true, "context": true}'::jsonb,
  daily_goal int not null default 15 check (daily_goal between 5 and 120),
  updated_at timestamptz not null default now()
);
create trigger user_settings_set_updated_at before update on public.user_settings
  for each row execute function public.set_updated_at();

-- Kode tautan orang tua: satu kode aktif per siswa (KU-7).
create table public.parent_link_codes (
  student_id uuid primary key references public.profiles (id) on delete cascade,
  code text not null unique,
  created_at timestamptz not null default now()
);

create table public.parent_student_links (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null references public.profiles (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (parent_id, student_id),
  unique (student_id), -- satu anak hanya tertaut ke satu orang tua/wali (KU-8)
  check (parent_id <> student_id)
);
create index parent_student_links_parent_idx on public.parent_student_links (parent_id);

-- Katalog -------------------------------------------------------------

create table public.subjects (
  slug text primary key check (slug ~ '^[a-z0-9-]+$'),
  name text not null,
  tagline text not null,
  description text not null,
  color text not null check (color ~ '^#[0-9a-fA-F]{6}$'),
  soft text not null check (soft ~ '^#[0-9a-fA-F]{6}$'),
  icon text not null,
  category text not null check (category in ('sains', 'bahasa', 'sosial')),
  sort_order int not null default 0
);

create table public.units (
  id text primary key,
  subject_slug text not null references public.subjects (slug) on delete cascade,
  title text not null,
  subtitle text not null,
  sort_order int not null default 0
);
create index units_subject_idx on public.units (subject_slug, sort_order);

create table public.lessons (
  id text primary key,
  unit_id text not null references public.units (id) on delete cascade,
  title text not null,
  kind text not null check (kind in ('Materi', 'Latihan', 'Kuis')),
  xp int not null default 0 check (xp >= 0),
  minutes int not null default 5 check (minutes > 0),
  sort_order int not null default 0
);
create index lessons_unit_idx on public.lessons (unit_id, sort_order);

create table public.questions (
  id text primary key,
  subject_slug text not null references public.subjects (slug) on delete cascade,
  topic text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  qtype text not null default 'mc' check (qtype in ('mc', 'tf')),
  prompt text not null,
  options jsonb not null check (jsonb_typeof(options) = 'array' and jsonb_array_length(options) >= 2),
  answer_index int not null check (answer_index >= 0),
  explanation text not null,
  sort_order int not null default 0,
  active boolean not null default true,
  check (answer_index < jsonb_array_length(options))
);
create index questions_subject_idx on public.questions (subject_slug, sort_order);

create table public.badges (
  id text primary key,
  name text not null,
  description text not null,
  icon text not null,
  tone text not null,
  criteria_type text not null check (criteria_type in
    ('streak', 'accuracy_attempt', 'activities', 'perfect_exam', 'night_days', 'subjects_tried')),
  criteria_value int not null check (criteria_value > 0),
  sort_order int not null default 0
);

-- Kelas ---------------------------------------------------------------

create table public.classes (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid not null references public.profiles (id) on delete cascade,
  subject_slug text not null references public.subjects (slug) on delete restrict,
  name text not null check (char_length(name) between 1 and 80),
  grade_label text not null check (char_length(grade_label) between 1 and 20),
  semester text not null default public.current_semester(),
  code text not null unique,
  weight_latihan int not null default 20 check (weight_latihan between 0 and 100),
  weight_kuis int not null default 30 check (weight_kuis between 0 and 100),
  weight_ujian int not null default 50 check (weight_ujian between 0 and 100),
  weights_locked_until timestamptz not null default (now() + interval '6 months'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (weight_latihan + weight_kuis + weight_ujian = 100)
);
create index classes_teacher_idx on public.classes (teacher_id);
create index classes_subject_idx on public.classes (subject_slug);
create trigger classes_set_updated_at before update on public.classes
  for each row execute function public.set_updated_at();

-- Bobot nilai terkunci selama satu semester (DG-15).
create or replace function public.protect_class_weights()
returns trigger
language plpgsql
as $$
begin
  if (new.weight_latihan, new.weight_kuis, new.weight_ujian) is distinct from
     (old.weight_latihan, old.weight_kuis, old.weight_ujian)
     and now() < old.weights_locked_until
     and auth.uid() is not null then
    raise exception 'weights_locked' using errcode = '42501',
      detail = 'Bobot nilai ditetapkan di awal semester dan tidak dapat diubah selama satu semester.';
  end if;
  new.weights_locked_until = old.weights_locked_until;
  return new;
end;
$$;
create trigger classes_protect_weights before update on public.classes
  for each row execute function public.protect_class_weights();

create table public.class_enrollments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  student_id uuid not null references public.profiles (id) on delete cascade,
  subject_slug text not null references public.subjects (slug) on delete restrict,
  semester text not null,
  joined_at timestamptz not null default now(),
  unique (class_id, student_id),
  -- Satu mapel hanya boleh satu kelas per semester (KU-6).
  unique (student_id, subject_slug, semester)
);
create index class_enrollments_student_idx on public.class_enrollments (student_id);
create index class_enrollments_class_idx on public.class_enrollments (class_id);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  class_id uuid not null references public.classes (id) on delete cascade,
  title text not null check (char_length(title) between 1 and 120),
  activity_type text not null check (activity_type in ('Latihan', 'Kuis', 'Ujian')),
  due_label text not null default 'Belum dijadwalkan' check (char_length(due_label) <= 60),
  created_at timestamptz not null default now()
);
create index assignments_class_idx on public.assignments (class_id, created_at desc);

-- Latihan & progres ----------------------------------------------------

create table public.practice_attempts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  subject_slug text not null references public.subjects (slug) on delete restrict,
  class_id uuid references public.classes (id) on delete set null,
  activity_type text not null check (activity_type in ('Latihan', 'Kuis', 'Ujian')),
  activity_key text not null,
  title text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  correct_count int not null default 0 check (correct_count >= 0),
  total_count int not null default 0 check (total_count >= 0),
  accuracy int not null default 0 check (accuracy between 0 and 100),
  score numeric(5, 1) not null default 0 check (score between 0 and 100),
  xp_completion int not null default 0 check (xp_completion >= 0),
  xp_answer int not null default 0 check (xp_answer >= 0),
  xp_total int not null default 0 check (xp_total >= 0),
  minutes int not null default 0 check (minutes between 0 and 240),
  counts_for_grade boolean not null default false,
  is_seed boolean not null default false,
  created_at timestamptz not null default now()
);
create index practice_attempts_student_idx on public.practice_attempts (student_id, created_at desc);
create index practice_attempts_subject_idx on public.practice_attempts (subject_slug);
create index practice_attempts_class_idx on public.practice_attempts (class_id);

create table public.practice_answers (
  id uuid primary key default gen_random_uuid(),
  attempt_id uuid not null references public.practice_attempts (id) on delete cascade,
  question_id text not null references public.questions (id) on delete restrict,
  topic text not null,
  difficulty text not null check (difficulty in ('Easy', 'Medium', 'Hard')),
  selected_index int not null check (selected_index >= 0),
  is_correct boolean not null,
  xp_awarded int not null default 0 check (xp_awarded >= 0),
  created_at timestamptz not null default now(),
  unique (attempt_id, question_id)
);
create index practice_answers_attempt_idx on public.practice_answers (attempt_id);
create index practice_answers_question_idx on public.practice_answers (question_id);

create table public.user_progress (
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_slug text not null references public.subjects (slug) on delete cascade,
  xp int not null default 0 check (xp >= 0),
  progress_percent int not null default 0 check (progress_percent between 0 and 100),
  current_difficulty text not null default 'Easy' check (current_difficulty in ('Easy', 'Medium', 'Hard')),
  weak_topics text[] not null default '{}',
  strong_topics text[] not null default '{}',
  last_activity_at timestamptz,
  updated_at timestamptz not null default now(),
  primary key (user_id, subject_slug)
);
create index user_progress_subject_idx on public.user_progress (subject_slug);
create trigger user_progress_set_updated_at before update on public.user_progress
  for each row execute function public.set_updated_at();

create table public.lesson_completions (
  user_id uuid not null references public.profiles (id) on delete cascade,
  lesson_id text not null references public.lessons (id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (user_id, lesson_id)
);

-- Gamifikasi ------------------------------------------------------------

create table public.student_stats (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  xp int not null default 0 check (xp >= 0),
  level int not null default 1 check (level >= 1),
  streak int not null default 0 check (streak >= 0),
  best_streak int not null default 0 check (best_streak >= 0),
  last_active_date date,
  completed_activities int not null default 0 check (completed_activities >= 0),
  updated_at timestamptz not null default now()
);
create index student_stats_xp_idx on public.student_stats (xp desc);
create trigger student_stats_set_updated_at before update on public.student_stats
  for each row execute function public.set_updated_at();

-- Sumber tunggal transaksi XP: XP global dan XP mapel hanya dibedakan cakupannya (GX-8).
create table public.xp_events (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  subject_slug text references public.subjects (slug) on delete set null,
  attempt_id uuid references public.practice_attempts (id) on delete set null,
  kind text not null check (kind in ('completion', 'answer', 'lesson', 'bonus')),
  amount int not null check (amount >= 0),
  created_at timestamptz not null default now()
);
create index xp_events_user_idx on public.xp_events (user_id, created_at desc);

create table public.daily_activity (
  user_id uuid not null references public.profiles (id) on delete cascade,
  day date not null,
  subject_slug text not null references public.subjects (slug) on delete cascade,
  minutes int not null default 0 check (minutes >= 0),
  xp int not null default 0 check (xp >= 0),
  attempts int not null default 0 check (attempts >= 0),
  primary key (user_id, day, subject_slug)
);
create index daily_activity_day_idx on public.daily_activity (user_id, day desc);

create table public.user_badges (
  user_id uuid not null references public.profiles (id) on delete cascade,
  badge_id text not null references public.badges (id) on delete cascade,
  earned_at timestamptz not null default now(),
  primary key (user_id, badge_id)
);

-- ---------------------------------------------------------------------
-- 2. Fungsi gamifikasi (HARUS sinkron dengan src/lib/gamification.ts)
-- ---------------------------------------------------------------------

create or replace function public.gamification_global_level(p_xp int)
returns int
language sql
immutable
as $$
  select case
    when p_xp >= 7500 then 26 + ((p_xp - 7500) / 600)
    else (
      select max(t.lvl)::int
      from unnest(array[0, 50, 120, 210, 340, 500, 650, 830, 1040, 1260, 1500, 1770, 2060, 2360,
                        2670, 3000, 3360, 3740, 4140, 4560, 5000, 5460, 5940, 6440, 6960, 7500])
           with ordinality as t(fl, lvl)
      where t.fl <= greatest(p_xp, 0)
    )
  end
$$;

create or replace function public.gamification_subject_level(p_xp int)
returns int
language sql
immutable
as $$
  select case
    when p_xp >= 1130 then 11 + ((p_xp - 1130) / 300)
    else (
      select max(t.lvl)::int
      from unnest(array[0, 40, 90, 150, 230, 330, 450, 590, 750, 930, 1130])
           with ordinality as t(fl, lvl)
      where t.fl <= greatest(p_xp, 0)
    )
  end
$$;

create or replace function public.difficulty_weight(p_difficulty text)
returns numeric
language sql
immutable
as $$
  select case p_difficulty when 'Easy' then 0.9 when 'Hard' then 1.1 else 1.0 end
$$;

create or replace function public.completion_xp(p_type text)
returns int
language sql
immutable
as $$ select case p_type when 'Latihan' then 5 when 'Kuis' then 10 when 'Ujian' then 20 else 0 end $$;

create or replace function public.answer_xp(p_type text, p_difficulty text)
returns int
language sql
immutable
as $$
  select case p_type
    when 'Latihan' then case p_difficulty when 'Easy' then 2 when 'Medium' then 4 when 'Hard' then 6 else 0 end
    when 'Kuis'    then case p_difficulty when 'Easy' then 4 when 'Medium' then 6 when 'Hard' then 8 else 0 end
    when 'Ujian'   then case p_difficulty when 'Easy' then 8 when 'Medium' then 12 when 'Hard' then 16 else 0 end
    else 0
  end
$$;

-- ---------------------------------------------------------------------
-- 3. Fungsi bantu untuk RLS (SECURITY DEFINER agar tidak rekursif)
-- ---------------------------------------------------------------------

create or replace function public.current_role_name()
returns text
language sql
stable
security definer
set search_path = public
as $$ select role from public.profiles where id = auth.uid() $$;

create or replace function public.is_class_owner(p_class uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.classes c where c.id = p_class and c.teacher_id = auth.uid())
$$;

create or replace function public.is_enrolled_in(p_class uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.class_enrollments e where e.class_id = p_class and e.student_id = auth.uid())
$$;

create or replace function public.is_parent_of(p_student uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.parent_student_links l where l.parent_id = auth.uid() and l.student_id = p_student
  )
$$;

-- Guru hanya melihat siswa di kelasnya; opsional dibatasi ke satu mapel.
create or replace function public.is_teacher_of_student(p_student uuid, p_subject text default null)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.class_enrollments e
    join public.classes c on c.id = e.class_id
    where e.student_id = p_student
      and c.teacher_id = auth.uid()
      and (p_subject is null or c.subject_slug = p_subject)
  )
$$;

create or replace function public.can_view_profile(p_target uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select
    p_target = auth.uid()
    or public.is_teacher_of_student(p_target)
    or public.is_parent_of(p_target)
    -- siswa melihat guru kelasnya
    or exists (
      select 1 from public.class_enrollments e join public.classes c on c.id = e.class_id
      where e.student_id = auth.uid() and c.teacher_id = p_target
    )
    -- orang tua melihat guru dari kelas anaknya
    or exists (
      select 1
      from public.parent_student_links l
      join public.class_enrollments e on e.student_id = l.student_id
      join public.classes c on c.id = e.class_id
      where l.parent_id = auth.uid() and c.teacher_id = p_target
    )
$$;

-- ---------------------------------------------------------------------
-- 4. Pembuatan profil otomatis saat user baru dibuat di auth.users
-- ---------------------------------------------------------------------

create or replace function public.random_code(p_length int default 4)
returns text
language plpgsql
volatile
as $$
declare
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  result text := '';
  i int;
begin
  for i in 1..p_length loop
    result := result || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1);
  end loop;
  return result;
end;
$$;

create or replace function public.generate_parent_code(p_name text)
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  base text := upper(left(regexp_replace(split_part(coalesce(nullif(trim(p_name), ''), 'SISWA'), ' ', 1), '[^A-Za-z0-9]', '', 'g'), 10));
  candidate text;
begin
  if base = '' then base := 'SISWA'; end if;
  loop
    candidate := base || '-' || public.random_code(4);
    exit when not exists (select 1 from public.parent_link_codes where code = candidate);
  end loop;
  return candidate;
end;
$$;

-- Role HANYA dibaca dari raw_app_meta_data (hanya bisa ditulis service role).
-- raw_user_meta_data bisa diisi siapa saja lewat signUp publik, jadi tidak pernah dipercaya untuk role.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role text := coalesce(new.raw_app_meta_data ->> 'role', 'student');
  v_name text;
begin
  if v_role not in ('student', 'teacher', 'parent') then
    v_role := 'student';
  end if;
  v_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(coalesce(new.email, 'pengguna'), '@', 1));

  insert into public.profiles (id, role, full_name, email)
  values (new.id, v_role, left(v_name, 80), new.email)
  on conflict (id) do nothing;

  insert into public.user_settings (user_id) values (new.id) on conflict do nothing;

  if v_role = 'student' then
    insert into public.student_stats (user_id) values (new.id) on conflict do nothing;
    insert into public.parent_link_codes (student_id, code)
    values (new.id, public.generate_parent_code(v_name))
    on conflict do nothing;
  end if;
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Pengguna tidak boleh mengubah role-nya sendiri (lapisan kedua selain grant kolom).
create or replace function public.protect_profile_role()
returns trigger
language plpgsql
as $$
begin
  if new.role is distinct from old.role and auth.uid() is not null then
    raise exception 'role_immutable' using errcode = '42501', detail = 'Role tidak dapat diubah.';
  end if;
  return new;
end;
$$;
create trigger profiles_protect_role before update on public.profiles
  for each row execute function public.protect_profile_role();

-- ---------------------------------------------------------------------
-- 5. View aman untuk soal (tanpa kunci jawaban & pembahasan)
-- ---------------------------------------------------------------------

create or replace view public.questions_public as
  select id, subject_slug, topic, difficulty, qtype, prompt, options, sort_order
  from public.questions
  where active;

-- ---------------------------------------------------------------------
-- 6. Fungsi RPC
-- ---------------------------------------------------------------------

-- Pemeriksaan satu jawaban untuk umpan balik instan (GM-7). Tidak menulis apa pun.
create or replace function public.check_answer(p_question_id text, p_selected int)
returns jsonb
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  q public.questions%rowtype;
begin
  if auth.uid() is null then
    raise exception 'unauthenticated' using errcode = '28000';
  end if;
  if public.current_role_name() is distinct from 'student' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select * into q from public.questions where id = p_question_id and active;
  if not found then
    raise exception 'question_not_found' using errcode = 'P0002';
  end if;
  if p_selected is null or p_selected < 0 or p_selected >= jsonb_array_length(q.options) then
    raise exception 'invalid_option' using errcode = '22023';
  end if;
  return jsonb_build_object(
    'questionId', q.id,
    'selected', p_selected,
    'correct', p_selected = q.answer_index,
    'correctIndex', q.answer_index,
    'explanation', q.explanation
  );
end;
$$;

-- Progres tiap badge (0-100) dihitung dari data nyata.
create or replace function public.badge_progress(p_user uuid, p_badge text)
returns int
language plpgsql
stable
security definer
set search_path = public
as $$
declare
  b public.badges%rowtype;
  v int := 0;
  s public.student_stats%rowtype;
begin
  select * into b from public.badges where id = p_badge;
  if not found then return 0; end if;
  select * into s from public.student_stats where user_id = p_user;

  if b.criteria_type = 'streak' then
    v := coalesce(greatest(s.streak, s.best_streak), 0);
  elsif b.criteria_type = 'activities' then
    v := coalesce(s.completed_activities, 0);
  elsif b.criteria_type = 'accuracy_attempt' then
    select coalesce(max(accuracy), 0) into v from public.practice_attempts where student_id = p_user;
    return least(100, round(100.0 * v / b.criteria_value))::int;
  elsif b.criteria_type = 'perfect_exam' then
    select coalesce(max(accuracy), 0) into v
    from public.practice_attempts where student_id = p_user and activity_type = 'Ujian';
    return case when v >= 100 then 100 else least(99, v) end;
  elsif b.criteria_type = 'night_days' then
    select count(distinct (created_at at time zone 'Asia/Jakarta')::date) into v
    from public.practice_attempts
    where student_id = p_user
      and created_at >= now() - interval '7 days'
      and (extract(hour from created_at at time zone 'Asia/Jakarta') >= 18
           or extract(hour from created_at at time zone 'Asia/Jakarta') < 6);
  elsif b.criteria_type = 'subjects_tried' then
    select count(distinct subject_slug) into v from public.practice_attempts where student_id = p_user;
    return least(100, round(100.0 * v / greatest((select count(*) from public.subjects), 1)))::int;
  end if;
  return least(100, round(100.0 * v / b.criteria_value))::int;
end;
$$;

-- Menyimpan satu pengerjaan latihan SECARA ATOMIK:
-- riwayat + jawaban + progres + XP/level/streak + badge dalam satu transaksi.
-- Skor, XP, level, dan streak SELALU dihitung di sini dari kunci jawaban di tabel questions.
create or replace function public.submit_practice_attempt(
  p_subject text,
  p_activity_type text,
  p_answers jsonb,
  p_minutes int default 8
)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_today date := public.today_wib();
  v_minutes int := greatest(1, least(coalesce(p_minutes, 8), 30));
  v_set_ids text[];
  v_given_ids text[];
  v_given_count int;
  v_activity_key text;
  v_class_id uuid;
  v_counts_for_grade boolean;
  v_attempt_id uuid := gen_random_uuid();
  v_completion_xp int;
  v_title text;
  v_start_difficulty text;

  v_total int;
  v_correct int;
  v_points numeric;
  v_answer_xp int;
  v_potential_answer_xp int;
  v_accuracy int;
  v_score numeric(5, 1);
  v_xp_total int;
  v_per jsonb;

  v_stats public.student_stats%rowtype;
  v_xp_before int;
  v_xp_after int;
  v_streak int;
  v_subject_xp_before int := 0;
  v_subject_xp_after int;
  v_progress_before int := 0;
  v_progress_after int;

  v_recent_total int;
  v_recent_correct int;
  v_recent_accuracy int;
  v_next text;
  v_action text;
  v_reason text;

  v_weak text[];
  v_strong text[];
  v_new_badges jsonb := '[]'::jsonb;
  v_badge record;
  v_answers_out jsonb;
begin
  -- 1. Autentikasi & otorisasi
  if v_uid is null then
    raise exception 'unauthenticated' using errcode = '28000';
  end if;
  if public.current_role_name() is distinct from 'student' then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  -- 2. Validasi input
  if p_activity_type not in ('Latihan', 'Kuis', 'Ujian') then
    raise exception 'invalid_activity_type' using errcode = '22023';
  end if;
  if not exists (select 1 from public.subjects where slug = p_subject) then
    raise exception 'subject_not_found' using errcode = 'P0002';
  end if;
  if p_answers is null or jsonb_typeof(p_answers) <> 'array' or jsonb_array_length(p_answers) = 0
     or jsonb_array_length(p_answers) > 50 then
    raise exception 'invalid_answers' using errcode = '22023';
  end if;

  -- Kunci per siswa: serialisasi submit paralel agar anti-farming & streak tidak balapan.
  insert into public.student_stats (user_id) values (v_uid) on conflict do nothing;
  select * into v_stats from public.student_stats where user_id = v_uid for update;

  -- 3. Set soal resmi di server harus sama persis dengan yang dijawab
  select array_agg(id order by sort_order, id) into v_set_ids
  from (
    select id, sort_order from public.questions
    where subject_slug = p_subject and active
    order by sort_order, id
    limit 5
  ) s;
  if v_set_ids is null then
    raise exception 'no_questions' using errcode = 'P0002';
  end if;

  select array_agg(a.question_id order by a.question_id), count(*)
  into v_given_ids, v_given_count
  from jsonb_to_recordset(p_answers) as a(question_id text, selected int);

  if v_given_count <> array_length(v_set_ids, 1)
     or (select array_agg(x order by x) from unnest(v_set_ids) x) is distinct from v_given_ids then
    raise exception 'answers_do_not_match_set' using errcode = '22023';
  end if;
  if exists (
    select 1 from jsonb_to_recordset(p_answers) as a(question_id text, selected int)
    join public.questions q on q.id = a.question_id
    where a.selected is null or a.selected < 0 or a.selected >= jsonb_array_length(q.options)
  ) then
    raise exception 'invalid_option' using errcode = '22023';
  end if;

  -- 4. Konteks aktivitas (ditentukan server, bukan klien)
  v_activity_key := p_subject || ':' || lower(p_activity_type) || ':set1';

  select e.class_id into v_class_id
  from public.class_enrollments e
  where e.student_id = v_uid and e.subject_slug = p_subject
  order by e.joined_at desc
  limit 1;

  -- Nilai akademik hanya memakai percobaan pertama (NL-7).
  v_counts_for_grade := not exists (
    select 1 from public.practice_attempts
    where student_id = v_uid and subject_slug = p_subject
      and activity_type = p_activity_type and activity_key = v_activity_key and counts_for_grade
  ) and not exists (
    select 1 from public.practice_attempts
    where student_id = v_uid and subject_slug = p_subject
      and activity_type = p_activity_type and activity_key = v_activity_key
  );

  -- XP penyelesaian: sekali per hari per aktivitas (anti-farming, GX-5).
  v_completion_xp := case when exists (
    select 1 from public.practice_attempts
    where student_id = v_uid and subject_slug = p_subject
      and activity_type = p_activity_type and activity_key = v_activity_key
      and xp_completion > 0
      and (created_at at time zone 'Asia/Jakarta')::date = v_today
  ) then 0 else public.completion_xp(p_activity_type) end;

  select current_difficulty into v_start_difficulty
  from public.user_progress where user_id = v_uid and subject_slug = p_subject;
  v_start_difficulty := coalesce(v_start_difficulty, 'Easy');

  select p_activity_type || ' ' || q.topic into v_title
  from public.questions q where q.id = v_set_ids[array_length(v_set_ids, 1)];

  -- 5. Simpan attempt lalu jawaban (XP jawaban benar hanya sekali per soal per hari)
  insert into public.practice_attempts (
    id, student_id, subject_slug, class_id, activity_type, activity_key, title, difficulty,
    total_count, minutes, counts_for_grade
  ) values (
    v_attempt_id, v_uid, p_subject, v_class_id, p_activity_type, v_activity_key, v_title,
    v_start_difficulty, v_given_count, v_minutes, v_counts_for_grade
  );

  insert into public.practice_answers (attempt_id, question_id, topic, difficulty, selected_index, is_correct, xp_awarded)
  select
    v_attempt_id, q.id, q.topic, q.difficulty, a.selected,
    (a.selected = q.answer_index),
    case
      when a.selected = q.answer_index and not exists (
        select 1
        from public.practice_answers pa
        join public.practice_attempts pt on pt.id = pa.attempt_id
        where pt.student_id = v_uid and pa.question_id = q.id and pa.xp_awarded > 0
          and pa.attempt_id <> v_attempt_id
          and (pt.created_at at time zone 'Asia/Jakarta')::date = v_today
      ) then public.answer_xp(p_activity_type, q.difficulty)
      else 0
    end
  from jsonb_to_recordset(p_answers) as a(question_id text, selected int)
  join public.questions q on q.id = a.question_id;

  -- 6. Agregasi hasil
  select
    count(*),
    count(*) filter (where is_correct),
    coalesce(sum(case when is_correct then public.difficulty_weight(difficulty) else 0 end), 0),
    coalesce(sum(xp_awarded), 0),
    coalesce(sum(case when is_correct then public.answer_xp(p_activity_type, difficulty) else 0 end), 0),
    jsonb_build_object(
      'Easy', jsonb_build_object('correct', count(*) filter (where difficulty = 'Easy' and is_correct),
        'total', count(*) filter (where difficulty = 'Easy'),
        'xp', coalesce(sum(xp_awarded) filter (where difficulty = 'Easy'), 0)),
      'Medium', jsonb_build_object('correct', count(*) filter (where difficulty = 'Medium' and is_correct),
        'total', count(*) filter (where difficulty = 'Medium'),
        'xp', coalesce(sum(xp_awarded) filter (where difficulty = 'Medium'), 0)),
      'Hard', jsonb_build_object('correct', count(*) filter (where difficulty = 'Hard' and is_correct),
        'total', count(*) filter (where difficulty = 'Hard'),
        'xp', coalesce(sum(xp_awarded) filter (where difficulty = 'Hard'), 0))
    )
  into v_total, v_correct, v_points, v_answer_xp, v_potential_answer_xp, v_per
  from public.practice_answers where attempt_id = v_attempt_id;

  v_accuracy := round(100.0 * v_correct / v_total)::int;
  v_score := least(100, round(v_points / v_total * 1000) / 10.0);
  v_xp_total := v_completion_xp + v_answer_xp;

  update public.practice_attempts
  set correct_count = v_correct, total_count = v_total, accuracy = v_accuracy, score = v_score,
      xp_completion = v_completion_xp, xp_answer = v_answer_xp, xp_total = v_xp_total
  where id = v_attempt_id;

  -- 7. Sumber tunggal XP
  if v_completion_xp > 0 then
    insert into public.xp_events (user_id, subject_slug, attempt_id, kind, amount)
    values (v_uid, p_subject, v_attempt_id, 'completion', v_completion_xp);
  end if;
  if v_answer_xp > 0 then
    insert into public.xp_events (user_id, subject_slug, attempt_id, kind, amount)
    values (v_uid, p_subject, v_attempt_id, 'answer', v_answer_xp);
  end if;

  -- 8. XP global, level, streak
  v_xp_before := v_stats.xp;
  v_xp_after := v_xp_before + v_xp_total;
  if v_stats.last_active_date = v_today then
    v_streak := greatest(v_stats.streak, 1);
  elsif v_stats.last_active_date = v_today - 1 then
    v_streak := v_stats.streak + 1;
  else
    v_streak := 1;
  end if;

  update public.student_stats
  set xp = v_xp_after,
      level = public.gamification_global_level(v_xp_after),
      streak = v_streak,
      best_streak = greatest(best_streak, v_streak),
      last_active_date = v_today,
      completed_activities = completed_activities + 1
  where user_id = v_uid;

  -- 9. Evaluasi kesulitan dari 5 jawaban terakhir di mapel ini (GX-2)
  select count(*), count(*) filter (where r.is_correct)
  into v_recent_total, v_recent_correct
  from (
    select pa.is_correct
    from public.practice_answers pa
    join public.practice_attempts pt on pt.id = pa.attempt_id
    where pt.student_id = v_uid and pt.subject_slug = p_subject
    order by pt.created_at desc, pa.created_at desc, pa.id
    limit 5
  ) r;
  v_recent_accuracy := case when v_recent_total = 0 then v_accuracy
                            else round(100.0 * v_recent_correct / v_recent_total)::int end;
  if v_recent_accuracy >= 80 then
    v_action := 'naik'; v_next := 'Hard';
    v_reason := 'Akurasi 5 soal terakhirmu 80% atau lebih, jadi tantangannya dinaikkan.';
  elsif v_recent_accuracy >= 50 then
    v_action := 'tetap'; v_next := 'Medium';
    v_reason := 'Akurasi 5 soal terakhirmu stabil di 50–79%, level tantangan dipertahankan.';
  else
    v_action := 'turun'; v_next := 'Easy';
    v_reason := 'Akurasi 5 soal terakhirmu di bawah 50%, kami turunkan dulu agar fondasinya kuat.';
  end if;

  -- 10. Progres mapel
  select array(select distinct topic from public.practice_answers
               where attempt_id = v_attempt_id and not is_correct order by topic limit 3)
  into v_weak;
  select array(select distinct topic from public.practice_answers
               where attempt_id = v_attempt_id and is_correct order by topic limit 3)
  into v_strong;

  select xp, progress_percent into v_subject_xp_before, v_progress_before
  from public.user_progress where user_id = v_uid and subject_slug = p_subject;
  v_subject_xp_before := coalesce(v_subject_xp_before, 0);
  v_progress_before := coalesce(v_progress_before, 0);
  v_subject_xp_after := v_subject_xp_before + v_xp_total;
  v_progress_after := least(100, v_progress_before + round(v_accuracy / 20.0)::int);

  insert into public.user_progress (
    user_id, subject_slug, xp, progress_percent, current_difficulty, weak_topics, strong_topics, last_activity_at
  ) values (
    v_uid, p_subject, v_subject_xp_after, v_progress_after, v_next, coalesce(v_weak, '{}'), coalesce(v_strong, '{}'), now()
  )
  on conflict (user_id, subject_slug) do update
  set xp = excluded.xp,
      progress_percent = excluded.progress_percent,
      current_difficulty = excluded.current_difficulty,
      weak_topics = case when cardinality(excluded.weak_topics) > 0 then excluded.weak_topics
                         else public.user_progress.weak_topics end,
      strong_topics = case when cardinality(excluded.strong_topics) > 0 then excluded.strong_topics
                           else public.user_progress.strong_topics end,
      last_activity_at = excluded.last_activity_at;

  -- 11. Aktivitas harian
  insert into public.daily_activity (user_id, day, subject_slug, minutes, xp, attempts)
  values (v_uid, v_today, p_subject, v_minutes, v_xp_total, 1)
  on conflict (user_id, day, subject_slug) do update
  set minutes = public.daily_activity.minutes + excluded.minutes,
      xp = public.daily_activity.xp + excluded.xp,
      attempts = public.daily_activity.attempts + 1;

  -- 12. Badge baru
  for v_badge in
    select b.id, b.name from public.badges b
    where not exists (select 1 from public.user_badges ub where ub.user_id = v_uid and ub.badge_id = b.id)
    order by b.sort_order
  loop
    if public.badge_progress(v_uid, v_badge.id) >= 100 then
      insert into public.user_badges (user_id, badge_id) values (v_uid, v_badge.id) on conflict do nothing;
      v_new_badges := v_new_badges || jsonb_build_array(jsonb_build_object('id', v_badge.id, 'name', v_badge.name));
    end if;
  end loop;

  -- 13. Umpan balik per soal (kunci baru dibuka SETELAH disimpan)
  select jsonb_agg(
    jsonb_build_object(
      'questionId', pa.question_id,
      'selected', pa.selected_index,
      'correct', pa.is_correct,
      'correctIndex', q.answer_index,
      'explanation', q.explanation
    ) order by q.sort_order, q.id
  ) into v_answers_out
  from public.practice_answers pa join public.questions q on q.id = pa.question_id
  where pa.attempt_id = v_attempt_id;

  return jsonb_build_object(
    'attemptId', v_attempt_id,
    'accuracy', v_accuracy,
    'correctCount', v_correct,
    'totalCount', v_total,
    'score', v_score,
    'countsForGrade', v_counts_for_grade,
    'xp', jsonb_build_object(
      'completion', v_completion_xp,
      'answer', v_answer_xp,
      'total', v_xp_total,
      'potentialTotal', public.completion_xp(p_activity_type) + v_potential_answer_xp,
      'perDifficulty', v_per
    ),
    'xpBefore', v_xp_before,
    'xpAfter', v_xp_after,
    'levelBefore', public.gamification_global_level(v_xp_before),
    'levelAfter', public.gamification_global_level(v_xp_after),
    'subjectXpBefore', v_subject_xp_before,
    'subjectXpAfter', v_subject_xp_after,
    'subjectLevelBefore', public.gamification_subject_level(v_subject_xp_before),
    'subjectLevelAfter', public.gamification_subject_level(v_subject_xp_after),
    'streak', v_streak,
    'evaluation', jsonb_build_object('action', v_action, 'next', v_next, 'reason', v_reason),
    'newBadges', v_new_badges,
    'answers', coalesce(v_answers_out, '[]'::jsonb)
  );
end;
$$;

-- Menandai materi selesai: XP materi diberikan SEKALI, progres mapel bertambah.
create or replace function public.complete_lesson(p_lesson_id text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_lesson public.lessons%rowtype;
  v_subject text;
  v_inserted int;
  v_xp_before int;
  v_xp_after int;
  v_progress int;
begin
  if v_uid is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  if public.current_role_name() is distinct from 'student' then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  select * into v_lesson from public.lessons where id = p_lesson_id;
  if not found then raise exception 'lesson_not_found' using errcode = 'P0002'; end if;
  if v_lesson.kind <> 'Materi' then raise exception 'not_a_material' using errcode = '22023'; end if;
  select subject_slug into v_subject from public.units where id = v_lesson.unit_id;

  insert into public.student_stats (user_id) values (v_uid) on conflict do nothing;
  perform 1 from public.student_stats where user_id = v_uid for update;

  insert into public.lesson_completions (user_id, lesson_id) values (v_uid, p_lesson_id)
  on conflict do nothing;
  get diagnostics v_inserted = row_count;

  if v_inserted > 0 then
    update public.student_stats
    set xp = xp + v_lesson.xp, level = public.gamification_global_level(xp + v_lesson.xp)
    where user_id = v_uid
    returning xp into v_xp_after;

    insert into public.user_progress (user_id, subject_slug, xp, progress_percent, last_activity_at)
    values (v_uid, v_subject, v_lesson.xp, least(100, 3), now())
    on conflict (user_id, subject_slug) do update
    set xp = public.user_progress.xp + v_lesson.xp,
        progress_percent = least(100, public.user_progress.progress_percent + 3),
        last_activity_at = now();

    if v_lesson.xp > 0 then
      insert into public.xp_events (user_id, subject_slug, kind, amount)
      values (v_uid, v_subject, 'lesson', v_lesson.xp);
    end if;
  else
    select xp into v_xp_after from public.student_stats where user_id = v_uid;
  end if;

  select progress_percent into v_progress from public.user_progress
  where user_id = v_uid and subject_slug = v_subject;

  return jsonb_build_object(
    'lessonId', p_lesson_id,
    'alreadyCompleted', v_inserted = 0,
    'xpAwarded', case when v_inserted > 0 then v_lesson.xp else 0 end,
    'xpTotal', v_xp_after,
    'progress', coalesce(v_progress, 0)
  );
end;
$$;

-- Gabung kelas lewat kode. Atomik terhadap pendaftaran ganda & aturan satu mapel per semester.
create or replace function public.join_class(p_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  c public.classes%rowtype;
  v_teacher text;
begin
  if v_uid is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  if public.current_role_name() is distinct from 'student' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_code is null or char_length(trim(p_code)) < 3 or char_length(p_code) > 40 then
    raise exception 'invalid_code' using errcode = '22023';
  end if;

  select * into c from public.classes where code = upper(trim(p_code));
  if not found then raise exception 'class_not_found' using errcode = 'P0002'; end if;

  if exists (select 1 from public.class_enrollments where class_id = c.id and student_id = v_uid) then
    raise exception 'already_enrolled' using errcode = '23505';
  end if;
  if exists (select 1 from public.class_enrollments
             where student_id = v_uid and subject_slug = c.subject_slug and semester = c.semester) then
    raise exception 'subject_taken' using errcode = '23505';
  end if;

  begin
    insert into public.class_enrollments (class_id, student_id, subject_slug, semester)
    values (c.id, v_uid, c.subject_slug, c.semester);
  exception when unique_violation then
    raise exception 'subject_taken' using errcode = '23505';
  end;

  select full_name into v_teacher from public.profiles where id = c.teacher_id;
  return jsonb_build_object('classId', c.id, 'subjectSlug', c.subject_slug, 'name', c.name, 'teacher', v_teacher);
end;
$$;

create or replace function public.regenerate_parent_code()
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_name text;
  v_code text;
begin
  if v_uid is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  if public.current_role_name() is distinct from 'student' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  select full_name into v_name from public.profiles where id = v_uid;
  v_code := public.generate_parent_code(v_name);
  insert into public.parent_link_codes (student_id, code) values (v_uid, v_code)
  on conflict (student_id) do update set code = excluded.code, created_at = now();
  return v_code;
end;
$$;

-- Orang tua menautkan anak memakai kode dari siswa (KU-8..KU-10).
create or replace function public.link_student_by_code(p_code text)
returns jsonb
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  v_student uuid;
  v_existing uuid;
  v_name text;
begin
  if v_uid is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  if public.current_role_name() is distinct from 'parent' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if p_code is null or char_length(trim(p_code)) < 6 or char_length(p_code) > 40 then
    raise exception 'invalid_code' using errcode = '22023';
  end if;

  select student_id into v_student from public.parent_link_codes where code = upper(trim(p_code));
  if v_student is null then raise exception 'code_not_found' using errcode = 'P0002'; end if;

  select parent_id into v_existing from public.parent_student_links where student_id = v_student;
  if v_existing is not null then
    if v_existing = v_uid then
      raise exception 'already_linked' using errcode = '23505';
    end if;
    raise exception 'student_already_linked' using errcode = '23505';
  end if;

  begin
    insert into public.parent_student_links (parent_id, student_id) values (v_uid, v_student);
  exception when unique_violation then
    raise exception 'student_already_linked' using errcode = '23505';
  end;

  select full_name into v_name from public.profiles where id = v_student;
  return jsonb_build_object('studentId', v_student, 'name', v_name);
end;
$$;

-- Guru: buat kelas baru dengan kode kelas otomatis (KU-1, KU-2).
create or replace function public.generate_class_code(p_name text)
returns text
language plpgsql
volatile
set search_path = public
as $$
declare
  base text := upper(left(regexp_replace(coalesce(p_name, 'KELAS'), '[^A-Za-z0-9]', '', 'g'), 8));
  candidate text;
begin
  if base = '' then base := 'KELAS'; end if;
  loop
    candidate := base || '-' || public.random_code(3);
    exit when not exists (select 1 from public.classes where code = candidate);
  end loop;
  return candidate;
end;
$$;

create or replace function public.create_class(
  p_name text,
  p_subject text,
  p_grade_label text,
  p_weight_latihan int default 20,
  p_weight_kuis int default 30,
  p_weight_ujian int default 50
)
returns public.classes
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
  c public.classes;
begin
  if v_uid is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  if public.current_role_name() is distinct from 'teacher' then
    raise exception 'forbidden' using errcode = '42501';
  end if;
  if not exists (select 1 from public.subjects where slug = p_subject) then
    raise exception 'subject_not_found' using errcode = 'P0002';
  end if;
  if p_weight_latihan + p_weight_kuis + p_weight_ujian <> 100 then
    raise exception 'invalid_weights' using errcode = '22023';
  end if;
  insert into public.classes (teacher_id, subject_slug, name, grade_label, code,
                              weight_latihan, weight_kuis, weight_ujian)
  values (v_uid, p_subject, trim(p_name), trim(p_grade_label), public.generate_class_code(p_name),
          p_weight_latihan, p_weight_kuis, p_weight_ujian)
  returning * into c;
  return c;
end;
$$;

-- Guru: generate ulang kode kelas. Kode lama tidak berlaku untuk pendaftaran baru; siswa lama tetap (KU-3).
create or replace function public.regenerate_class_code(p_class_id uuid)
returns text
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_name text;
  v_code text;
begin
  if auth.uid() is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  select name into v_name from public.classes where id = p_class_id and teacher_id = auth.uid();
  if not found then raise exception 'class_not_found' using errcode = 'P0002'; end if;
  v_code := public.generate_class_code(v_name);
  update public.classes set code = v_code where id = p_class_id;
  return v_code;
end;
$$;

-- Onboarding atomik: profil + pengaturan awal dalam satu transaksi.
create or replace function public.complete_onboarding(p jsonb)
returns void
language plpgsql
volatile
security definer
set search_path = public
as $$
declare
  v_uid uuid := auth.uid();
begin
  if v_uid is null then raise exception 'unauthenticated' using errcode = '28000'; end if;
  if public.current_role_name() is distinct from 'student' then
    raise exception 'forbidden' using errcode = '42501';
  end if;

  update public.profiles
  set full_name = left(coalesce(nullif(trim(p ->> 'name'), ''), full_name), 80),
      school = left(nullif(trim(p ->> 'school'), ''), 120),
      level = p ->> 'level',
      grade = p ->> 'grade',
      goal = left(p ->> 'goal', 80),
      interests = coalesce(array(select jsonb_array_elements_text(p -> 'interests')), '{}'),
      habit = left(p ->> 'habit', 80),
      onboarded = true
  where id = v_uid;

  insert into public.user_settings (user_id, theme, text_size, daily_goal)
  values (v_uid, p ->> 'theme', p ->> 'textSize', (p ->> 'dailyGoal')::int)
  on conflict (user_id) do update
  set theme = excluded.theme, text_size = excluded.text_size, daily_goal = excluded.daily_goal;
end;
$$;

-- Papan peringkat: hanya siswa yang opt-in, memakai alias (nama samaran, GM-6).
create or replace function public.get_leaderboard(p_limit int default 6)
returns jsonb
language sql
stable
security definer
set search_path = public
as $$
  with base as (
    select
      p.id,
      coalesce(p.alias, split_part(p.full_name, ' ', 1)) as name,
      s.xp,
      s.xp - coalesce((select sum(e.amount) from public.xp_events e
                       where e.user_id = p.id and e.created_at >= now() - interval '7 days'), 0) as prev_xp
    from public.profiles p
    join public.student_stats s on s.user_id = p.id
    where p.role = 'student' and (p.leaderboard_opt_in or p.id = auth.uid())
  ),
  ranked as (
    select id, name, xp,
           rank() over (order by xp desc, id) as rnk,
           rank() over (order by prev_xp desc, id) as prev_rnk
    from base
  )
  select coalesce(jsonb_agg(
    jsonb_build_object('rank', rnk, 'name', name, 'xp', xp, 'trend', prev_rnk - rnk, 'me', id = auth.uid())
    order by rnk
  ), '[]'::jsonb)
  from (select * from ranked order by rnk limit greatest(1, least(coalesce(p_limit, 6), 50))) top
$$;


-- Jumlah anggota per kelas (agregat saja; siswa tidak bisa membaca daftar teman sekelas).
create or replace function public.class_member_counts(p_class_ids uuid[])
returns table (class_id uuid, members bigint)
language sql
stable
security definer
set search_path = public
as $$
  select e.class_id, count(*)::bigint
  from public.class_enrollments e
  where e.class_id = any(p_class_ids)
    and (public.is_class_owner(e.class_id) or public.is_enrolled_in(e.class_id))
  group by e.class_id
$$;

-- ---------------------------------------------------------------------
-- 7. Row Level Security
-- ---------------------------------------------------------------------

alter table public.profiles enable row level security;
alter table public.user_settings enable row level security;
alter table public.parent_link_codes enable row level security;
alter table public.parent_student_links enable row level security;
alter table public.subjects enable row level security;
alter table public.units enable row level security;
alter table public.lessons enable row level security;
alter table public.questions enable row level security;
alter table public.badges enable row level security;
alter table public.classes enable row level security;
alter table public.class_enrollments enable row level security;
alter table public.assignments enable row level security;
alter table public.practice_attempts enable row level security;
alter table public.practice_answers enable row level security;
alter table public.user_progress enable row level security;
alter table public.lesson_completions enable row level security;
alter table public.student_stats enable row level security;
alter table public.xp_events enable row level security;
alter table public.daily_activity enable row level security;
alter table public.user_badges enable row level security;

-- Cabut semua hak bawaan lalu berikan seminimal mungkin. Tanpa policy = tanpa akses.
revoke all on all tables in schema public from anon, authenticated;
revoke all on all functions in schema public from public, anon;
revoke all on all sequences in schema public from anon, authenticated;

-- profiles: pengguna hanya boleh mengubah kolom non-sensitif; role & id tidak termasuk.
grant select on public.profiles to authenticated;
grant update (full_name, school, level, grade, goal, interests, habit, alias, leaderboard_opt_in)
  on public.profiles to authenticated;
create policy profiles_select on public.profiles for select to authenticated
  using (public.can_view_profile(id));
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- user_settings: murni milik sendiri.
grant select, insert, update on public.user_settings to authenticated;
create policy user_settings_select on public.user_settings for select to authenticated
  using (user_id = auth.uid());
create policy user_settings_insert on public.user_settings for insert to authenticated
  with check (user_id = auth.uid());
create policy user_settings_update on public.user_settings for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- parent_link_codes: hanya pemilik (siswa) yang bisa melihat; perubahan lewat RPC.
grant select on public.parent_link_codes to authenticated;
create policy parent_link_codes_select on public.parent_link_codes for select to authenticated
  using (student_id = auth.uid());

-- parent_student_links: orang tua & siswa melihat/mencabut tautan miliknya; pembuatan lewat RPC.
grant select, delete on public.parent_student_links to authenticated;
create policy links_select on public.parent_student_links for select to authenticated
  using (parent_id = auth.uid() or student_id = auth.uid());
create policy links_delete on public.parent_student_links for delete to authenticated
  using (parent_id = auth.uid() or student_id = auth.uid());

-- Katalog: terbaca oleh semua pengguna login, tidak bisa diubah dari klien.
grant select on public.subjects, public.units, public.lessons, public.badges to authenticated;
create policy subjects_select on public.subjects for select to authenticated using (true);
create policy units_select on public.units for select to authenticated using (true);
create policy lessons_select on public.lessons for select to authenticated using (true);
create policy badges_select on public.badges for select to authenticated using (true);

-- Daftar mapel (nama/ikon/warna) bersifat publik agar halaman onboarding bisa menampilkannya sebelum akun dibuat.
grant select on public.subjects to anon;
create policy subjects_select_anon on public.subjects for select to anon using (true);

-- questions: TIDAK ada policy & grant untuk klien. Soal dibaca lewat view questions_public (tanpa kunci).
grant select on public.questions_public to authenticated;

-- classes
grant select, update, delete on public.classes to authenticated;
create policy classes_select on public.classes for select to authenticated
  using (
    teacher_id = auth.uid()
    or public.is_enrolled_in(id)
    or exists (select 1 from public.parent_student_links l
               join public.class_enrollments e on e.student_id = l.student_id
               where l.parent_id = auth.uid() and e.class_id = classes.id)
  );
create policy classes_update_owner on public.classes for update to authenticated
  using (teacher_id = auth.uid()) with check (teacher_id = auth.uid());
create policy classes_delete_owner on public.classes for delete to authenticated
  using (teacher_id = auth.uid());

-- class_enrollments
grant select, delete on public.class_enrollments to authenticated;
create policy enrollments_select on public.class_enrollments for select to authenticated
  using (
    student_id = auth.uid()
    or public.is_class_owner(class_id)
    or public.is_parent_of(student_id)
    -- teman sekelas ikut terhitung untuk jumlah anggota hanya lewat agregat server, bukan lewat policy ini
  );
create policy enrollments_delete on public.class_enrollments for delete to authenticated
  using (student_id = auth.uid() or public.is_class_owner(class_id));

-- assignments
grant select, insert, update, delete on public.assignments to authenticated;
create policy assignments_select on public.assignments for select to authenticated
  using (
    public.is_class_owner(class_id)
    or public.is_enrolled_in(class_id)
    or exists (select 1 from public.parent_student_links l
               join public.class_enrollments e on e.student_id = l.student_id
               where l.parent_id = auth.uid() and e.class_id = assignments.class_id)
  );
create policy assignments_insert on public.assignments for insert to authenticated
  with check (public.is_class_owner(class_id));
create policy assignments_update on public.assignments for update to authenticated
  using (public.is_class_owner(class_id)) with check (public.is_class_owner(class_id));
create policy assignments_delete on public.assignments for delete to authenticated
  using (public.is_class_owner(class_id));

-- practice_attempts / practice_answers: siswa baca miliknya, guru baca siswa di kelasnya (per mapel),
-- orang tua baca anaknya. Penulisan HANYA lewat submit_practice_attempt().
grant select on public.practice_attempts, public.practice_answers to authenticated;
create policy attempts_select on public.practice_attempts for select to authenticated
  using (
    student_id = auth.uid()
    or public.is_teacher_of_student(student_id, subject_slug)
    or public.is_parent_of(student_id)
  );
create policy answers_select on public.practice_answers for select to authenticated
  using (exists (select 1 from public.practice_attempts a where a.id = practice_answers.attempt_id));

-- user_progress
grant select on public.user_progress to authenticated;
create policy progress_select on public.user_progress for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_teacher_of_student(user_id, subject_slug)
    or public.is_parent_of(user_id)
  );

-- lesson_completions (penulisan via complete_lesson)
grant select on public.lesson_completions to authenticated;
create policy lesson_completions_select on public.lesson_completions for select to authenticated
  using (user_id = auth.uid());

-- student_stats
grant select on public.student_stats to authenticated;
create policy stats_select on public.student_stats for select to authenticated
  using (user_id = auth.uid() or public.is_teacher_of_student(user_id) or public.is_parent_of(user_id));

-- xp_events: murni milik siswa
grant select on public.xp_events to authenticated;
create policy xp_events_select on public.xp_events for select to authenticated
  using (user_id = auth.uid());

-- daily_activity
grant select on public.daily_activity to authenticated;
create policy daily_select on public.daily_activity for select to authenticated
  using (user_id = auth.uid() or public.is_parent_of(user_id));

-- user_badges
grant select on public.user_badges to authenticated;
create policy user_badges_select on public.user_badges for select to authenticated
  using (user_id = auth.uid() or public.is_parent_of(user_id));

-- Izin eksekusi fungsi: hanya pengguna login (bukan anon).
grant execute on function
  public.current_role_name(), public.is_class_owner(uuid), public.is_enrolled_in(uuid),
  public.is_parent_of(uuid), public.is_teacher_of_student(uuid, text), public.can_view_profile(uuid),
  public.check_answer(text, int), public.badge_progress(uuid, text),
  public.submit_practice_attempt(text, text, jsonb, int), public.complete_lesson(text),
  public.join_class(text), public.regenerate_parent_code(), public.link_student_by_code(text),
  public.create_class(text, text, text, int, int, int), public.regenerate_class_code(uuid),
  public.complete_onboarding(jsonb), public.get_leaderboard(int), public.class_member_counts(uuid[]),
  public.gamification_global_level(int), public.gamification_subject_level(int),
  public.today_wib(), public.current_semester()
to authenticated;

-- service_role (server/seed/script) tetap punya akses penuh.
grant all on all tables in schema public to service_role;
grant execute on all functions in schema public to service_role;
