/** Synthetic data for marketing screenshots. Nothing here is a real repo. */

const MIN = 60_000
const HOUR = 60 * MIN
const DAY = 24 * HOUR
export const NOW = Date.now()

export const HOME = '/Users/dev'

export const WORKSPACES = [
  { id: '__home__', name: 'Home', created_at: NOW - 90 * DAY, sort_order: -1 },
  { id: 'w-acme', name: 'Acme', created_at: NOW - 80 * DAY, sort_order: 0 },
  { id: 'w-oss', name: 'Open Source', created_at: NOW - 60 * DAY, sort_order: 1 },
  { id: 'w-me', name: 'Personal', created_at: NOW - 40 * DAY, sort_order: 2 },
]

const projectRow = (
  id: string,
  workspace_id: string,
  name: string,
  sort_order: number,
  extra: Record<string, unknown> = {},
) => ({
  id,
  workspace_id,
  path: `${HOME}/code/${name}`,
  name,
  created_at: NOW - 70 * DAY,
  sort_order,
  project_type: 'git_repo',
  child_repos: null,
  notification_sound: null,
  last_active_quest_id: null,
  setup_command: null,
  review_template: null,
  default_profile_id: null,
  default_context_projects: null,
  journal_path: null,
  complete_on_merge: 0,
  starred: 0,
  ...extra,
})

export const PROJECTS = [
  {
    ...projectRow('__home__', '__home__', 'Home', 0),
    path: HOME,
    project_type: 'directory',
  },
  projectRow('p-api', 'w-acme', 'api-gateway', 0, {
    last_active_quest_id: 'q-rate-limit',
    starred: 1,
  }),
  projectRow('p-web', 'w-acme', 'web-dashboard', 1, { starred: 1 }),
  projectRow('p-mobile', 'w-acme', 'mobile-app', 2),
  projectRow('p-infra', 'w-acme', 'infra', 3),
  projectRow('p-sq', 'w-oss', 'sidequest', 0, { starred: 1 }),
  projectRow('p-docs', 'w-oss', 'get-sidequest', 1),
  projectRow('p-dot', 'w-me', 'dotfiles', 0),
  projectRow('p-bot', 'w-me', 'recipe-bot', 1),
]

type QuestSpec = {
  id: string
  project_id: string
  title: string
  type?: 'research' | 'changes' | 'review'
  status?: 'backlog' | 'active' | 'archived'
  branch?: string
  activeFor?: number
  quietFor?: number
  needs_attention?: boolean
  attention_reason?: string
  pr_number?: number | null
  supervisor_id?: string | null
  sort_order?: number
  description?: string
  completedAgo?: number
  model_override?: string | null
  effort_override?: string | null
  agent_id?: string
}

const questRow = (s: QuestSpec, i: number) => {
  const type = s.type ?? 'changes'
  const status = s.status ?? 'backlog'
  const activated = status === 'active' ? NOW - (s.activeFor ?? HOUR) : null
  const updated = NOW - (s.quietFor ?? s.activeFor ?? 2 * HOUR)
  return {
    id: s.id,
    project_id: s.project_id,
    title: s.title,
    description: s.description ?? s.title,
    type,
    status,
    worktree_path:
      type === 'research' || status === 'backlog'
        ? null
        : `${HOME}/.sidequest/worktrees/${s.id}`,
    branch_name: type === 'research' || status === 'backlog' ? null : s.branch ?? `sidequest/${s.id}`,
    base_branch: 'main',
    pr_number: s.pr_number ?? null,
    pinned_pr_number: null,
    plan_mode: 0,
    agent_id: s.agent_id ?? 'claude-code',
    token_budget: null,
    created_at: NOW - 3 * DAY - i * HOUR,
    updated_at: updated,
    activated_at: activated,
    needs_attention: s.needs_attention ? 1 : 0,
    // A waiting quest went quiet when it asked.
    attention_at: s.needs_attention ? updated : null,
    attention_reason: s.attention_reason ?? null,
    sort_order: s.sort_order ?? i,
    completed_at: status === 'archived' ? NOW - (s.completedAgo ?? 3 * HOUR) : null,
    spawned_by_recurring_id: null,
    supervisor_id: s.supervisor_id ?? null,
    supervisor_sort_order: null,
    context_projects: null,
    model_override: s.model_override ?? null,
    effort_override: s.effort_override ?? null,
    profile_id: null,
    journal_enabled: 1,
    journal_status: null,
    cached_session_stats: null,
    remote_id: null,
    remote_name: null,
    remote_dir: null,
    remote_state: null,
    remote_message: null,
    supervisor_hold: 0,
    model_refused: 0,
  }
}

const SPECS: QuestSpec[] = [
  // api-gateway — the selected project
  {
    id: 'q-rate-limit',
    project_id: 'p-api',
    title: 'Add rate limiting to the /orders endpoint',
    branch: 'feat/orders-rate-limit',
    status: 'active',
    activeFor: 58 * MIN,
    quietFor: 2 * MIN,
    pr_number: null,
    sort_order: 0,
    description:
      'Add a token-bucket rate limiter to POST /orders. Per-API-key limits, configurable via env, 429 with Retry-After. Cover with integration tests.',
  },
  {
    id: 'q-jwt',
    project_id: 'p-api',
    title: 'Migrate auth middleware to JWT v2 claims',
    branch: 'feat/jwt-v2-claims',
    status: 'active',
    activeFor: 3 * HOUR,
    quietFor: 4 * MIN,
    supervisor_id: 's-platform',
    sort_order: 1,
  },
  {
    id: 'q-flaky',
    project_id: 'p-api',
    title: 'Fix flaky checkout integration test',
    branch: 'fix/checkout-flake',
    status: 'active',
    activeFor: 42 * MIN,
    quietFor: 11 * MIN,
    needs_attention: true,
    sort_order: 2,
  },
  {
    id: 'q-p99',
    project_id: 'p-api',
    title: 'Why is /search p99 latency 3x higher since Tuesday?',
    type: 'research',
    status: 'active',
    activeFor: 25 * MIN,
    quietFor: 25 * MIN,
    sort_order: 3,
  },
  {
    id: 'q-review-212',
    project_id: 'p-api',
    title: 'Review PR #212: idempotency keys for webhooks',
    type: 'review',
    branch: 'feat/webhook-idempotency',
    status: 'active',
    activeFor: 15 * MIN,
    quietFor: 1 * MIN,
    pr_number: 212,
    supervisor_id: 's-platform',
    sort_order: 4,
  },
  {
    id: 'q-pg',
    project_id: 'p-api',
    title: 'Upgrade the Postgres driver to v9 and fix deprecations',
    sort_order: 0,
    supervisor_id: 's-platform',
  },
  {
    id: 'q-otel',
    project_id: 'p-api',
    title: 'Add OpenTelemetry tracing to the worker queue',
    sort_order: 1,
    supervisor_id: 's-platform',
  },
  {
    id: 'q-adr',
    project_id: 'p-api',
    title: 'Write an ADR for the event-sourcing rollout',
    type: 'research',
    sort_order: 2,
  },
  {
    id: 'q-retry',
    project_id: 'p-api',
    title: 'Dedupe retry logic across the three HTTP clients',
    sort_order: 3,
  },
  {
    id: 'q-done-1',
    project_id: 'p-api',
    title: 'Bump Node to 22 in CI and Dockerfiles',
    status: 'archived',
    completedAgo: 40 * MIN,
  },
  {
    id: 'q-done-2',
    project_id: 'p-api',
    title: 'Return 404 instead of 500 for unknown order ids',
    status: 'archived',
    completedAgo: 2 * HOUR,
  },
  {
    id: 'q-done-3',
    project_id: 'p-api',
    title: 'Audit error handling in the payments client',
    type: 'research',
    status: 'archived',
    completedAgo: 5 * HOUR,
  },
  // web-dashboard
  {
    id: 'q-web-1',
    project_id: 'p-web',
    title: 'Dark mode for the billing pages',
    status: 'active',
    activeFor: 2 * HOUR,
    quietFor: 3 * MIN,
    branch: 'feat/billing-dark-mode',
  },
  {
    id: 'q-web-2',
    project_id: 'p-web',
    title: 'Replace moment with date-fns',
    status: 'active',
    activeFor: 4 * DAY,
    quietFor: 3 * DAY + 2 * HOUR,
    branch: 'chore/date-fns',
    supervisor_id: 's-platform',
  },
  { id: 'q-web-3', project_id: 'p-web', title: 'Virtualize the audit log table' },
  { id: 'q-web-4', project_id: 'p-web', title: 'Keyboard navigation for the command menu' },
  // mobile-app
  {
    id: 'q-mob-1',
    project_id: 'p-mobile',
    title: 'Offline queue for order submissions',
    status: 'active',
    activeFor: 90 * MIN,
    quietFor: 6 * MIN,
    needs_attention: true,
    branch: 'feat/offline-queue',
    supervisor_id: 's-mobile',
  },
  { id: 'q-mob-2', project_id: 'p-mobile', title: 'Crash on rotate in the scanner screen', supervisor_id: 's-mobile' },
  // infra
  { id: 'q-infra-1', project_id: 'p-infra', title: 'Terraform module for the new staging VPC' },
  // sidequest
  {
    id: 'q-sq-1',
    project_id: 'p-sq',
    title: 'Supervisor board: show where a dragged quest will land',
    status: 'active',
    activeFor: 30 * MIN,
    quietFor: 14 * MIN,
    needs_attention: true,
    attention_reason: 'Working with no new output for 10 min: "Bash(cargo test)"',
    branch: 'fix/drop-indicator',
  },
  { id: 'q-sq-2', project_id: 'p-sq', title: 'Windows build spike', type: 'research' },
  // get-sidequest
  {
    id: 'q-docs-1',
    project_id: 'p-docs',
    title: 'Refresh docs and screenshots for v0.74',
    status: 'active',
    activeFor: 20 * MIN,
    quietFor: 20 * MIN,
    branch: 'docs/v0.74-refresh',
  },
  // dotfiles
  { id: 'q-dot-1', project_id: 'p-dot', title: 'Port tmux config to the new status line', supervisor_id: 's-nightly' },
  // recipe-bot
  {
    id: 'q-bot-1',
    project_id: 'p-bot',
    title: 'Scale ingredient quantities by servings',
    status: 'active',
    activeFor: 2 * DAY,
    quietFor: 26 * HOUR,
    branch: 'feat/servings',
  },
  // home
  {
    id: 'q-home-1',
    project_id: '__home__',
    title: 'Which of my repos still pin Node 18?',
    type: 'research',
    status: 'active',
    activeFor: 10 * MIN,
    quietFor: 10 * MIN,
  },
]

export const QUESTS = SPECS.map(questRow)

const supervisorRow = (
  id: string,
  name: string,
  appearance: string,
  extra: Record<string, unknown> = {},
) => ({
  id,
  name,
  appearance,
  enabled: 0,
  auto_answer_enabled: 1,
  auto_start_enabled: 1,
  pull_backlog_enabled: 1,
  active_quest_ceiling: 1,
  extended_prompt_enabled: 0,
  extended_prompt: '',
  close_quest_enabled: 0,
  close_quest_prompt: '',
  supervisor_id: null,
  agent_id: 'claude-code',
  model: 'auto',
  profile_id: null,
  created_at: NOW - 20 * DAY,
  updated_at: NOW - DAY,
  ...extra,
})

export const SUPERVISORS = [
  supervisorRow('s-platform', 'Platform', 'questkeeper', {
    enabled: 1,
    active_quest_ceiling: 3,
    close_quest_enabled: 1,
    close_quest_prompt:
      'A PR exists for the branch, CI is green, and the PR description summarizes the change.',
  }),
  supervisorRow('s-mobile', 'Mobile', 'rain-frog', {
    enabled: 1,
    active_quest_ceiling: 2,
    supervisor_id: 's-platform',
    created_at: NOW - 15 * DAY,
  }),
  supervisorRow('s-nightly', 'Nightly chores', 'astral-owl', {
    supervisor_id: 's-platform',
    model: 'sonnet',
    created_at: NOW - 10 * DAY,
  }),
  supervisorRow('s-docs', 'Docs desk', 'rose-moth', {
    created_at: NOW - 6 * DAY,
  }),
  supervisorRow('s-release', 'Release train', 'jade-dragon', {
    close_quest_enabled: 1,
    created_at: NOW - 4 * DAY,
  }),
]

/** Sessions the app believes are alive, one per active quest. */
export const SESSIONS = QUESTS.filter((q) => q.status === 'active').map((q) => ({
  id: `sq-${q.id}`,
  quest_id: q.id,
  working_dir: q.worktree_path ?? PROJECTS.find((p) => p.id === q.project_id)?.path ?? HOME,
  started_at: q.activated_at ?? NOW,
  is_new: false,
}))

/** Quests whose agent is busy right now (drives the Working/Idle label). */
export const WORKING = new Set([
  'q-rate-limit',
  'q-jwt',
  'q-review-212',
  'q-web-1',
  'q-sq-1',
])

/** What each waiting quest asks (`quest_question`); a stall's reason is shown instead. */
export const QUESTIONS: Record<string, string> = {
  'q-flaky':
    'The flake is a race: `checkout.test.ts` reads the order before the payment webhook commits it.\n\nShould I wait for the webhook, or stub the payment client?',
  'q-mob-1':
    'Where should queued orders live while offline?\n1. SQLite (survives app updates)\n2. MMKV (faster, simpler)\n3. Type something',
}

export const DIFF_STATS: Record<string, { additions: number; deletions: number }> = {
  'q-rate-limit': { additions: 412, deletions: 38 },
  'q-jwt': { additions: 1240, deletions: 655 },
  'q-flaky': { additions: 27, deletions: 9 },
  'q-review-212': { additions: 0, deletions: 0 },
  'q-web-1': { additions: 318, deletions: 120 },
  'q-web-2': { additions: 2210, deletions: 2984 },
  'q-mob-1': { additions: 540, deletions: 61 },
  'q-sq-1': { additions: 96, deletions: 14 },
  'q-docs-1': { additions: 1830, deletions: 402 },
  'q-bot-1': { additions: 142, deletions: 20 },
}

export const GITHUB_LINKS = {
  branch_prs: {
    'q-jwt': {
      number: 218,
      state: 'OPEN',
      is_draft: false,
      is_archived: false,
      checks: 'SUCCESS',
      review_decision: 'APPROVED',
      title: 'Migrate auth middleware to JWT v2 claims',
      url: 'https://github.com/acme/api-gateway/pull/218',
    },
    'q-web-2': {
      number: 77,
      state: 'OPEN',
      is_draft: true,
      is_archived: false,
      checks: null,
      review_decision: null,
      title: 'Replace moment with date-fns',
      url: 'https://github.com/acme/web-dashboard/pull/77',
    },
  },
  numbered_prs: {
    '212': {
      number: 212,
      state: 'OPEN',
      is_draft: false,
      is_archived: false,
      checks: 'PENDING',
      review_decision: null,
      title: 'Idempotency keys for webhooks',
      url: 'https://github.com/acme/api-gateway/pull/212',
    },
  },
  issues: {
    '191': {
      number: 191,
      state: 'OPEN',
      title: 'Checkout integration test is flaky on CI',
      url: 'https://github.com/acme/api-gateway/issues/191',
      open_blockers: 0,
      blocker: null,
    },
  },
  failed_quests: [],
  failed_prs: [],
  failed_issues: [],
}

export const AGENT_PROFILES = [
  ['work', 'Work', 'dev@acme.example'],
  ['personal', 'Personal', 'dev@home.example'],
].map(([slug, name, account_email], i) => ({
  id: `pr-${slug}`,
  name,
  config_dir: `${HOME}/.sidequest/profiles/${slug}`,
  agent_id: 'claude-code',
  account_email,
  account_plan: 'max',
  is_default: i === 0,
  created_at: i,
  updated_at: i,
}))

export const QUEST_ISSUES = [
  { quest_id: 'q-flaky', issue_number: 191, project_id: 'p-api' },
]

// NOTE: 'sv' is YYYY-MM-DD in local time; toISOString() is UTC and can shift "Today".
const localDate = (ms: number) => new Date(ms).toLocaleDateString('sv')

export const JOURNAL_ENTRIES = [
  ['Orders rate limits must be per API key, not per IP', 'auto', 2 * HOUR],
  ['Postgres driver v9 drops implicit UTC; set timezone on the pool', 'agent', DAY],
  ['Webhook retries were double-counting under the old nonce scheme', 'auto', 2 * DAY],
  ['Checkout flake: the fixture seeds overlap on parallel workers', 'manual', 3 * DAY],
  ['The payments client swallows 5xx when the circuit is half-open', 'auto', 6 * DAY],
].map(([title, source, ago], i) => ({
  filename: `${String(title).toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 48)}.md`,
  created_at: Math.floor((NOW - (ago as number)) / 1000),
  id: `jn_0${i}ACME`,
  title,
  source,
}))

export const JOURNAL_HITS = JOURNAL_ENTRIES.map((e, i) => ({
  id: e.id,
  title: e.title,
  summary: [
    'Keying on client IP throttled the whole office. Limits now hang off the API key, with a 429 and Retry-After.',
    'pg v9 removed the implicit UTC session timezone, which shifted every created_at by the host offset in tests.',
    'Two retries of the same delivery could both land because the nonce was derived from the timestamp.',
    'Parallel jest workers seeded overlapping order ids; the fixture now namespaces ids per worker.',
    'The half-open circuit returned an empty body instead of surfacing the upstream 5xx.',
  ][i],
  snippet: '',
  project: ['api-gateway', 'api-gateway', 'api-gateway', 'api-gateway', 'api-gateway'][i],
  date: localDate(e.created_at * 1000),
  tags: [
    ['rate-limit', 'orders', 'api-keys'],
    ['postgres', 'timezone', 'driver'],
    ['webhooks', 'idempotency'],
    ['tests', 'flaky', 'jest'],
    ['payments', 'circuit-breaker'],
  ][i],
  source: e.source,
  path: `${HOME}/.sidequest/journal/api-gateway/${e.filename}`,
  quest_id: null,
  rank: null,
  matched_terms: [],
  title_match: false,
}))

type TrailRow = [project: string, ago: number, title: string, extra?: Record<string, unknown>]
const daysAgo = (n: number) => localDate(NOW - n * DAY)
const fromHit = (i: number, extra = {}): TrailRow => {
  const { project, title, source, summary, tags } = JOURNAL_HITS[i]
  return [project, i, String(title), { source, summary, tags, ...extra }]
}

const WRITTEN: TrailRow[] = [
  fromHit(0, { supersedes: 'jn_LIMITS1' }),
  ['web-dashboard', 0, 'The cart badge reads stale counts until the query cache settles'],
  fromHit(1),
  ['infra', 1, 'Staging certificates renew only when port 80 is open', {
    standing: 'doubted',
    doubt: { date: daysAgo(0), reason: 'Renewal moved to DNS checks.' },
  }],
  ['web-dashboard', 2, 'Checkout totals round per line, not per cart', { reviewed: daysAgo(1) }],
  fromHit(2),
  fromHit(3),
  ['mobile-app', 4, 'Push tokens rotate after a restore from backup'],
  ['api-gateway', 9, 'Orders rate limits belong on the gateway, keyed by IP', { id: 'jn_LIMITS1', standing: 'replaced' }],
]
const FILLER: [project: string, count: number][] = [['api-gateway', 64], ['web-dashboard', 41], ['infra', 23], ['mobile-app', 12], ['recipe-bot', 7]]

export const JOURNAL_TRAIL = [
  ...WRITTEN,
  ...FILLER.flatMap(([project, count], p) =>
    Array.from({ length: count }, (_, i): TrailRow => [project, 4 + ((i * 7 + p * 5 + ((i * i) % 5)) % 30), `Note ${i + 1} on ${project}`]),
  ),
]
  .map(([project, ago, title, extra], i) => ({
    id: `jn_T${i}`,
    path: `${HOME}/.sidequest/journal/${project}/entry-${i}.md`,
    project,
    title,
    summary: '',
    date: daysAgo(ago),
    source: 'auto',
    tags: [] as string[],
    reviewed: null,
    expires: null,
    supersedes: null,
    doubt: null,
    standing: 'current',
    editable: true,
    older: 0,
    modified: NOW - ago * DAY - i,
    ...extra,
  }))
  .sort((a, b) => b.modified - a.modified)

export const ANALYSES: Record<string, { languages: string[]; frameworks: string[] }> = {
  'p-api': { languages: ['TypeScript'], frameworks: ['Fastify'] },
  'p-web': { languages: ['TypeScript'], frameworks: ['React', 'Vite'] },
  'p-mobile': { languages: ['Swift'], frameworks: [] },
  'p-infra': { languages: ['HCL'], frameworks: [] },
  'p-sq': { languages: ['Rust', 'TypeScript'], frameworks: ['Tauri', 'React'] },
  'p-docs': { languages: ['TypeScript'], frameworks: ['Astro'] },
  'p-dot': { languages: ['Shell'], frameworks: [] },
  'p-bot': { languages: ['Python'], frameworks: [] },
}

export const CHANGED_FILES = [
  { path: 'src/middleware/rateLimit.ts', status: 'added', staged: false },
  { path: 'src/middleware/index.ts', status: 'modified', staged: false },
  { path: 'src/routes/orders.ts', status: 'modified', staged: false },
  { path: 'src/config/env.ts', status: 'modified', staged: false },
  { path: 'test/orders.rateLimit.test.ts', status: 'added', staged: false },
  { path: 'docs/api/orders.md', status: 'modified', staged: false },
]


const lastRun = (status: string, ago: number) => ({
  id: `run-${ago}`,
  saga_id: '',
  version: '1.0.0',
  status,
  trigger: 'schedule',
  step_node_id: null,
  created_at: NOW - ago - 9 * MIN,
  started_at: NOW - ago - 9 * MIN,
  finished_at: status === 'running' ? null : NOW - ago,
})

export const SAGAS = [
  {
    id: 'saga-pr-review',
    name: 'Review a pull request',
    description: 'Inspect the changes, run the checks, and ask for a human decision.',
    project_ids: ['p-api'],
    steps: [
      { id: 'start', kind: 'trigger.manual', name: 'Start' },
      { id: 'inspect', kind: 'agent.task', name: 'Review changes' },
      { id: 'approve', kind: 'human.input', name: 'Approve findings' },
    ],
  },
  {
    id: 'saga-release-notes',
    name: 'Prepare release notes',
    description: 'Collect merged changes and draft the release notes.',
    project_ids: ['p-sq'],
    steps: [
      { id: 'start', kind: 'trigger.manual', name: 'Start' },
      { id: 'collect', kind: 'agent.task', name: 'Collect changes' },
      { id: 'draft', kind: 'agent.task', name: 'Draft notes' },
    ],
  },
  {
    id: 'saga-triage',
    name: 'Triage new issues',
    description: 'Label each new issue, find duplicates, and suggest an owner.',
    project_ids: ['p-api', 'p-web'],
    last_run: lastRun('succeeded', 40 * MIN),
    steps: [
      { id: 'start', kind: 'trigger.schedule', name: 'Start' },
      { id: 'triage', kind: 'agent.task', name: 'Triage' },
    ],
  },
  {
    id: 'saga-deps',
    name: 'Update dependencies',
    description: 'Bump minor versions, run the tests, and open one pull request.',
    project_ids: ['p-web'],
    last_run: lastRun('succeeded', 5 * HOUR),
    steps: [
      { id: 'start', kind: 'trigger.schedule', name: 'Start' },
      { id: 'bump', kind: 'agent.task', name: 'Bump versions' },
    ],
  },
  {
    id: 'saga-flaky',
    name: 'Fix flaky tests',
    description: 'Find the test that failed most this week and fix it.',
    project_ids: ['p-api'],
    last_run: lastRun('failed', 7 * HOUR),
    steps: [
      { id: 'start', kind: 'trigger.schedule', name: 'Start' },
      { id: 'fix', kind: 'agent.task', name: 'Fix' },
    ],
  },
  {
    id: 'saga-first-pass',
    name: 'First-pass review',
    description: 'Review each new pull request, then ask before posting comments.',
    project_ids: ['p-api'],
    active_runs: 1,
    last_run: lastRun('running', 0),
    steps: [
      { id: 'start', kind: 'trigger.event', name: 'Start' },
      { id: 'review', kind: 'agent.task', name: 'Review' },
    ],
  },
  {
    id: 'saga-docs-check',
    name: 'Check docs for drift',
    description: 'Compare the change with the docs and list what is now wrong.',
    project_ids: ['p-docs'],
    last_run: lastRun('succeeded', 2 * DAY),
    steps: [
      { id: 'start', kind: 'trigger.event', name: 'Start' },
      { id: 'compare', kind: 'agent.task', name: 'Compare' },
    ],
  },
].map(({ steps, ...saga }) => ({
  version: '1.0.0',
  published_inputs: '{}',
  unpublished_changes: false,
  cover: null,
  last_run: null,
  active_runs: 0,
  ...saga,
  updated_at: NOW,
  steps: steps.map((step, index) => ({ ...step, x: index * 240, y: 0, event: null, rrule: null })),
  legs: steps.slice(1).map((step, index) => ({ from: steps[index].id, to: step.id })),
}))

const sagaTrigger = (saga_id: string, rrule: string | null, enabled = true) => ({
  saga_id,
  kind: rrule ? 'trigger.schedule' : 'trigger.event',
  event: rrule ? null : 'github.pull_request.opened',
  version: '1.0.0',
  enabled,
  rrule,
  next_fire_at: rrule && enabled ? NOW + 15 * HOUR : null,
  last_fired_at: null,
  last_skipped_at: null,
  last_checked_at: NOW - MIN,
  last_error: null,
  stopped: false,
})

export const SAGA_TRIGGERS = [
  sagaTrigger('saga-triage', 'RRULE:FREQ=DAILY;BYHOUR=8'),
  sagaTrigger('saga-deps', 'RRULE:FREQ=DAILY;BYHOUR=3'),
  sagaTrigger('saga-flaky', 'RRULE:FREQ=DAILY;BYHOUR=4', false),
  sagaTrigger('saga-first-pass', null),
  sagaTrigger('saga-docs-check', null),
]
