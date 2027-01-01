/**
 * The whole Sidequest shell against synthetic data, for marketing screenshots.
 * Mirrors src/main.tsx with the Tauri bridge faked by site-shim.ts.
 */
import { init as initGhostty } from 'ghostty-web'
import { Provider as JotaiProvider } from 'jotai'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from '../../src/App'
import { DEFAULT_SETTINGS } from '../../src/bindings'
import { FontSizeEffects } from '../../src/components/FontSizeEffects'
import { I18nEffects } from '../../src/components/I18nEffects'
import { SettingsEffects } from '../../src/components/SettingsEffects'
import { SettingsInitializer } from '../../src/components/SettingsInitializer'
import { ThemeEffects } from '../../src/components/ThemeEffects'
import { TooltipProvider } from '../../src/components/ui/tooltip'
import { appStore } from '../../src/lib/store'
import {
  AGENT_PROFILES,
  ANALYSES,
  CHANGED_FILES,
  DIFF_STATS,
  GITHUB_LINKS,
  HOME,
  JOURNAL_ENTRIES,
  JOURNAL_HITS,
  JOURNAL_TRAIL,
  NOW,
  PROJECTS,
  QUESTIONS,
  QUESTS,
  QUEST_ISSUES,
  SAGAS,
  SAGA_TRIGGERS,
  SESSIONS,
  SUPERVISORS,
  WORKING,
  WORKSPACES,
} from './site-fixtures'
import { installSiteShim } from './site-shim'
import { TRANSCRIPT } from './site-transcript'
import '../../src/i18n'
import '../../src/index.css'

const JOURNAL_BODY: Record<string, string> = {
  default: `---
id: jn_01ACME
date: 2026-10-13
project: api-gateway
source: auto
tags: [rate-limit, orders, api-keys]
summary: Keying on client IP throttled the whole office; limits now hang off the API key.
---

# Orders rate limits must be per API key, not per IP

## What I expected

A per-IP token bucket in front of \`POST /orders\` would be enough to stop one noisy client from starving the rest.

## What is actually true

Every request from the office NAT shares one IP, so a single busy integration throttled everyone behind it. The limiter now keys on the API key from the \`Authorization\` header and only falls back to IP for unauthenticated calls. Over-limit requests get a 429 with \`Retry-After\`.

## How I confirmed it

\`test/orders.rateLimit.test.ts\` drives two keys through one IP and asserts the second key is never throttled by the first. Limits are read from \`ORDERS_RATE_LIMIT_PER_MINUTE\` and \`ORDERS_RATE_LIMIT_BURST\`.
`,
}

const encoder = new TextEncoder()
const bytes = (text: string) =>
  btoa(String.fromCharCode(...encoder.encode(text)))

const shim = installSiteShim(
  {
    workspaces: WORKSPACES,
    projects: PROJECTS,
    quests: QUESTS,
    supervisors: SUPERVISORS,
    quest_issues: QUEST_ISSUES,
    agent_profiles: AGENT_PROFILES,
    recurring_quests: [],
    project_intel_catalog: [],
  },
  {
    load_settings: {
      ...DEFAULT_SETTINGS,
      setupCompleted: true,
      lastWorkspaceId: 'w-acme',
      changesPanelVisible: false,
      sidebarColumnWidth: 280,
      mainColumnWidth: 340,
      starredProjectIds: JSON.stringify(['p-api', 'p-web', 'p-sq']),
    },
    home_dir: HOME,
    ensure_supervisor_skill: null,
    reconcile_sessions: SESSIONS,
    list_active_sessions: SESSIONS,
    check_session_health: true,
    check_session_health_deep: { alive: true, attached: true, pane_alive: true },
    has_claude_conversation: true,
    spawn_claude_session: ({ questId, workingDir }: Record<string, unknown>) =>
      SESSIONS.find((s) => s.quest_id === questId) ?? {
        id: `sq-${questId}`,
        quest_id: questId,
        working_dir: workingDir,
        started_at: NOW,
        is_new: false,
      },
    spawn_agent_session: ({ questId, workingDir }: Record<string, unknown>) =>
      SESSIONS.find((s) => s.quest_id === questId) ?? {
        id: `sq-${questId}`,
        quest_id: questId,
        working_dir: workingDir,
        started_at: NOW,
        is_new: false,
      },
    redraw_session: ({ sessionId }: Record<string, unknown>) => {
      const text = TRANSCRIPT[String(sessionId)] ?? TRANSCRIPT.default
      shim.emit(`session:output:${sessionId}`, bytes(`\x1b[H\x1b[2J${text}`))
      return null
    },
    get_resource_usage: {
      total_memory: 64 * 1024 ** 3,
      used_memory: 31 * 1024 ** 3,
      total_cpu_percent: 23,
      quests: SESSIONS.filter((s) => WORKING.has(s.quest_id)).map((s) => ({
        quest_id: s.quest_id,
        session_name: s.id,
        cpu_percent: 12,
        memory_bytes: 420 * 1024 ** 2,
        child_process_count: 3,
      })),
    },
    get_batch_branch_diff_stats: ({ questIds }: Record<string, unknown>) =>
      ((questIds as string[]) ?? Object.keys(DIFF_STATS)).map((quest_id) => ({
        quest_id,
        stats: DIFF_STATS[quest_id] ?? null,
        error: null,
      })),
    get_branch_diff_stats: DIFF_STATS['q-rate-limit'],
    get_github_links: GITHUB_LINKS,
    get_git_status: {
      files: CHANGED_FILES,
      unstaged_files: CHANGED_FILES,
      viewing_path: `${HOME}/.sidequest/worktrees/q-rate-limit`,
      merge_base: 'a1b2c3d',
    },
    get_all_changes_since_branch: {
      files: CHANGED_FILES,
      unstaged_files: [],
      viewing_path: `${HOME}/.sidequest/worktrees/q-rate-limit`,
      merge_base: 'a1b2c3d',
    },
    quest_question: ({ questId }: Record<string, unknown>) =>
      QUESTIONS[String(questId)] ?? null,
    get_quest_worktree_path: ({ questId }: Record<string, unknown>) =>
      QUESTS.find((quest) => quest.id === questId)?.worktree_path ?? null,
    get_current_branch: 'main',
    get_default_branch: 'main',
    list_branches: ['main', 'develop', 'release/2.4'],
    detect_remote_type: 'github',
    get_remote_url: 'https://github.com/acme/api-gateway',
    analyze_project: ({ projectId }: Record<string, unknown>) => {
      const a = ANALYSES[String(projectId)] ?? { languages: [], frameworks: [] }
      return {
        project_id: projectId,
        languages: a.languages.map((name) => ({ name, version: null, prevalence: 1 })),
        frameworks: a.frameworks.map((name) => ({ name, version: null })),
        build_tools: [],
        artifacts_produced: [],
        artifacts_consumed: [],
        analyzed_at: NOW,
      }
    },
    get_all_project_analyses: Object.entries(ANALYSES).map(([project_id, a]) => ({
      project_id,
      languages: a.languages.map((name) => ({ name, version: null, prevalence: 1 })),
      frameworks: a.frameworks.map((name) => ({ name, version: null })),
      build_tools: [],
      artifacts_produced: [],
      artifacts_consumed: [],
      analyzed_at: NOW,
    })),
    list_journal_entries: JOURNAL_ENTRIES,
    list_journal_trail: JOURNAL_TRAIL,
    search_journal_entries: JOURNAL_HITS,
    read_text_file: ({ path }: Record<string, unknown>) => JOURNAL_BODY[String(path).split('/').pop() ?? ''] ?? JOURNAL_BODY.default,
    read_journal_entry: `---\nid: jn_01ACME\ndate: 2026-10-13\nproject: api-gateway\nsource: auto\ntags: [rate-limit, orders, api-keys]\nsummary: Keying on client IP throttled the whole office; limits now hang off the API key.\n---\n\n# Orders rate limits must be per API key, not per IP\n\n## What I expected\n\nA per-IP token bucket in front of \`POST /orders\` would be enough.\n\n## What is actually true\n\nEvery request from the office NAT shares one IP, so a single busy client starved everyone else. The limiter now keys on the API key from the \`Authorization\` header and falls back to IP only for unauthenticated calls.\n\n## How I confirmed it\n\n\`test/orders.rateLimit.test.ts\` drives two keys through one IP and asserts the second key is never throttled by the first.\n`,
    list_supervisors: SUPERVISORS.map((s) => ({
      ...s,
      enabled: !!s.enabled,
      auto_answer_enabled: !!s.auto_answer_enabled,
      auto_start_enabled: !!s.auto_start_enabled,
      pull_backlog_enabled: !!s.pull_backlog_enabled,
      extended_prompt_enabled: !!s.extended_prompt_enabled,
      close_quest_enabled: !!s.close_quest_enabled,
    })),
    list_running_supervisor_sessions: SUPERVISORS.filter((s) => s.enabled).map((s) => s.id),
    squire_board: { squire: null, running: false, requests: [], briefing: null, earlier: [], goals: [], retired: [], retired_waiting: {} },
    check_supervisor_session: true,
    check_dependency: ({ name }: Record<string, unknown>) => ({
      name,
      installed: true,
      version: name === 'tmux' ? '3.5a' : name === 'git' ? '2.47.0' : '2.1.0',
    }),
    check_hook_status: {
      installed: true,
      hook_script_exists: true,
      claude_settings_configured: true,
    },
    check_claude_code_update: { installed: '2.1.0', latest: '2.1.0', update_available: false },
    get_session_usage_stats: {
      tokens: {
        input_tokens: 184_220,
        output_tokens: 21_904,
        cache_write_tokens: 92_110,
        cache_read_tokens: 1_402_330,
      },
      tools: [],
      skills: [],
      offset_state: '',
    },
    get_quest_contexts: () => {
      const now = Date.now()
      return [
        { quest_id: 'q-rate-limit', used_percent: 62, idle_compact_at_ms: null },
        { quest_id: 'q-jwt', used_percent: 81, idle_compact_at_ms: now + 9 * 60_000 },
      ].map((quest) => ({
        ...quest,
        window_tokens: 1_000_000,
        reported_at_ms: now,
      }))
    },
    list_agent_profiles: AGENT_PROFILES,
    get_claude_account_limits: () => {
      const now = Date.now()
      return AGENT_PROFILES.map((profile, i) => ({
        email: profile.account_email,
        account_dirs: [profile.config_dir],
        reported_at_ms: now,
        limits: [
          { window: 'seven_day', used_percent: [78, 24][i], resets_at_ms: now + [2.5, 5.2][i] * 86_400_000 },
          { window: 'five_hour', used_percent: [41, 12][i], resets_at_ms: now + 112 * 60_000 },
        ],
      }))
    },
    get_antigravity_account_limits: [],
    get_codex_account_limits: () => {
      const now = Date.now()
      return [{
        email: null,
        account_dirs: [],
        reported_at_ms: now,
        limits: [{ window: 'seven_day', used_percent: 36, resets_at_ms: now + 3.4 * 86_400_000 }],
      }]
    },
    list_sagas: SAGAS,
    list_saga_triggers: SAGA_TRIGGERS,
    get_worktree_sizes: [],
    list_worktree_directories: [],
    get_auto_discovered_paths: { git: '/opt/homebrew/bin/git', tmux: '/opt/homebrew/bin/tmux' },
    prune_expired_quests: 0,
    prune_old_handoffs: 0,
    list_extensions: [],
    get_extension_dir: `${HOME}/.sidequest/extensions`,
  },
)

Object.assign(window, { __shim: shim, __transcript: TRANSCRIPT })

const params = new URLSearchParams(location.search)
if (params.get('theme') === 'light') {
  localStorage.setItem('theme', 'light')
  document.documentElement.classList.remove('dark')
} else {
  localStorage.setItem('theme', 'dark')
  document.documentElement.classList.add('dark')
}

initGhostty().then(() => {
  ReactDOM.createRoot(document.getElementById('root') as HTMLElement).render(
    <React.StrictMode>
      <JotaiProvider store={appStore}>
        <ThemeEffects />
        <FontSizeEffects />
        <SettingsInitializer />
        <SettingsEffects />
        <I18nEffects />
        <TooltipProvider delayDuration={400}>
          <App />
        </TooltipProvider>
      </JotaiProvider>
    </React.StrictMode>,
  )
})
