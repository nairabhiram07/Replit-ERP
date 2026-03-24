import { useState } from "react";

type Scope = "Own" | "Team" | "Department" | "Global";
type Stage = "Draft" | "In Review" | "Approved" | "Rejected" | "Planning" | "Pending" | "Invoiced";
type Assignment = "Any" | "Assigned" | "Unassigned" | "Regardless of assignment" | "Only if formally assigned" | "Only if currently unassigned";

interface Capability {
  id: string;
  name: string;
  description: string;
  enabled: boolean;
  scope: Scope | null;
  stages: Stage[];
  assignment: Assignment | null;
  hasLock?: boolean;
  hasWarning?: boolean;
}

interface Module {
  name: string;
  capabilities: Capability[];
}

interface Role {
  id: string;
  name: string;
  description: string;
}

const roles: Role[] = [
  { id: "1", name: "Sales Manager", description: "Manages a team of sales executives and oversees pipeline." },
  { id: "2", name: "Sales Executive", description: "Handles individual sales quotas and customer relationships." },
  { id: "3", name: "Pre-Sales Analyst", description: "Supports sales with technical evaluations and RFQ p..." },
  { id: "4", name: "Operations Manager", description: "Oversees project delivery and resource allocation." },
  { id: "5", name: "Finance Manager", description: "Manages billing, invoicing, and financial reporting." },
  { id: "6", name: "System Administrator", description: "Full access to all system settings and user management." },
];

const modulesData: Module[] = [
  {
    name: "RFQ Module",
    capabilities: [
      { id: "rfq-view", name: "View RFQ", description: "Read-only access to Request for Quotation records.", enabled: true, scope: "Department", stages: ["Draft", "In Review", "Approved", "Rejected"], assignment: "Any" },
      { id: "rfq-edit", name: "Edit RFQ Scope", description: "Modify the requirements and scope of an existing RFQ.", enabled: true, scope: "Team", stages: ["Draft", "In Review"], assignment: "Assigned" },
      { id: "rfq-approve", name: "Approve RFQ", description: "Final sign-off on RFQs before they are sent to vendors.", enabled: false, scope: null, stages: [], assignment: null, hasWarning: true },
      { id: "rfq-delete", name: "Delete RFQ", description: "Permanently remove an RFQ record from the system.", enabled: false, scope: null, stages: [], assignment: null, hasWarning: true },
    ],
  },
  {
    name: "Study Module",
    capabilities: [
      { id: "study-design", name: "Manage Study Design", description: "Create and edit study methodologies and frameworks.", enabled: true, scope: "Team", stages: ["Planning"], assignment: "Any" },
      { id: "study-assign", name: "Assign Resources", description: "Allocate team members to specific study tasks.", enabled: false, scope: null, stages: [], assignment: null },
    ],
  },
  {
    name: "Finance Module",
    capabilities: [
      { id: "fin-view", name: "View Invoices", description: "Read-only access to billing and invoice records.", enabled: true, scope: "Own", stages: ["Pending", "Invoiced"], assignment: "Assigned" },
      { id: "fin-refund", name: "Issue Refunds", description: "Process monetary refunds to clients.", enabled: false, scope: null, stages: [], assignment: null, hasLock: true, hasWarning: true },
    ],
  },
  {
    name: "System Module",
    capabilities: [
      { id: "sys-users", name: "Manage Users", description: "Create, edit, or disable user accounts.", enabled: false, scope: null, stages: [], assignment: null, hasLock: true, hasWarning: true },
    ],
  },
];

const allStages: Stage[] = ["Draft", "In Review", "Approved", "Rejected"];
const allAssignments: Assignment[] = ["Regardless of assignment", "Only if formally assigned", "Only if currently unassigned"];
const allScopes: Scope[] = ["Own", "Team", "Department", "Global"];

const scopeColor = (s: Scope) =>
  s === "Own" ? "bg-[#111] text-white" :
  s === "Team" ? "bg-[#111] text-white" :
  s === "Department" ? "bg-[#111] text-white" :
  "bg-[#111] text-white";

const stageChipClass = "px-2.5 py-0.5 rounded-full border border-[#dcdfe6] text-[#3c3c3c] text-xs [font-family:'Inter',Helvetica] bg-white";

const Toggle = ({ on, onChange }: { on: boolean; onChange: () => void }) => (
  <button
    onClick={(e) => { e.stopPropagation(); onChange(); }}
    className={`relative w-10 h-6 rounded-full transition-colors flex-shrink-0 ${on ? "bg-[#6100ff]" : "bg-[#dcdfe6]"}`}
  >
    <span
      className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${on ? "translate-x-4" : "translate-x-0"}`}
    />
  </button>
);

export const RolesPermissionsSection = (): JSX.Element => {
  const [selectedRoleId, setSelectedRoleId] = useState("1");
  const [roleSearch, setRoleSearch] = useState("");
  const [capSearch, setCapSearch] = useState("");
  const [selectedCap, setSelectedCap] = useState<Capability | null>(null);
  const [modules, setModules] = useState(modulesData);
  const [panelCap, setPanelCap] = useState<Capability | null>(null);

  const filteredRoles = roles.filter(
    (r) =>
      r.name.toLowerCase().includes(roleSearch.toLowerCase()) ||
      r.description.toLowerCase().includes(roleSearch.toLowerCase())
  );

  const filteredModules = modules.map((m) => ({
    ...m,
    capabilities: m.capabilities.filter(
      (c) =>
        c.name.toLowerCase().includes(capSearch.toLowerCase()) ||
        c.description.toLowerCase().includes(capSearch.toLowerCase())
    ),
  })).filter((m) => m.capabilities.length > 0);

  const toggleCapability = (capId: string) => {
    setModules((prev) =>
      prev.map((m) => ({
        ...m,
        capabilities: m.capabilities.map((c) =>
          c.id === capId ? { ...c, enabled: !c.enabled } : c
        ),
      }))
    );
    if (panelCap?.id === capId) {
      setPanelCap((prev) => prev ? { ...prev, enabled: !prev.enabled } : null);
    }
  };

  const openPanel = (cap: Capability) => {
    setPanelCap({ ...cap });
    setSelectedCap(cap);
  };

  const closePanel = () => {
    setPanelCap(null);
    setSelectedCap(null);
  };

  const totalEnabled = modules.flatMap((m) => m.capabilities).filter((c) => c.enabled).length;

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between py-6">
        <div className="inline-flex items-center gap-4">
          <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px]">
            Roles &amp; Permissions
          </h2>
          <div className="inline-flex items-center px-2 py-1 bg-[#eaeaea] rounded-lg">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">
              {roles.length} roles
            </span>
          </div>
        </div>
        <button className="h-auto inline-flex items-center gap-2 px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] text-white rounded-lg transition-colors [font-family:'Inter',Helvetica] text-sm font-normal">
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 3V15M3 9H15" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Add Role
        </button>
      </div>

      {/* Three-column layout */}
      <div className="flex w-full gap-0 border border-[#dcdfe6] rounded-xl overflow-hidden bg-[#f9f8fd]" style={{ minHeight: 600 }}>

        {/* ── LEFT SIDEBAR: Role list ── */}
        <div className="w-[220px] flex-shrink-0 flex flex-col bg-white border-r border-[#dcdfe6]">
          {/* Search roles */}
          <div className="p-3 border-b border-[#dcdfe6]">
            <div className="flex items-center gap-2 h-8 px-3 bg-[#f6f8fa] rounded-lg border border-[#dcdfe6]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="6" cy="6" r="4.5" stroke="#878787" strokeWidth="1.3" />
                <path d="M9.5 9.5L12 12" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                className="[font-family:'Inter',Helvetica] text-xs text-[#3c3c3c] bg-transparent border-none outline-none w-full placeholder:text-[#878787]"
                placeholder="Search roles..."
                value={roleSearch}
                onChange={(e) => setRoleSearch(e.target.value)}
              />
            </div>
          </div>

          {/* Role items */}
          <div className="flex-1 overflow-y-auto py-1">
            {filteredRoles.map((role) => {
              const isActive = role.id === selectedRoleId;
              return (
                <button
                  key={role.id}
                  onClick={() => setSelectedRoleId(role.id)}
                  className={`w-full text-left px-4 py-3 border-l-2 transition-colors ${
                    isActive
                      ? "border-l-[#6100ff] bg-[#f0ebff]"
                      : "border-l-transparent hover:bg-[#f6f8fa]"
                  }`}
                >
                  <div className={`[font-family:'Inter',Helvetica] font-medium text-sm flex items-center gap-1.5 ${isActive ? "text-[#6100ff]" : "text-[#111111]"}`}>
                    {isActive && <div className="w-1.5 h-1.5 rounded-full bg-[#6100ff] flex-shrink-0" />}
                    {role.name}
                  </div>
                  <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5 line-clamp-2">
                    {role.description}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Create New Role */}
          <div className="p-3 border-t border-[#dcdfe6]">
            <button className="w-full flex items-center justify-center gap-1.5 py-2 [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:text-[#6100ff] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 2V12M2 7H12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
              Create New Role
            </button>
          </div>
        </div>

        {/* ── MAIN CONTENT: Capabilities per module ── */}
        <div className={`flex-1 flex flex-col min-w-0 transition-all ${panelCap ? "border-r border-[#dcdfe6]" : ""}`}>
          {/* Role title bar */}
          <div className="px-5 py-3 border-b border-[#dcdfe6] bg-white flex items-center justify-between">
            <div>
              <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm">
                {roles.find((r) => r.id === selectedRoleId)?.name}
              </span>
              <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs ml-2">
                {roles.find((r) => r.id === selectedRoleId)?.description}
              </span>
            </div>
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs underline cursor-pointer">
              {totalEnabled} capabilities enabled
            </span>
          </div>

          {/* Search + Scope/Stage/Assignment toggle */}
          <div className="px-5 py-3 border-b border-[#dcdfe6] bg-white flex items-center justify-between gap-4">
            <div className="flex h-8 items-center gap-2 px-3 bg-[#f6f8fa] rounded-lg border border-[#dcdfe6] w-[240px]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="6" cy="6" r="4.5" stroke="#878787" strokeWidth="1.3" />
                <path d="M9.5 9.5L12 12" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                className="[font-family:'Inter',Helvetica] text-xs text-[#3c3c3c] bg-transparent border-none outline-none w-full placeholder:text-[#878787]"
                placeholder="Search capabilities..."
                value={capSearch}
                onChange={(e) => setCapSearch(e.target.value)}
              />
            </div>

            {/* Radio group: Scope / Stage / Assignment */}
            <div className="flex items-center gap-4">
              {["Scope", "Stage", "Assignment"].map((opt, i) => (
                <label key={opt} className="flex items-center gap-1.5 cursor-pointer">
                  <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center ${i === 0 ? "border-[#6100ff] bg-[#6100ff]" : "border-[#dcdfe6]"}`}>
                    {i === 0 && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                  </div>
                  <span className="[font-family:'Inter',Helvetica] text-xs text-[#3c3c3c]">{opt}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Modules */}
          <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-4">
            {filteredModules.map((mod) => {
              const enabledCount = mod.capabilities.filter((c) => c.enabled).length;
              return (
                <div key={mod.name} className="bg-white rounded-xl border border-[#dcdfe6] overflow-hidden">
                  {/* Module header */}
                  <div className="flex items-center justify-between px-5 py-3 border-b border-[#dcdfe6] bg-[#f9f8fd]">
                    <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm">
                      {mod.name}
                    </span>
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">
                      {enabledCount} / {mod.capabilities.length} enabled
                    </span>
                  </div>

                  {/* Capability rows */}
                  {mod.capabilities.map((cap, idx) => {
                    const isSelected = selectedCap?.id === cap.id;
                    const extraStages = cap.stages.length > 2 ? cap.stages.length - 2 : 0;
                    const visibleStages = cap.stages.slice(0, 2);

                    return (
                      <div
                        key={cap.id}
                        onClick={() => openPanel(cap)}
                        className={`flex items-center gap-4 px-5 py-3.5 cursor-pointer transition-colors border-l-2 ${
                          isSelected
                            ? "bg-[#f0ebff] border-l-[#6100ff]"
                            : "border-l-transparent hover:bg-[#f9f8fd]"
                        } ${idx < mod.capabilities.length - 1 ? "border-b border-[#f0f0f0]" : ""}`}
                      >
                        {/* Toggle */}
                        <div onClick={(e) => e.stopPropagation()}>
                          <Toggle on={cap.enabled} onChange={() => toggleCapability(cap.id)} />
                        </div>

                        {/* Name + description */}
                        <div className="w-[200px] flex-shrink-0">
                          <div className="flex items-center gap-1.5">
                            <span className={`[font-family:'Inter',Helvetica] font-medium text-sm ${cap.enabled ? "text-[#111111]" : "text-[#9ca3af]"}`}>
                              {cap.name}
                            </span>
                            {cap.hasLock && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <rect x="2" y="5" width="8" height="6" rx="1" stroke="#f59e0b" strokeWidth="1.2" />
                                <path d="M4 5V3.5a2 2 0 014 0V5" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" />
                              </svg>
                            )}
                            {cap.hasWarning && (
                              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                                <path d="M6 1L11 10H1L6 1Z" stroke="#f59e0b" strokeWidth="1.2" strokeLinejoin="round" />
                                <path d="M6 5V7" stroke="#f59e0b" strokeWidth="1.2" strokeLinecap="round" />
                                <circle cx="6" cy="8.5" r="0.5" fill="#f59e0b" />
                              </svg>
                            )}
                          </div>
                          <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5 truncate">
                            {cap.description}
                          </div>
                        </div>

                        {/* Tags or No access */}
                        <div className="flex-1 flex items-center gap-2 flex-wrap min-w-0">
                          {cap.enabled && cap.scope ? (
                            <>
                              <span className={`px-2.5 py-0.5 rounded-full text-xs [font-family:'Inter',Helvetica] font-medium ${scopeColor(cap.scope)}`}>
                                {cap.scope}
                              </span>
                              {visibleStages.map((s) => (
                                <span key={s} className={stageChipClass}>{s}</span>
                              ))}
                              {extraStages > 0 && (
                                <span className={stageChipClass}>+{extraStages}</span>
                              )}
                              {cap.assignment && (
                                <span className={stageChipClass}>{cap.assignment}</span>
                              )}
                            </>
                          ) : (
                            <span className="[font-family:'Inter',Helvetica] font-normal text-[#9ca3af] text-sm">
                              No access
                            </span>
                          )}
                        </div>

                        {/* Chevron */}
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0">
                          <path
                            d={isSelected ? "M6 4L10 8L6 12" : "M6 4L10 8L6 12"}
                            stroke={isSelected ? "#6100ff" : "#9ca3af"}
                            strokeWidth="1.5"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              );
            })}
          </div>
        </div>

        {/* ── RIGHT PANEL: Capability detail ── */}
        {panelCap && (
          <div className="w-[300px] flex-shrink-0 flex flex-col bg-white border-l border-[#dcdfe6]">
            {/* Panel header */}
            <div className="flex items-start justify-between px-4 py-3 border-b border-[#dcdfe6]">
              <div>
                <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs uppercase tracking-wide mb-0.5">
                  {filteredModules.find((m) => m.capabilities.some((c) => c.id === panelCap.id))?.name ?? ""}
                </div>
                <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm">
                  {panelCap.name}
                </div>
                <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5">
                  {panelCap.description}
                </div>
              </div>
              <button onClick={closePanel} className="text-[#9ca3af] hover:text-[#111] flex-shrink-0 ml-2 mt-0.5">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M4 4L12 12M12 4L4 12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-5">
              {/* Enable Capability */}
              <div className="flex items-center justify-between">
                <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Enable Capability</span>
                <Toggle on={panelCap.enabled} onChange={() => toggleCapability(panelCap.id)} />
              </div>

              {/* Effect preview */}
              <div className="bg-[#1a1035] rounded-lg p-3">
                <div className="flex items-center gap-1.5 mb-1.5">
                  <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                    <circle cx="6" cy="6" r="5" stroke="#a78bfa" strokeWidth="1.2" />
                    <path d="M6 5V8" stroke="#a78bfa" strokeWidth="1.2" strokeLinecap="round" />
                    <circle cx="6" cy="3.5" r="0.5" fill="#a78bfa" />
                  </svg>
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#a78bfa] text-xs uppercase tracking-wide">
                    Effect Preview
                  </span>
                </div>
                <p className="[font-family:'Inter',Helvetica] font-normal text-white text-xs leading-relaxed">
                  {panelCap.enabled
                    ? `This role can ${panelCap.name.toLowerCase()} for records in any stage, and within their department.`
                    : `This capability is currently disabled. Enable it to grant access.`}
                </p>
              </div>

              {/* Data Scope */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Data Scope</span>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">Which records?</span>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  {allScopes.map((s) => (
                    <button
                      key={s}
                      onClick={() => {
                        const cap = { ...panelCap, scope: s as Scope };
                        setPanelCap(cap);
                        setModules((prev) =>
                          prev.map((m) => ({
                            ...m,
                            capabilities: m.capabilities.map((c) => (c.id === panelCap.id ? cap : c)),
                          }))
                        );
                      }}
                      className={`px-3 py-2 rounded-lg border text-sm [font-family:'Inter',Helvetica] transition-colors ${
                        panelCap.scope === s
                          ? "border-[#6100ff] bg-[#f0ebff] text-[#6100ff] font-medium"
                          : "border-[#dcdfe6] bg-white text-[#3c3c3c] hover:border-[#6100ff]"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>

              {/* Allowed Stages */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Allowed Stages</span>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">When?</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {allStages.map((s) => {
                    const active = panelCap.stages.includes(s);
                    return (
                      <button
                        key={s}
                        onClick={() => {
                          const stages = active
                            ? panelCap.stages.filter((st) => st !== s)
                            : [...panelCap.stages, s];
                          const cap = { ...panelCap, stages };
                          setPanelCap(cap);
                          setModules((prev) =>
                            prev.map((m) => ({
                              ...m,
                              capabilities: m.capabilities.map((c) => (c.id === panelCap.id ? cap : c)),
                            }))
                          );
                        }}
                        className={`px-3 py-1 rounded-full border text-xs [font-family:'Inter',Helvetica] transition-colors ${
                          active
                            ? "border-[#6100ff] bg-[#f0ebff] text-[#6100ff] font-medium"
                            : "border-[#dcdfe6] bg-white text-[#3c3c3c] hover:border-[#6100ff]"
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Assignment Rule */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Assignment Rule</span>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">Who owns it?</span>
                </div>
                <div className="flex flex-col gap-2">
                  {allAssignments.map((a) => {
                    const isSelected = panelCap.assignment === a;
                    return (
                      <label
                        key={a}
                        onClick={() => {
                          const cap = { ...panelCap, assignment: a };
                          setPanelCap(cap);
                          setModules((prev) =>
                            prev.map((m) => ({
                              ...m,
                              capabilities: m.capabilities.map((c) => (c.id === panelCap.id ? cap : c)),
                            }))
                          );
                        }}
                        className={`flex items-center gap-2.5 px-3 py-2.5 rounded-lg border cursor-pointer transition-colors ${
                          isSelected
                            ? "border-[#6100ff] bg-[#f0ebff]"
                            : "border-[#dcdfe6] bg-white hover:border-[#d4bbff]"
                        }`}
                      >
                        <div className={`w-3.5 h-3.5 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${isSelected ? "border-[#6100ff]" : "border-[#dcdfe6]"}`}>
                          {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-[#6100ff]" />}
                        </div>
                        <span className={`[font-family:'Inter',Helvetica] text-xs ${isSelected ? "text-[#6100ff] font-medium" : "text-[#3c3c3c]"}`}>
                          {a}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>

              {/* Advanced conditional logic */}
              <button className="flex items-center gap-1.5 [font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs hover:underline">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M6 2V10M2 6H10" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
                Add Advanced Conditional Logic
              </button>
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#9ca3af] text-xs -mt-3">
                e.g., Only if RFQ value is &lt; $50,000
              </p>
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between px-4 py-3 border-t border-[#dcdfe6] bg-[#f9f8fd]">
              <button
                onClick={closePanel}
                className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:text-[#111]"
              >
                Discard Edits
              </button>
              <button
                onClick={closePanel}
                className="px-4 py-1.5 bg-[#6100ff] hover:bg-[#4b1c89] text-white text-sm [font-family:'Inter',Helvetica] font-medium rounded-lg transition-colors"
              >
                Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
