import { X, ArrowLeft, Download, ExternalLink, MapPin, Mail, Monitor, Cpu, Code2, Trophy, Phone, FileText, BadgeCheck, GraduationCap } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import type { DeskTargetId } from '@/three/InteractiveObject';
import {
  PERSONAL,
  ABOUT_PARAGRAPHS,
  ABOUT_STATS,
  SKILL_GROUPS,
  PROJECTS,
  ACHIEVEMENTS,
  CERTIFICATIONS,
  EDUCATION,
  SOCIAL_LINKS,
  isConfiguredEmail,
  isConfiguredUrl,
} from '@/data/portfolio';

type PanelContent = {
  eyebrow: string;
  title: string;
  highlight?: string;
  body: React.ReactNode;
};

function AboutPanel() {
  return (
    <div className="space-y-4">
      {ABOUT_PARAGRAPHS.map((p, i) => (
        <p key={i} className="text-slate-300 text-sm leading-relaxed">
          {p}
        </p>
      ))}
      <div className="grid grid-cols-3 gap-3 pt-2">
        {ABOUT_STATS.map((s) => (
          <div key={s.label} className="glass rounded-xl p-3 text-center">
            <div className="font-display text-lg font-bold text-gradient">{s.value}</div>
            <div className="text-[10px] text-slate-400 mt-0.5">{s.label}</div>
          </div>
        ))}
      </div>
    </div>
  );
}

function SkillsPanel({ activeIndex }: { activeIndex?: number }) {
  const ordered =
    activeIndex !== undefined && SKILL_GROUPS[activeIndex]
      ? [
          { group: SKILL_GROUPS[activeIndex], idx: activeIndex, featured: true },
          ...SKILL_GROUPS.map((group, idx) => ({ group, idx, featured: false })).filter(
            (item) => item.idx !== activeIndex
          ),
        ]
      : SKILL_GROUPS.map((group, idx) => ({ group, idx, featured: false }));

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
      {ordered.map(({ group: g, featured }) => (
        <div
          key={g.title}
          className={`glass rounded-xl p-4 ${
            featured ? 'sm:col-span-2 border-cyan-glow/40 bg-cyan-glow/[0.06]' : ''
          }`}
        >
          <div className="flex items-center gap-2 mb-2">
            <g.icon size={16} className="text-cyan-glow" />
            <h4 className="font-display text-sm font-semibold text-white">{g.title}</h4>
            {featured && (
              <span className="ml-auto font-mono text-[10px] uppercase tracking-widest text-cyan-glow">
                Selected Tower
              </span>
            )}
          </div>
          <div className="flex flex-wrap gap-1.5">
            {g.skills.map((s) => (
              <span
                key={s}
                className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-300"
              >
                {s}
              </span>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function ProjectsPanel({ activeIndex }: { activeIndex?: number }) {
  const ordered =
    activeIndex !== undefined && PROJECTS[activeIndex]
      ? [
          { project: PROJECTS[activeIndex], idx: activeIndex, featured: true },
          ...PROJECTS.map((project, idx) => ({ project, idx, featured: false })).filter(
            (item) => item.idx !== activeIndex
          ),
        ]
      : PROJECTS.map((project, idx) => ({ project, idx, featured: false }));

  return (
    <div className="space-y-3">
      {ordered.map(({ project: p, idx, featured }) => {
        const isMastiQ = idx === 0;
        return (
          <div
            key={p.title}
            className={`glass rounded-xl p-4 ${
              featured ? 'border-violet-glow/50 bg-violet-glow/[0.07]' : ''
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <p className="font-mono text-[10px] uppercase tracking-widest text-cyan-glow">
                {p.category}
              </p>
              {featured && (
                <span className="font-mono text-[10px] uppercase tracking-widest text-violet-glow">
                  Selected Building
                </span>
              )}
            </div>
            <h4 className="font-display text-base font-semibold text-white mt-1">{p.title}</h4>
            <p className="text-slate-300 text-xs mt-1.5 leading-relaxed">{p.description}</p>

            {isMastiQ && (
              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                <div className="rounded-lg border border-violet-glow/25 bg-violet-glow/[0.06] p-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-violet-glow">
                    Proposed Hardware Concept
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    ESP32 node with temperature, EC, activity, rumination, and milk-yield sensors.
                  </p>
                </div>
                <div className="rounded-lg border border-cyan-glow/25 bg-cyan-glow/[0.06] p-2.5">
                  <p className="font-mono text-[10px] uppercase tracking-wider text-cyan-glow">
                    Simulated Web Demo & App
                  </p>
                  <p className="text-[11px] text-slate-300 mt-1 leading-relaxed">
                    Flutter monitoring app + simulated website demo for real-time cattle health visualization & risk alerts.
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-1.5 mt-2.5">
              {p.tags.map((t) => (
                <span
                  key={t}
                  className="rounded-md border border-white/10 bg-white/[0.03] px-2 py-0.5 text-[11px] text-slate-300"
                >
                  {t}
                </span>
              ))}
            </div>
          </div>
        );
      })}
    </div>
  );
}

function AchievementsPanel() {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        {ACHIEVEMENTS.map((a) => (
          <div key={a.title} className="glass rounded-xl p-4 flex items-start gap-3">
            <a.icon size={18} className="text-violet-glow shrink-0 mt-0.5" />
            <div>
              <h4 className="font-display text-sm font-semibold text-white">{a.title}</h4>
              <p className="text-slate-400 text-xs mt-1 leading-relaxed">{a.description}</p>
            </div>
          </div>
        ))}
      </div>

      <div>
        <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-cyan-glow mb-2.5">
          Certifications
        </p>
        <div className="space-y-2">
          {CERTIFICATIONS.map((c) => (
            <div key={c.title} className="glass rounded-xl p-3.5 flex items-start gap-3">
              <BadgeCheck size={16} className="text-cyan-glow shrink-0 mt-0.5" />
              <div>
                <h4 className="font-display text-xs font-semibold text-white">{c.title}</h4>
                <p className="text-[11px] text-slate-400 mt-0.5">
                  {c.issuer} · {c.year}
                  {c.score ? ` · ${c.score}` : ''}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ContactPanel() {
  return (
    <div className="space-y-4">
      {isConfiguredEmail(PERSONAL.email) ? (
        <a
          href={`mailto:${PERSONAL.email}`}
          className="flex items-center gap-3 glass rounded-xl p-3 hover:border-violet-glow/40 transition-colors"
        >
          <Mail size={18} className="text-violet-glow" />
          <span className="text-sm text-slate-300">{PERSONAL.email}</span>
        </a>
      ) : (
        <div className="flex items-center gap-3 glass rounded-xl p-3">
          <Mail size={18} className="text-violet-glow" />
          <span className="text-sm text-slate-400">Email not yet published</span>
        </div>
      )}
      <div className="flex items-center gap-3 glass rounded-xl p-3">
        <MapPin size={18} className="text-cyan-glow" />
        <span className="text-sm text-slate-300">{PERSONAL.location}</span>
      </div>
      <a
        href={`tel:${PERSONAL.phone}`}
        className="flex items-center gap-3 glass rounded-xl p-3 hover:border-violet-glow/40 transition-colors"
      >
        <Phone size={18} className="text-violet-glow" />
        <span className="text-sm text-slate-300">{PERSONAL.phone}</span>
      </a>
      <div className="flex gap-3">
        {SOCIAL_LINKS.map((s) =>
          isConfiguredUrl(s.href) ? (
            <a
              key={s.label}
              href={s.href}
              target="_blank"
              rel="noreferrer"
              className="flex-1 flex items-center justify-center gap-2 glass rounded-xl p-3 text-sm text-slate-300 hover:text-white hover:border-violet-glow/40 transition-colors"
            >
              <s.icon size={16} />
              {s.label}
            </a>
          ) : (
            <span
              key={s.label}
              aria-disabled="true"
              className="flex-1 flex items-center justify-center gap-2 glass rounded-xl p-3 text-xs text-slate-500 cursor-not-allowed opacity-70"
            >
              <s.icon size={15} />
              {s.label} (Soon)
            </span>
          )
        )}
      </div>
    </div>
  );
}

function EducationPanel() {
  return (
    <div className="space-y-3">
      {EDUCATION.map((e) => (
        <div key={e.institution} className="glass rounded-xl p-4">
          <div className="flex items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-2">
              <GraduationCap size={18} className="text-cyan-glow" />
              <span className="font-mono text-[10px] uppercase tracking-widest text-violet-glow">
                {e.period}
              </span>
            </div>
            <span className="font-mono text-[10px] text-slate-400">{e.location}</span>
          </div>
          <h4 className="font-display text-base font-semibold text-white">{e.institution}</h4>
          <p className="text-cyan-glow text-sm mt-0.5">{e.degree}</p>
          <p className="text-slate-300 text-xs mt-1.5 font-medium">{e.detail}</p>
        </div>
      ))}
    </div>
  );
}

const PANEL_ICONS: Record<DeskTargetId, LucideIcon> = {
  about: Monitor,
  skills: Code2,
  projects: Cpu,
  achievements: Trophy,
  contact: Phone,
  resume: FileText,
  education: GraduationCap,
};

const PANELS: Record<DeskTargetId, PanelContent> = {
  about: {
    eyebrow: 'About Me',
    title: 'The mind behind the',
    highlight: 'universe',
    body: <AboutPanel />,
  },
  skills: {
    eyebrow: 'Skills',
    title: 'Technical',
    highlight: 'arsenal',
    body: <SkillsPanel />,
  },
  projects: {
    eyebrow: 'Projects',
    title: 'Featured',
    highlight: 'builds',
    body: <ProjectsPanel />,
  },
  achievements: {
    eyebrow: 'Achievements',
    title: "What I'm",
    highlight: 'proud of',
    body: <AchievementsPanel />,
  },
  contact: {
    eyebrow: 'Contact',
    title: "Let's connect",
    highlight: 'together',
    body: <ContactPanel />,
  },
  education: {
    eyebrow: 'Education',
    title: 'Academic',
    highlight: 'journey',
    body: <EducationPanel />,
  },
  resume: {
    eyebrow: 'Resume',
    title: 'Download my',
    highlight: 'resume',
    body: (
      <div className="space-y-4">
        <p className="text-slate-300 text-sm leading-relaxed">
          Get a complete overview of {PERSONAL.name}&apos;s education, skills, projects, and achievements in one document.
        </p>
        <a
          href={PERSONAL.resumeUrl}
          download={PERSONAL.resumeFileName}
          className="group relative inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-glow to-cyan-glow px-6 py-3 font-medium text-ink-950 transition-transform hover:scale-105"
        >
          <Download size={17} />
          Download Resume (PDF)
          <span className="absolute inset-0 rounded-full bg-gradient-to-r from-violet-glow to-cyan-glow blur-lg opacity-40 group-hover:opacity-70 transition-opacity" />
        </a>
        <p className="text-xs text-slate-400">
          Downloads <code className="text-slate-300">{PERSONAL.resumeFileName}</code> directly.
        </p>
      </div>
    ),
  },
};

/**
 * The information panel that slides in when a desk object is clicked.
 * Renders the relevant portfolio data based on the selected target.
 */
export function DeskInfoPanel({
  target,
  projectIndex,
  skillGroupIndex,
  onClose,
}: {
  target: DeskTargetId;
  projectIndex?: number;
  skillGroupIndex?: number;
  onClose: () => void;
}) {
  const panel = PANELS[target];
  const isResume = target === 'resume';
  const Icon = PANEL_ICONS[target];
  const body =
    target === 'projects' ? (
      <ProjectsPanel activeIndex={projectIndex} />
    ) : target === 'skills' ? (
      <SkillsPanel activeIndex={skillGroupIndex} />
    ) : (
      panel.body
    );

  return (
    <div className="pointer-events-auto absolute right-0 top-0 h-full w-full sm:w-[440px] lg:w-[500px] z-30">
      <div
        className="h-full overflow-y-auto overscroll-contain animate-[slideInRight_0.45s_cubic-bezier(0.16,1,0.3,1)_forwards]"
        style={{
          background: 'linear-gradient(135deg, rgba(250,245,236,0.98) 0%, rgba(245,239,230,0.98) 100%)',
          borderLeft: '1px solid rgba(96,70,56,0.22)',
          backdropFilter: 'blur(24px)',
          boxShadow: '-12px 0 40px rgba(96,70,56,0.15)',
        }}
      >
        {/* Gradient top bar */}
        <div
          className="h-1.5 w-full"
          style={{ background: 'linear-gradient(90deg, #604638, #C49A78, #8C6A54)' }}
        />

        <div className="p-6 md:p-8">
          {/* Header */}
          <div className="flex items-start justify-between mb-7">
            <div className="flex items-start gap-4">
              {/* Icon badge */}
              <div
                className="rounded-xl p-3 mt-0.5 shrink-0"
                style={{
                  background: 'linear-gradient(135deg, rgba(96,70,56,0.12), rgba(196,154,120,0.2))',
                  border: '1px solid rgba(96,70,56,0.25)',
                }}
              >
                <Icon size={20} className="text-[#604638]" />
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1.5">
                  <span className="h-px w-6 bg-gradient-to-r from-[#604638] to-[#C49A78]" />
                  <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.3em] text-[#604638]">
                    {panel.eyebrow}
                  </span>
                </div>
                <h3 className="font-display text-2xl md:text-3xl font-bold text-[#2E1F18] leading-tight">
                  {panel.title}{' '}
                  {panel.highlight && (
                    <span className="text-gradient">{panel.highlight}</span>
                  )}
                </h3>
              </div>
            </div>
            <button
              onClick={onClose}
              className="grid h-9 w-9 place-items-center rounded-lg text-[#604638] hover:text-[#2E1F18] transition-all shrink-0 mt-0.5"
              style={{ background: 'rgba(96,70,56,0.08)', border: '1px solid rgba(96,70,56,0.2)' }}
              aria-label="Close panel"
            >
              <X size={18} />
            </button>
          </div>

          {/* Body */}
          <div>{body}</div>

          {/* Footer hint for non-resume panels */}
          {!isResume && (
            <div className="mt-8 pt-6" style={{ borderTop: '1px solid rgba(96,70,56,0.15)' }}>
              <p className="text-xs text-[#6B5244] flex items-center gap-1.5">
                <ExternalLink size={12} />
                Close this panel to return to the 3D city view.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Floating hover tooltip shown when the cursor is over an interactive object.
 */
export function HoverHint({ label }: { label: string | null }) {
  if (!label) return null;
  return (
    <div className="pointer-events-none absolute left-1/2 bottom-24 -translate-x-1/2 z-20 animate-[fadeUp_0.3s_ease-out_forwards]">
      <div
        className="rounded-full px-5 py-2.5 flex items-center gap-2.5"
        style={{
          background: 'rgba(250, 246, 240, 0.92)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(96, 70, 56, 0.25)',
          boxShadow: '0 10px 28px rgba(96,70,56,0.16), 0 0 24px rgba(196,154,120,0.2)',
        }}
      >
        <span className="h-2 w-2 rounded-full bg-cyan-glow animate-pulse" />
        <span className="text-sm font-medium text-white tracking-wide">{label}</span>
        <span className="text-[10px] text-slate-500 ml-1">· Click to explore</span>
      </div>
    </div>
  );
}

/**
 * Top bar with Back to Home + title for the desk scene.
 */
export function DeskTopBar({ onBackHome }: { onBackHome: () => void }) {
  return (
    <div className="absolute top-0 left-0 right-0 z-20 pointer-events-none">
      <div className="flex items-center justify-between p-5 md:p-6">
        <button
          onClick={onBackHome}
          className="pointer-events-auto inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-medium text-slate-200 hover:text-white transition-all hover:scale-105"
          style={{
            background: 'rgba(250,246,240,0.9)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(96,70,56,0.25)',
            boxShadow: '0 8px 24px rgba(96,70,56,0.14)',
          }}
        >
          <ArrowLeft size={16} />
          Back to Home
        </button>
        <div
          className="pointer-events-auto rounded-full px-5 py-2.5 hidden sm:flex items-center gap-3"
          style={{
            background: 'rgba(250,246,240,0.9)',
            backdropFilter: 'blur(16px)',
            border: '1px solid rgba(196,154,120,0.35)',
          }}
        >
          <span
            className="h-2 w-2 rounded-full animate-pulse"
            style={{ background: 'linear-gradient(90deg, #604638, #C49A78)' }}
          />
          <span className="font-display text-sm font-semibold text-gradient">{PERSONAL.shortName}</span>
          <span className="text-slate-500 text-xs">· Digital Desk</span>
        </div>
      </div>
    </div>
  );
}

/**
 * Bottom helper text encouraging interaction.
 */
export function DeskHelper({ visible }: { visible: boolean }) {
  if (!visible) return null;
  return (
    <div className="pointer-events-none absolute bottom-20 sm:bottom-20 left-1/2 -translate-x-1/2 z-10 w-max max-w-[92vw]">
      <div
        className="rounded-full px-4 sm:px-6 py-2 sm:py-2.5 flex items-center gap-2.5 sm:gap-3"
        style={{
          background: 'rgba(250,246,240,0.86)',
          backdropFilter: 'blur(12px)',
          border: '1px solid rgba(96,70,56,0.18)',
        }}
      >
        <span className="h-1.5 w-1.5 rounded-full bg-violet-glow/60 animate-pulse shrink-0" />
        <p className="font-mono text-[10px] sm:text-xs tracking-[0.15em] sm:tracking-[0.2em] text-slate-400 uppercase">
          Tap any object or choose below
        </p>
        <span className="text-slate-600 hidden sm:inline">·</span>
        <p className="font-mono text-xs tracking-[0.2em] text-slate-500 uppercase hidden sm:block">
          Drag to orbit
        </p>
      </div>
    </div>
  );
}

const QUICK_ITEMS: { id: DeskTargetId; label: string }[] = [
  { id: 'about', label: 'About' },
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills' },
  { id: 'achievements', label: 'Awards' },
  { id: 'contact', label: 'Contact' },
  { id: 'resume', label: 'Resume' },
];

/**
 * Accessible quick-select dock at the bottom so mobile/touch users can
 * jump directly to any desk object without struggling to tap small meshes.
 */
export function DeskQuickNav({
  activeId,
  onSelect,
}: {
  activeId: DeskTargetId | null;
  onSelect: (id: DeskTargetId) => void;
}) {
  if (activeId) return null;
  return (
    <div className="pointer-events-none absolute bottom-4 left-0 right-0 z-20 flex justify-center px-3">
      <div
        className="pointer-events-auto flex items-center gap-1.5 overflow-x-auto max-w-full rounded-full p-1.5"
        style={{
          background: 'rgba(250,246,240,0.92)',
          backdropFilter: 'blur(16px)',
          border: '1px solid rgba(96,70,56,0.22)',
        }}
      >
        {QUICK_ITEMS.map((item) => {
          const Icon = PANEL_ICONS[item.id];
          return (
            <button
              key={item.id}
              onClick={() => onSelect(item.id)}
              className="inline-flex items-center gap-1.5 shrink-0 rounded-full px-3 py-2 text-xs font-medium text-slate-300 hover:text-white hover:bg-white/10 active:scale-95 transition-all"
            >
              <Icon size={13} className="text-cyan-glow" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Icon helper type re-export for convenience. */
export type { LucideIcon };
