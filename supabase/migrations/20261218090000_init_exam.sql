-- 정처기 기출노트 저장 구조
-- 로그인은 앱의 쿠키 세션(정해 둔 계정만)을 쓰고, 모든 읽기 · 쓰기는 Nuxt 서버가 DB 접속 정보(postgres 역할)로 한다.
-- 그래서 정책을 두지 않고 RLS 를 켜 anon · authenticated 의 직접 접근(Supabase REST)을 모두 막는다. postgres 역할은 RLS 를 거치지 않는다.

-- 로그인 계정 — 처음 로그인할 때 설정값(NUXT_AUTH_USERS)에서 만든다. 비밀번호를 바꾸면 이 표의 값을 쓴다
create table if not exists public.exam_accounts (
  username text primary key,
  password_hash text not null,
  role text not null default 'user' check (role in ('admin', 'user')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 시험지 — 필기 기출 회차 · 직접 만든 연습문제(필기 · 실기)
create table if not exists public.exam_sets (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('written', 'practical')),
  category text not null default 'past' check (category in ('past', 'practice')),
  title text not null,
  year int,
  round int,
  exam_date date,
  syllabus text not null default '2020' check (syllabus in ('old', '2020', '2027')),
  subjects text[] not null default '{}',
  time_limit_min int not null default 150,
  source_key text unique,
  source_note text not null default '',
  sort int not null default 0,
  is_open boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 문항 — 객관식은 choices + answer(번호, 모두 정답이면 여러 개), 실기 주관식은 answer_text(인정 답안 여러 개)
-- 문제 · 보기 HTML 안의 그림은 {{img}}/<경로> 로 적고, 서버가 보낼 때 그림 주소로 바꾼다
create table if not exists public.exam_questions (
  id uuid primary key default gen_random_uuid(),
  set_id uuid not null references public.exam_sets(id) on delete cascade,
  no int not null,
  subject_no int not null default 1,
  subject text not null default '',
  qtype text not null default 'choice' check (qtype in ('choice', 'short')),
  body text not null,
  choices text[] not null default '{}',
  answer int[] not null default '{}',
  answer_text text[] not null default '{}',
  explanation text not null default '',
  explanation_source text not null default '',
  sources text[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (set_id, no)
);

create index if not exists exam_questions_subject_idx on public.exam_questions (subject);

-- 문제 그림 — 기출 그림과 관리자가 올린 그림. 경로는 {{img}} 뒤에 붙는 값
create table if not exists public.exam_images (
  path text primary key,
  mime text not null,
  bytes bytea not null,
  size int not null,
  created_at timestamptz not null default now()
);

-- 응시 — 회차 그대로 · 2027 기준 모의고사 · 과목별 · 랜덤 · 오답 다시 풀기 · 같은 문제 다시 풀기 모두 문항 id 목록을 들고 있다
create table if not exists public.exam_attempts (
  id uuid primary key default gen_random_uuid(),
  owner text not null,
  set_id uuid references public.exam_sets(id) on delete set null,
  title text not null,
  kind text not null default 'written' check (kind in ('written', 'practical')),
  mode text not null default 'real' check (mode in ('real', 'practice')),
  source text not null default 'set' check (source in ('set', 'mock2027', 'subject', 'random', 'wrong', 'retry')),
  full_exam boolean not null default false,
  status text not null default 'doing' check (status in ('doing', 'done')),
  question_ids uuid[] not null default '{}',
  subjects text[] not null default '{}',
  answers jsonb not null default '{}'::jsonb,
  flags uuid[] not null default '{}',
  self_marks jsonb not null default '{}'::jsonb,
  time_limit_sec int not null default 0,
  elapsed_sec int not null default 0,
  current_no int not null default 1,
  score numeric(5, 1),
  correct_count int,
  total_count int,
  subject_scores jsonb,
  passed boolean,
  started_at timestamptz not null default now(),
  finished_at timestamptz,
  updated_at timestamptz not null default now()
);

create index if not exists exam_attempts_owner_idx on public.exam_attempts (owner, started_at desc);
create index if not exists exam_attempts_owner_set_idx on public.exam_attempts (owner, set_id, status);

-- 오답노트 — 틀리면 담기고, 다시 풀어 맞히면 resolved(다시 맞힘)
create table if not exists public.exam_wrong_notes (
  owner text not null,
  question_id uuid not null references public.exam_questions(id) on delete cascade,
  wrong_count int not null default 1,
  right_count int not null default 0,
  last_answer jsonb,
  resolved boolean not null default false,
  memo text not null default '',
  last_wrong_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (owner, question_id)
);

create index if not exists exam_wrong_notes_owner_idx on public.exam_wrong_notes (owner, resolved, last_wrong_at desc);

alter table public.exam_accounts enable row level security;
alter table public.exam_sets enable row level security;
alter table public.exam_questions enable row level security;
alter table public.exam_images enable row level security;
alter table public.exam_attempts enable row level security;
alter table public.exam_wrong_notes enable row level security;
