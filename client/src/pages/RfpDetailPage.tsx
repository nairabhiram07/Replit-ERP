import { useState } from "react";
import { Link } from "wouter";

/* ─── Types ─── */
type TabId = "overview" | "rfq" | "proposal";

/* ─── Shared small components ─── */
const Avatar = ({
  initials, color, size = 7,
}: { initials: string; color: string; size?: number }) => (
  <div
    className="rounded-full flex items-center justify-center text-white font-semibold flex-shrink-0"
    style={{ width: size * 4, height: size * 4, backgroundColor: color, fontSize: size * 1.5 }}
  >
    {initials}
  </div>
);

const StatusBadge = ({ label, color }: { label: string; color: "blue" | "green" | "amber" | "purple" | "grey" }) => {
  const map = {
    blue:   { bg: "#dbeafe", text: "#1e40af", dot: "#3b82f6" },
    green:  { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
    amber:  { bg: "#fef3c7", text: "#92400e", dot: "#f59e0b" },
    purple: { bg: "#ede9fe", text: "#5b21b6", dot: "#7c3aed" },
    grey:   { bg: "#f1f2f5", text: "#4b5563", dot: "#9ca3af" },
  };
  const c = map[color];
  return (
    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium whitespace-nowrap [font-family:'Inter',Helvetica]"
      style={{ backgroundColor: c.bg, color: c.text }}>
      <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: c.dot }} />
      {label}
    </span>
  );
};

const SectionCard = ({ children, className = "" }: { children: React.ReactNode; className?: string }) => (
  <div className={`bg-white border border-[#e5e7eb] rounded-xl p-5 ${className}`}>
    {children}
  </div>
);

const SectionTitle = ({ children }: { children: React.ReactNode }) => (
  <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm mb-3">{children}</h3>
);

/* ─── Chat panel ─── */
const messages = [
  { id: 1, author: "James Miller", initials: "JM", color: "#f59e0b", time: "10:42 AM", text: "Updated the scope section — please review before we send to client." },
  { id: 2, author: "Anika Rao",    initials: "AR", color: "#14b8a6", time: "11:05 AM", text: "Looks good. I've flagged two assumptions that need legal sign-off." },
  { id: 3, author: "Lena Hoffman", initials: "LH", color: "#0ea5e9", time: "11:30 AM", text: "Timeline looks aggressive. Should we discuss with pre-sales today?" },
  { id: 4, author: "James Miller", initials: "JM", color: "#f59e0b", time: "11:45 AM", text: "Agreed. I'll schedule a call. Can you share the revised assumptions doc?" },
];

const ChatPanel = () => {
  const [msg, setMsg] = useState("");
  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="px-4 py-3 border-b border-[#e5e7eb] flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="2" strokeLinecap="round">
            <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
          </svg>
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">Workspace Chat</span>
        </div>
        <span className="text-[10px] [font-family:'Inter',Helvetica] text-[#9ca3af]">4 messages</span>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-3 py-3 space-y-4">
        {messages.map((m) => (
          <div key={m.id} className="flex gap-2.5">
            <Avatar initials={m.initials} color={m.color} size={7} />
            <div className="flex-1 min-w-0">
              <div className="flex items-baseline gap-2 mb-0.5">
                <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">{m.author}</span>
                <span className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af]">{m.time}</span>
              </div>
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-xs leading-relaxed">
                {m.text}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Input */}
      <div className="px-3 pb-3 pt-2 border-t border-[#e5e7eb] flex-shrink-0">
        <div className="flex items-center gap-2 bg-[#f8f9fb] border border-[#e5e7eb] rounded-xl px-3 py-2">
          <input
            className="flex-1 bg-transparent border-none outline-none [font-family:'Inter',Helvetica] text-xs text-[#111] placeholder:text-[#b0b5bf]"
            placeholder="Add a comment…"
            value={msg}
            onChange={(e) => setMsg(e.target.value)}
          />
          <button className="w-7 h-7 flex-shrink-0 flex items-center justify-center rounded-lg bg-[#6100ff] disabled:opacity-40"
            disabled={!msg.trim()}>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5" strokeLinecap="round">
              <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── Overview tab ─── */
const OverviewTab = () => (
  <div className="space-y-4">
    {/* Summary row */}
    <div className="grid grid-cols-3 gap-4">
      <SectionCard className="col-span-2">
        <SectionTitle>RFP Overview</SectionTitle>
        <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-sm leading-relaxed">
          Global Finance Corp. is seeking a strategic technology partner to consolidate six legacy enterprise systems
          into a unified, cloud-native platform. The goal is to reduce IT overhead by 40%, improve cross-functional
          data visibility, and accelerate time-to-insight for the finance and operations teams.
        </p>
        <div className="mt-4 grid grid-cols-2 gap-3">
          {[
            { label: "RFP No.",      value: "RFP-2024-002" },
            { label: "Client ID",    value: "CLI-0042" },
            { label: "Issued Date",  value: "Feb 14, 2024" },
            { label: "Due Date",     value: "May 1, 2024" },
            { label: "Budget Range", value: "$2.4M – $3.2M" },
            { label: "Priority",     value: "High" },
          ].map(({ label, value }) => (
            <div key={label}>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af] uppercase tracking-wide">{label}</p>
              <p className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-sm mt-0.5">{value}</p>
            </div>
          ))}
        </div>
      </SectionCard>

      <div className="space-y-4">
        {/* Team */}
        <SectionCard>
          <SectionTitle>Pre-Sales Team</SectionTitle>
          <div className="space-y-2.5">
            {[
              { name: "James Miller",  role: "RFP Owner",      initials: "JM", color: "#f59e0b" },
              { name: "Anika Rao",     role: "Solutions Arch.", initials: "AR", color: "#14b8a6" },
              { name: "Lena Hoffman",  role: "Bid Manager",    initials: "LH", color: "#0ea5e9" },
            ].map((m) => (
              <div key={m.name} className="flex items-center gap-2.5">
                <Avatar initials={m.initials} color={m.color} size={7} />
                <div>
                  <p className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-xs">{m.name}</p>
                  <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{m.role}</p>
                </div>
              </div>
            ))}
          </div>
        </SectionCard>

        {/* Key dates */}
        <SectionCard>
          <SectionTitle>Key Dates</SectionTitle>
          <div className="space-y-2">
            {[
              { label: "RFP Published",   date: "Feb 14" },
              { label: "Q&A Deadline",    date: "Mar 10" },
              { label: "Submission Due",  date: "May 1" },
              { label: "Decision Date",   date: "May 20" },
            ].map(({ label, date }) => (
              <div key={label} className="flex items-center justify-between">
                <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280]">{label}</span>
                <span className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-xs">{date}</span>
              </div>
            ))}
          </div>
        </SectionCard>
      </div>
    </div>

    {/* Requirements */}
    <SectionCard>
      <SectionTitle>Key Requirements</SectionTitle>
      <div className="grid grid-cols-2 gap-3">
        {[
          { title: "System Integration",       desc: "Consolidate 6 legacy platforms under a single API layer." },
          { title: "Cloud Migration",           desc: "Full migration to AWS or Azure within 18 months." },
          { title: "Compliance & Security",     desc: "SOC 2 Type II, ISO 27001, and GDPR compliance required." },
          { title: "Change Management",         desc: "Training and support for 2,400 end users across 8 offices." },
          { title: "SLA Commitment",            desc: "99.99% uptime guarantee with defined incident SLAs." },
          { title: "Analytics Platform",        desc: "Embedded BI dashboards for finance and operations teams." },
        ].map(({ title, desc }) => (
          <div key={title} className="flex gap-2.5 p-3 bg-[#f8f9fb] rounded-lg border border-[#f0f0f3]">
            <div className="w-1 h-1 rounded-full bg-[#6100ff] mt-1.5 flex-shrink-0" />
            <div>
              <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs">{title}</p>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#6b7280] mt-0.5 leading-snug">{desc}</p>
            </div>
          </div>
        ))}
      </div>
    </SectionCard>

    {/* Scope & Timeline */}
    <div className="grid grid-cols-2 gap-4">
      <SectionCard>
        <SectionTitle>Scope of Work</SectionTitle>
        <ul className="space-y-2">
          {[
            "Discovery & current-state assessment",
            "Solution architecture design",
            "Phased migration planning",
            "System integration & API development",
            "UAT support and go-live management",
            "12-month post-launch support SLA",
          ].map((item) => (
            <li key={item} className="flex items-start gap-2">
              <svg width="14" height="14" viewBox="0 0 16 16" className="mt-0.5 flex-shrink-0" fill="none">
                <circle cx="8" cy="8" r="7" fill="#f0ebff" />
                <path d="M5 8l2 2 4-4" stroke="#6100ff" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#4b5563] leading-snug">{item}</span>
            </li>
          ))}
        </ul>
      </SectionCard>

      <SectionCard>
        <SectionTitle>Indicative Timeline</SectionTitle>
        <div className="space-y-2.5">
          {[
            { phase: "Phase 1 — Discovery",     duration: "6 weeks",  bar: 25 },
            { phase: "Phase 2 — Architecture",  duration: "8 weeks",  bar: 35 },
            { phase: "Phase 3 — Build",         duration: "20 weeks", bar: 80 },
            { phase: "Phase 4 — Migration",     duration: "12 weeks", bar: 50 },
            { phase: "Phase 5 — UAT & Launch",  duration: "6 weeks",  bar: 25 },
          ].map(({ phase, duration, bar }) => (
            <div key={phase}>
              <div className="flex justify-between mb-1">
                <span className="[font-family:'Inter',Helvetica] text-xs text-[#4b5563]">{phase}</span>
                <span className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{duration}</span>
              </div>
              <div className="w-full h-1.5 bg-[#f0f0f3] rounded-full overflow-hidden">
                <div className="h-full bg-[#6100ff] rounded-full" style={{ width: `${bar}%` }} />
              </div>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>

    {/* Documents */}
    <SectionCard>
      <SectionTitle>Attached Documents</SectionTitle>
      <div className="grid grid-cols-3 gap-3">
        {[
          { name: "RFP Document v2.pdf",       size: "2.4 MB",  icon: "📄", date: "Feb 14, 2024" },
          { name: "Technical Specifications",   size: "1.1 MB",  icon: "📋", date: "Feb 18, 2024" },
          { name: "Vendor Questionnaire.xlsx",  size: "480 KB",  icon: "📊", date: "Feb 20, 2024" },
          { name: "NDA – GFC v1.1.pdf",        size: "320 KB",  icon: "🔒", date: "Mar 1, 2024"  },
          { name: "Budget Framework.pdf",       size: "760 KB",  icon: "💰", date: "Mar 5, 2024"  },
        ].map(({ name, size, icon, date }) => (
          <div key={name} className="flex items-center gap-3 p-3 bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg hover:border-[#6100ff] cursor-pointer group transition-colors">
            <span className="text-lg flex-shrink-0">{icon}</span>
            <div className="min-w-0">
              <p className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-xs truncate group-hover:text-[#6100ff]">{name}</p>
              <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{size} · {date}</p>
            </div>
          </div>
        ))}
        <button className="flex items-center justify-center gap-2 p-3 border-2 border-dashed border-[#dcdfe6] rounded-lg text-[#9ca3af] hover:border-[#6100ff] hover:text-[#6100ff] transition-colors cursor-pointer">
          <svg width="14" height="14" viewBox="0 0 18 18" fill="none"><path d="M9 3V15M3 9H15" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"/></svg>
          <span className="[font-family:'Inter',Helvetica] text-xs font-medium">Add file</span>
        </button>
      </div>
    </SectionCard>
  </div>
);

/* ─── RFQ tab ─── */
const RFQTab = () => (
  <div className="flex flex-col items-center justify-center py-24 text-center">
    <div className="w-16 h-16 rounded-2xl bg-[#f0ebff] flex items-center justify-center mb-5">
      <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round">
        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
        <polyline points="14 2 14 8 20 8" />
        <line x1="16" y1="13" x2="8" y2="13" />
        <line x1="16" y1="17" x2="8" y2="17" />
        <polyline points="10 9 9 9 8 9" />
      </svg>
    </div>
    <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-base mb-2">RFQ details will be added here</p>
    <p className="[font-family:'Inter',Helvetica] font-normal text-[#9ca3af] text-sm max-w-xs leading-relaxed">
      Request for Quotation content will appear in this tab once RFQs are created and linked to this RFP.
    </p>
    <button className="mt-6 flex items-center gap-2 px-4 py-2 bg-[#6100ff] hover:bg-[#4b00cc] rounded-lg text-white text-sm [font-family:'Inter',Helvetica] font-medium transition-colors">
      <svg width="14" height="14" viewBox="0 0 18 18" fill="none"><path d="M9 3V15M3 9H15" stroke="white" strokeWidth="1.6" strokeLinecap="round"/></svg>
      Create RFQ
    </button>
  </div>
);

/* ─── Latest Proposal Template tab ─── */
const ProposalTab = () => {
  const [activeSection, setActiveSection] = useState("exec");
  const sections = [
    { id: "exec",        label: "Executive Summary" },
    { id: "scope",       label: "Scope & Methodology" },
    { id: "audience",    label: "Audience Definition" },
    { id: "deliverables",label: "Deliverables" },
    { id: "timeline",    label: "Timeline" },
    { id: "assumptions", label: "Assumptions" },
  ];

  const sectionContent: Record<string, { heading: string; body: string }> = {
    exec: {
      heading: "Executive Summary",
      body: "This proposal outlines a comprehensive approach to consolidating Global Finance Corp.'s six legacy enterprise platforms into a modern, cloud-native infrastructure. Our solution leverages industry-proven migration frameworks, API-first architecture, and embedded analytics to deliver measurable ROI within 24 months.",
    },
    scope: {
      heading: "Scope & Methodology",
      body: "We will adopt an Agile-Waterfall hybrid delivery model across five phases: Discovery, Architecture, Build, Migration, and Hyper-care. Each phase is time-boxed with clear milestones and acceptance criteria agreed upon at kick-off.",
    },
    audience: {
      heading: "Audience Definition",
      body: "Primary stakeholders include the CIO, CFO, and Heads of Operations across eight regional offices. Secondary audience includes 2,400 end users who will require tailored change management and training programmes.",
    },
    deliverables: {
      heading: "Deliverables",
      body: "Key deliverables include: a unified data platform, API gateway, embedded BI dashboard suite, migration runbooks, UAT sign-off documentation, training materials, and a 12-month hyper-care support pack.",
    },
    timeline: {
      heading: "Timeline",
      body: "The full programme is estimated at 52 weeks from contract signature. Phase 1 (Discovery) begins week 1. Go-live is targeted for Q1 2026, with hyper-care running through Q4 2026.",
    },
    assumptions: {
      heading: "Assumptions",
      body: "This proposal assumes: (1) access to all legacy system documentation within 2 weeks of kick-off; (2) a dedicated client project manager and technical lead; (3) no regulatory changes affecting data residency requirements during the programme.",
    },
  };

  return (
    <div className="space-y-4">
      {/* Template header card */}
      <SectionCard>
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-base">
                Global Finance Corp. — Enterprise Proposal v2.1
              </h3>
              <StatusBadge label="In Review" color="blue" />
            </div>
            <div className="flex items-center gap-4 text-[11px] text-[#9ca3af] [font-family:'Inter',Helvetica]">
              <span>Version 2.1</span>
              <span>·</span>
              <span>Last updated Mar 22, 2024</span>
              <span>·</span>
              <span>Owner: James Miller</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {[
              { label: "Edit", icon: <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />, primary: false },
              { label: "Duplicate", icon: <><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></>, primary: false },
              { label: "Preview", icon: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>, primary: false },
              { label: "Use for Proposal", icon: <path d="M9 3V15M3 9H15" />, primary: true },
            ].map(({ label, icon, primary }) => (
              <button key={label} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium transition-colors whitespace-nowrap ${
                primary
                  ? "bg-[#6100ff] hover:bg-[#4b00cc] text-white"
                  : "bg-white border border-[#dcdfe6] hover:bg-[#f8f9fb] text-[#111]"
              }`}>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  {icon}
                </svg>
                {label}
              </button>
            ))}
          </div>
        </div>
      </SectionCard>

      {/* Metadata cards */}
      <div className="grid grid-cols-6 gap-3">
        {[
          { label: "Methodology",   value: "Agile-Waterfall Hybrid" },
          { label: "Target Market", value: "Enterprise Finance" },
          { label: "Sample Size",   value: "2,400 Users" },
          { label: "Deliverables",  value: "14 Items" },
          { label: "Timeline",      value: "52 Weeks" },
          { label: "Assumptions",   value: "3 Defined" },
        ].map(({ label, value }) => (
          <div key={label} className="bg-white border border-[#e5e7eb] rounded-xl p-3 text-center">
            <p className="[font-family:'Inter',Helvetica] text-[10px] text-[#9ca3af] uppercase tracking-wide mb-1">{label}</p>
            <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-xs leading-snug">{value}</p>
          </div>
        ))}
      </div>

      {/* Content area with section nav */}
      <div className="grid grid-cols-[200px_1fr] gap-4">
        {/* Section nav */}
        <div className="space-y-0.5">
          {sections.map((s) => (
            <button
              key={s.id}
              onClick={() => setActiveSection(s.id)}
              className={`w-full text-left px-3 py-2 rounded-lg text-xs [font-family:'Inter',Helvetica] transition-colors ${
                activeSection === s.id
                  ? "bg-[#f0ebff] text-[#6100ff] font-semibold"
                  : "text-[#6b7280] hover:bg-[#f8f9fb] hover:text-[#111] font-normal"
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {/* Section content */}
        <SectionCard>
          <div className="flex items-center justify-between mb-3">
            <h4 className="[font-family:'Inter',Helvetica] font-semibold text-[#111] text-sm">
              {sectionContent[activeSection].heading}
            </h4>
            <button className="flex items-center gap-1.5 px-2.5 py-1 text-[11px] text-[#6100ff] border border-[#dcdfe6] rounded-lg hover:bg-[#f0ebff] [font-family:'Inter',Helvetica] font-medium transition-colors">
              <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
                <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
              </svg>
              Edit
            </button>
          </div>
          <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b5563] text-sm leading-relaxed">
            {sectionContent[activeSection].body}
          </p>
        </SectionCard>
      </div>

      {/* Attachments */}
      <SectionCard>
        <SectionTitle>Reference Attachments</SectionTitle>
        <div className="grid grid-cols-4 gap-3">
          {[
            { name: "Proposal Draft v2.1.docx", size: "1.8 MB", icon: "📝" },
            { name: "Pricing Model.xlsx",        size: "640 KB", icon: "📊" },
            { name: "Case Study — FSI.pdf",      size: "2.1 MB", icon: "📄" },
            { name: "Architecture Diagram",      size: "880 KB", icon: "🗺️" },
          ].map(({ name, size, icon }) => (
            <div key={name} className="flex items-center gap-2.5 p-3 bg-[#f8f9fb] border border-[#e5e7eb] rounded-lg hover:border-[#6100ff] cursor-pointer group transition-colors">
              <span className="text-base flex-shrink-0">{icon}</span>
              <div className="min-w-0">
                <p className="[font-family:'Inter',Helvetica] font-medium text-[#111] text-xs truncate group-hover:text-[#6100ff]">{name}</p>
                <p className="[font-family:'Inter',Helvetica] text-[11px] text-[#9ca3af]">{size}</p>
              </div>
            </div>
          ))}
        </div>
      </SectionCard>

      {/* Activity strip */}
      <SectionCard>
        <SectionTitle>Version History</SectionTitle>
        <div className="space-y-2.5">
          {[
            { ver: "v2.1", by: "James Miller",  date: "Mar 22, 2024", note: "Updated scope section and assumptions" },
            { ver: "v2.0", by: "Anika Rao",     date: "Mar 15, 2024", note: "Architecture section rewritten" },
            { ver: "v1.5", by: "Lena Hoffman",  date: "Mar 5, 2024",  note: "Added pricing model and timeline" },
            { ver: "v1.0", by: "James Miller",  date: "Feb 28, 2024", note: "Initial draft created" },
          ].map(({ ver, by, date, note }) => (
            <div key={ver} className="flex items-center gap-4 py-2 border-b border-[#f0f0f3] last:border-b-0">
              <span className="[font-family:'Inter',Helvetica] font-semibold text-[#6100ff] text-xs w-8 flex-shrink-0">{ver}</span>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#111] w-28 flex-shrink-0">{by}</span>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] w-24 flex-shrink-0">{date}</span>
              <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280]">{note}</span>
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  );
};

/* ─── Main page ─── */
export const RfpDetailPage = (): JSX.Element => {
  const [activeTab, setActiveTab] = useState<TabId>("overview");

  const tabs: { id: TabId; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "rfq",      label: "RFQ" },
    { id: "proposal", label: "Latest Proposal Template" },
  ];

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#f6f8fa]">

      {/* ── Top navigation bar ── */}
      <header className="w-full h-16 bg-[#2e256a] flex items-center justify-between px-9 flex-shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/">
            <span className="[font-family:'Arial-Bold',Helvetica] font-bold text-white text-xl cursor-pointer hover:opacity-80 transition-opacity">
              Novus Insights
            </span>
          </Link>
          <img className="w-px h-6 opacity-40" alt="" src="/figmaAssets/vector-10.svg" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-[3px] opacity-60" />
            <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm opacity-80">Updated 7 minutes ago</span>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-[#f59e0b] flex items-center justify-center text-white text-xs font-bold">AH</div>
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm">Alex Hales</span>
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M4 6l4 4 4-4" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/></svg>
        </div>
      </header>

      {/* ── Breadcrumb ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-2.5 flex items-center gap-2">
        <Link href="/">
          <span className="[font-family:'Inter',Helvetica] text-xs text-[#9ca3af] hover:text-[#6100ff] cursor-pointer transition-colors">RFP's</span>
        </Link>
        <svg width="12" height="12" viewBox="0 0 12 12" fill="none"><path d="M4.5 3l3 3-3 3" stroke="#d1d5db" strokeWidth="1.2" strokeLinecap="round"/></svg>
        <span className="[font-family:'Inter',Helvetica] text-xs text-[#6b7280] font-medium">RFP-2024-002 — Global Finance Corp.</span>
      </div>

      {/* ── RFP Header card ── */}
      <div className="bg-white border-b border-[#e5e7eb] px-9 py-4">
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h1 className="[font-family:'Inter',Helvetica] font-bold text-[#111] text-xl tracking-tight">
                Enterprise Platform Consolidation
              </h1>
              <StatusBadge label="In Review" color="blue" />
              <StatusBadge label="High Priority" color="amber" />
            </div>
            <div className="flex items-center gap-5 text-xs [font-family:'Inter',Helvetica] text-[#6b7280]">
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M2 6h12M5 2v2M11 2v2M3 4h10a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H3a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                Due May 1, 2024
              </span>
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M8 2a6 6 0 1 0 0 12A6 6 0 0 0 8 2z" stroke="#9ca3af" strokeWidth="1.2"/><path d="M8 5v3l2 2" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                RFP-2024-002
              </span>
              <span className="flex items-center gap-1.5">
                <svg width="12" height="12" viewBox="0 0 16 16" fill="none"><path d="M13 12s0-2-5-2-5 2-5 2M8 7a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" stroke="#9ca3af" strokeWidth="1.2" strokeLinecap="round"/></svg>
                Global Finance Corp.
              </span>
              <span className="flex items-center gap-1.5">
                <div className="w-4 h-4 rounded-full bg-[#f59e0b] flex items-center justify-center text-white text-[8px] font-bold">JM</div>
                James Miller
              </span>
              <span className="flex items-center gap-1.5">
                3 RFQs linked
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex items-center gap-2 flex-shrink-0">
            {[
              { label: "Edit RFP",             primary: false },
              { label: "View Client Overview", primary: false },
              { label: "Share",                primary: false },
            ].map(({ label, primary }) => (
              <button key={label} className={`px-3 py-1.5 rounded-lg text-xs [font-family:'Inter',Helvetica] font-medium whitespace-nowrap transition-colors ${
                primary
                  ? "bg-[#6100ff] text-white hover:bg-[#4b00cc]"
                  : "bg-white border border-[#dcdfe6] text-[#111] hover:bg-[#f8f9fb]"
              }`}>
                {label}
              </button>
            ))}
            <button className="w-8 h-8 flex items-center justify-center bg-white border border-[#dcdfe6] rounded-lg hover:bg-[#f8f9fb] transition-colors">
              <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="3" r="1.2" fill="#6b7280"/><circle cx="8" cy="8" r="1.2" fill="#6b7280"/><circle cx="8" cy="13" r="1.2" fill="#6b7280"/></svg>
            </button>
          </div>
        </div>
      </div>

      {/* ── Main workspace layout ── */}
      <div className="flex flex-1 overflow-hidden">

        {/* Left: tabs + content */}
        <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">

          {/* Tab bar */}
          <div className="bg-white border-b border-[#e5e7eb] px-9 flex items-center gap-0 flex-shrink-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`relative px-4 py-3.5 [font-family:'Inter',Helvetica] text-sm font-medium transition-colors whitespace-nowrap ${
                  activeTab === tab.id
                    ? "text-[#6100ff]"
                    : "text-[#6b7280] hover:text-[#111]"
                }`}
              >
                {tab.label}
                {activeTab === tab.id && (
                  <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#6100ff] rounded-full" />
                )}
              </button>
            ))}
          </div>

          {/* Tab content */}
          <div className="flex-1 px-9 py-6">
            {activeTab === "overview"  && <OverviewTab />}
            {activeTab === "rfq"       && <RFQTab />}
            {activeTab === "proposal"  && <ProposalTab />}
          </div>
        </div>

        {/* Right: chat panel */}
        <aside className="w-[280px] flex-shrink-0 bg-white border-l border-[#e5e7eb] flex flex-col overflow-hidden">
          <ChatPanel />
        </aside>
      </div>
    </div>
  );
};
