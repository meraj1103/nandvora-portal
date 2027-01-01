-- ============================================================================
-- NANDVORA Internal Company Management Portal (PRD v1.2)
-- Initial PostgreSQL / Supabase Schema + Row Level Security (RLS)
-- ============================================================================
-- Run this migration inside Supabase SQL Editor once your project is created.
-- Public signup MUST be disabled in Supabase Auth -> Providers -> Email.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- ENUMS
-- ----------------------------------------------------------------------------
create type public.role_key as enum (
  'founder',
  'management',
  'team_leader',
  'team_member',
  'intern'
);

create type public.employee_status as enum ('Active', 'Invited', 'Inactive');
create type public.approval_status as enum ('Pending', 'Approved', 'Rejected');
create type public.request_classification as enum ('Routine', 'Major');
create type public.task_status as enum ('To Do', 'In Progress', 'In Review', 'Completed');
create type public.doc_access_level as enum ('All Staff', 'Team Leaders+', 'Management+', 'Founder Only');
create type public.storage_source as enum ('Portal Private', 'Google Drive Link');

-- ----------------------------------------------------------------------------
-- 1. COMPANY SETTINGS (Shared Theme & Policies)
-- ----------------------------------------------------------------------------
create table public.company_settings (
  id text primary key default 'default',
  company_name text not null default 'NANDVORA',
  active_theme text not null default 'espresso',
  updated_by uuid,
  updated_at timestamptz not null default now()
);

insert into public.company_settings (id, company_name, active_theme)
values ('default', 'NANDVORA', 'espresso')
on conflict (id) do nothing;

-- ----------------------------------------------------------------------------
-- 2. TEAMS & EMPLOYEES (Permanent NVD-MONTH-YEAR-NAME IDs)
-- ----------------------------------------------------------------------------
create table public.teams (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  focus text not null default '',
  leader_id uuid,
  created_at timestamptz not null default now()
);

create table public.employees (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid unique references auth.users(id) on delete set null,
  employee_id text unique not null, -- Permanent: NVD-MONTH-YEAR-NAME(-01)
  name text not null,
  email text unique not null,
  role public.role_key not null,
  designation text not null,
  team_id uuid references public.teams(id) on delete set null,
  reporting_manager_id uuid references public.employees(id) on delete set null,
  status public.employee_status not null default 'Invited',
  joined_date date not null default current_date,
  phone text,
  location text,
  created_by uuid references public.employees(id) on delete set null,
  created_at timestamptz not null default now()
);

alter table public.teams
  add constraint teams_leader_fk
  foreign key (leader_id) references public.employees(id) on delete set null;

-- Single-use invitation links (no manual temporary passwords)
create table public.employee_invitations (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  token_hash text unique not null,
  expires_at timestamptz not null,
  used_at timestamptz,
  created_by uuid references public.employees(id) on delete set null,
  created_at timestamptz not null default now()
);

-- Strict single active session per employee
create table public.login_sessions (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  session_token_hash text unique not null,
  device_label text,
  is_active boolean not null default true,
  started_at timestamptz not null default now(),
  revoked_at timestamptz,
  revoked_by uuid references public.employees(id) on delete set null
);

-- Only ONE active session row per employee allowed
create unique index one_active_session_per_employee
  on public.login_sessions (employee_id)
  where is_active = true;

-- ----------------------------------------------------------------------------
-- 3. PROJECTS & TASKS (Dynamic Overdue label; status never auto-changes)
-- ----------------------------------------------------------------------------
create table public.projects (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  name text not null,
  description text not null default '',
  objectives text[] not null default '{}',
  owner_id uuid references public.employees(id) on delete set null,
  leader_id uuid references public.employees(id) on delete set null,
  team_id uuid references public.teams(id) on delete set null,
  status text not null default 'Active',
  start_date date not null default current_date,
  target_date date not null,
  created_at timestamptz not null default now()
);

create table public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  primary key (project_id, employee_id)
);

create table public.tasks (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null references public.projects(id) on delete cascade,
  title text not null,
  description text not null default '',
  assignee_id uuid references public.employees(id) on delete set null,
  assigner_id uuid references public.employees(id) on delete set null,
  priority text not null default 'Medium',
  status public.task_status not null default 'To Do',
  deadline date not null,
  progress int not null default 0 check (progress between 0 and 100),
  submission_note text,
  submitted_at timestamptz,
  created_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 4. LEARNING CENTRE (3-Tab LMS + Weekly Reports for Founder)
-- ----------------------------------------------------------------------------
create table public.courses (
  id uuid primary key default gen_random_uuid(),
  code text unique not null,
  title text not null,
  category text not null,
  instructor_id uuid references public.employees(id) on delete set null,
  duration text not null default '',
  description text not null default '',
  objectives text[] not null default '{}',
  prerequisites text[] not null default '{}',
  outcomes text[] not null default '{}',
  status text not null default 'Published',
  start_date date,
  end_date date,
  created_at timestamptz not null default now()
);

create table public.course_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  position int not null,
  title text not null,
  summary text not null default '',
  created_at timestamptz not null default now()
);

create table public.course_resources (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.course_modules(id) on delete cascade,
  position int not null default 1,
  title text not null,
  type text not null,
  duration_or_size text not null default '',
  summary text not null default '',
  storage_path text,
  external_url text,
  created_at timestamptz not null default now()
);

create table public.course_enrolments (
  course_id uuid not null references public.courses(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  enrolled_at timestamptz not null default now(),
  primary key (course_id, employee_id)
);

create table public.course_progress (
  employee_id uuid not null references public.employees(id) on delete cascade,
  resource_id uuid not null references public.course_resources(id) on delete cascade,
  completed_at timestamptz not null default now(),
  primary key (employee_id, resource_id)
);

create table public.assignments (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.courses(id) on delete cascade,
  title text not null,
  module_ref text not null default 'Module 1',
  description text not null default '',
  instructions text[] not null default '{}',
  due_date date not null,
  max_marks int not null default 25,
  created_at timestamptz not null default now()
);

create table public.assignment_submissions (
  id uuid primary key default gen_random_uuid(),
  assignment_id uuid not null references public.assignments(id) on delete cascade,
  employee_id uuid not null references public.employees(id) on delete cascade,
  storage_path text,
  submission_note text,
  status text not null default 'Submitted',
  awarded_marks int,
  feedback text,
  submitted_at timestamptz not null default now(),
  evaluated_by uuid references public.employees(id) on delete set null
);

create table public.weekly_learning_reports (
  id uuid primary key default gen_random_uuid(),
  week_label text not null,
  summary text not null,
  completion_avg int not null check (completion_avg between 0 and 100),
  active_learners int not null default 0,
  flagged_items text,
  storage_path text,
  file_name text not null,
  uploaded_by uuid references public.employees(id) on delete set null,
  uploaded_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 5. APPROVAL CENTRE & POLICIES (Strictly 3 Statuses, No Self-Approval)
-- ----------------------------------------------------------------------------
create table public.approval_policies (
  id uuid primary key default gen_random_uuid(),
  category text unique not null,
  routine_approver text not null,
  major_approver text not null,
  backup_approver_id uuid references public.employees(id) on delete set null,
  delegated_to_management boolean not null default false,
  notes text not null default ''
);

create table public.approval_requests (
  id uuid primary key default gen_random_uuid(),
  request_code text unique not null,
  title text not null,
  category text not null,
  classification public.request_classification not null default 'Routine',
  requester_id uuid not null references public.employees(id) on delete cascade,
  target_employee_id uuid references public.employees(id) on delete set null,
  assigned_approver_role public.role_key not null,
  acted_by uuid references public.employees(id) on delete set null,
  acted_authority text,
  reason text not null,
  details text not null default '',
  status public.approval_status not null default 'Pending',
  decision_note text,
  created_at timestamptz not null default now(),
  decided_at timestamptz,
  constraint prevent_self_approval check (acted_by is null or acted_by <> requester_id)
);

-- ----------------------------------------------------------------------------
-- 6. HYBRID DOCUMENTS WITH VERSION HISTORY
-- ----------------------------------------------------------------------------
create table public.documents (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null,
  access_level public.doc_access_level not null default 'All Staff',
  current_version text not null default 'v1.0',
  file_type text not null,
  file_size text not null default '',
  storage_source public.storage_source not null default 'Portal Private',
  storage_path text,
  external_url text,
  updated_by uuid references public.employees(id) on delete set null,
  updated_at timestamptz not null default now()
);

create table public.document_versions (
  id uuid primary key default gen_random_uuid(),
  document_id uuid not null references public.documents(id) on delete cascade,
  version text not null,
  storage_path text,
  file_size text not null default '',
  change_note text not null default '',
  updated_by uuid references public.employees(id) on delete set null,
  updated_at timestamptz not null default now()
);

-- ----------------------------------------------------------------------------
-- 7. FINANCE, OPERATIONS, NOTIFICATIONS & IMMUTABLE AUDIT LOGS
-- ----------------------------------------------------------------------------
create table public.finance_records (
  id uuid primary key default gen_random_uuid(),
  reference text unique not null,
  employee_id uuid references public.employees(id) on delete set null,
  category text not null,
  description text not null,
  amount numeric(12, 2) not null,
  currency text not null default 'INR',
  period text not null,
  status text not null default 'Pending',
  record_date date not null default current_date
);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.employees(id) on delete cascade,
  title text not null,
  message text not null,
  category text not null,
  href text not null default '/',
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  body text not null,
  scope text not null default 'Company-wide',
  author_id uuid references public.employees(id) on delete set null,
  pinned boolean not null default false,
  created_at timestamptz not null default now()
);

create table public.meetings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  meeting_date date not null,
  meeting_time text not null,
  mode text not null,
  organizer_id uuid references public.employees(id) on delete set null,
  agenda text[] not null default '{}',
  decisions text[] not null default '{}',
  action_items text[] not null default '{}',
  created_at timestamptz not null default now()
);

create table public.attendance (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  attendance_date date not null default current_date,
  status text not null,
  check_in text,
  note text,
  unique (employee_id, attendance_date)
);

create table public.performance_records (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  period text not null,
  task_completion int not null check (task_completion between 0 and 100),
  quality int not null check (quality between 0 and 100),
  timeliness int not null check (timeliness between 0 and 100),
  learning int not null check (learning between 0 and 100),
  reviewer_note text not null default ''
);

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.employees(id) on delete set null,
  actor_role public.role_key,
  action text not null,
  module text not null,
  target text not null,
  detail text not null,
  created_at timestamptz not null default now()
);

-- ============================================================================
-- HELPER FUNCTIONS FOR RLS
-- ============================================================================
create or replace function public.current_employee_id()
returns uuid language sql stable security definer as $$
  select id from public.employees where auth_user_id = auth.uid() and status = 'Active' limit 1;
$$;

create or replace function public.current_employee_role()
returns public.role_key language sql stable security definer as $$
  select role from public.employees where auth_user_id = auth.uid() and status = 'Active' limit 1;
$$;

-- ============================================================================
-- ENABLE ROW LEVEL SECURITY (RLS) ON ALL TABLES
-- ============================================================================
alter table public.company_settings enable row level security;
alter table public.teams enable row level security;
alter table public.employees enable row level security;
alter table public.employee_invitations enable row level security;
alter table public.login_sessions enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.tasks enable row level security;
alter table public.courses enable row level security;
alter table public.course_modules enable row level security;
alter table public.course_resources enable row level security;
alter table public.course_enrolments enable row level security;
alter table public.course_progress enable row level security;
alter table public.assignments enable row level security;
alter table public.assignment_submissions enable row level security;
alter table public.weekly_learning_reports enable row level security;
alter table public.approval_policies enable row level security;
alter table public.approval_requests enable row level security;
alter table public.documents enable row level security;
alter table public.document_versions enable row level security;
alter table public.finance_records enable row level security;
alter table public.notifications enable row level security;
alter table public.announcements enable row level security;
alter table public.meetings enable row level security;
alter table public.attendance enable row level security;
alter table public.performance_records enable row level security;
alter table public.audit_logs enable row level security;

-- Company settings: all active users can read theme; Founder/Management update
create policy "Active users read settings" on public.company_settings
  for select using (public.current_employee_id() is not null);
create policy "Leadership update settings" on public.company_settings
  for update using (public.current_employee_role() in ('founder', 'management'));

-- Employees: active staff can view directory; Founder/Management create
create policy "Active users read employees" on public.employees
  for select using (public.current_employee_id() is not null);
create policy "Leadership insert employees" on public.employees
  for insert with check (public.current_employee_role() in ('founder', 'management'));

-- Finance: Founder/Management see all; others see ONLY their own records
create policy "Finance scoped read" on public.finance_records
  for select using (
    public.current_employee_role() in ('founder', 'management')
    or employee_id = public.current_employee_id()
  );

-- Learning progress: restricted from Founder routine view per PRD v1.2 Section 10.4
create policy "Learning progress scoped read" on public.course_progress
  for select using (
    employee_id = public.current_employee_id()
    or public.current_employee_role() in ('team_leader', 'management')
  );

-- Weekly Learning Reports: Founder & Management read; Management uploads
create policy "Weekly reports read" on public.weekly_learning_reports
  for select using (public.current_employee_role() in ('founder', 'management'));
create policy "Weekly reports insert" on public.weekly_learning_reports
  for insert with check (public.current_employee_role() = 'management');

-- Notifications: recipient only
create policy "Own notifications read" on public.notifications
  for select using (recipient_id = public.current_employee_id());

-- Audit logs: Founder & Management only (no delete/update allowed)
create policy "Audit read leadership" on public.audit_logs
  for select using (public.current_employee_role() in ('founder', 'management'));

-- Documents: enforced by access_level
create policy "Documents scoped read" on public.documents
  for select using (
    public.current_employee_role() = 'founder'
    or (access_level = 'All Staff' and public.current_employee_id() is not null)
    or (access_level = 'Team Leaders+' and public.current_employee_role() in ('team_leader', 'management'))
    or (access_level = 'Management+' and public.current_employee_role() = 'management')
  );

-- Invitations & sessions: service role only via server API routes (default deny)
-- Storage buckets (create private bucket named 'nandvora-private' in Supabase dashboard):
--   Active employees only; offboarded (status = 'Inactive') immediately lose access
--   because current_employee_id() returns NULL for Inactive users!

-- ----------------------------------------------------------------------------
-- 8. INTERNAL CHAT (Global + Strict 1-on-1 Private Channels)
-- ----------------------------------------------------------------------------
create table public.chat_messages (
  id uuid primary key default gen_random_uuid(),
  channel_type text not null check (channel_type in ('global', 'private')),
  sender_id uuid not null references public.employees(id) on delete cascade,
  recipient_id uuid references public.employees(id) on delete cascade,
  body text not null check (char_length(trim(body)) > 0),
  created_at timestamptz not null default now(),
  constraint private_requires_recipient check (
    (channel_type = 'global' and recipient_id is null)
    or (channel_type = 'private' and recipient_id is not null and recipient_id <> sender_id)
  )
);

alter table public.chat_messages enable row level security;

create policy "Chat read global or own private" on public.chat_messages
  for select using (
    (channel_type = 'global' and public.current_employee_id() is not null)
    or (
      channel_type = 'private'
      and (
        sender_id = public.current_employee_id()
        or recipient_id = public.current_employee_id()
      )
    )
  );

create policy "Chat insert as self" on public.chat_messages
  for insert with check (sender_id = public.current_employee_id());

create policy "Chat delete own or founder global" on public.chat_messages
  for delete using (
    sender_id = public.current_employee_id()
    or (channel_type = 'global' and public.current_employee_role() = 'founder')
  );
