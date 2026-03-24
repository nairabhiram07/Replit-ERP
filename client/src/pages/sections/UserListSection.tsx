import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { RolesPermissionsSection } from "./RolesPermissionsSection";
import { TeamsSection } from "./TeamsSection";
import { HierarchySection } from "./HierarchySection";
import { AuditLogSection } from "./AuditLogSection";
import { InviteUserModal } from "./InviteUserModal";

const tabs = [
  { label: "User", icon: "/figmaAssets/user-line.svg", alt: "User line" },
  { label: "Roles and Permissions", icon: "/figmaAssets/shield-line.svg", alt: "Shield line" },
  { label: "Teams", icon: "/figmaAssets/remix-icons-line-user-group-line.svg", alt: "Remix icons line" },
  { label: "Hierarchy", icon: "/figmaAssets/building-line.svg", alt: "Building line" },
  { label: "Audit", icon: "/figmaAssets/file-line.svg", alt: "File line" },
];

interface Delegation {
  delegatedTo: string;
  delegatedToInitial: string;
  delegatedToColor: string;
  role: string;
  permissions: string[];
  startDate: string;
  endDate: string;
}

interface User {
  name: string;
  avatarInitial: string;
  avatarColor: string;
  email: string;
  role: string;
  department: string;
  team: string;
  manager: string;
  status: "Active" | "Inactive" | "Pending";
  lastActive: string;
  canDo: string[];
  cannotDo: string[];
  recentActivity: { action: string; time: string }[];
  delegation?: Delegation;
}

const avatarColors = ["#6100ff", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444", "#8b5cf6", "#ec4899", "#14b8a6"];

const users: User[] = [
  {
    name: "Abhiram Nair",
    avatarInitial: "A",
    avatarColor: avatarColors[0],
    email: "abhiram.nair@novus.com",
    role: "CEO",
    department: "Head",
    team: "Leadership",
    manager: "—",
    status: "Active",
    lastActive: "Just now",
    canDo: ["Approve all RFPs", "Access finance data", "Manage system settings", "View all departments"],
    cannotDo: [],
    recentActivity: [
      { action: "Approved RFP #2024-089", time: "10:30 AM today" },
      { action: "Logged in", time: "09:00 AM today" },
      { action: "Updated board resolution", time: "03:15 PM yesterday" },
    ],
  },
  {
    name: "Bella Thompson",
    avatarInitial: "B",
    avatarColor: avatarColors[1],
    email: "bella.thompson@novus.com",
    role: "Team Lead",
    department: "Sales",
    team: "CATI Team",
    manager: "Abhiram Nair",
    status: "Active",
    lastActive: "2 hours ago",
    canDo: ["Create RFQ", "Edit team RFQs", "Approve RFQs up to $50k", "Manage vendors"],
    cannotDo: ["Access finance data", "Approve RFQs over $50k", "Modify system settings"],
    recentActivity: [
      { action: "Approved RFQ-8821", time: "10:30 AM today" },
      { action: "Logged in", time: "09:00 AM today" },
      { action: "Updated vendor profile (TechCorp)", time: "03:15 PM yesterday" },
      { action: "Created RFQ-8821", time: "11:00 AM yesterday" },
      { action: "Commented on PO-992", time: "09:45 AM yesterday" },
    ],
    delegation: {
      delegatedTo: "Carlos Mendoza",
      delegatedToInitial: "C",
      delegatedToColor: avatarColors[2],
      role: "Team Lead",
      permissions: ["Approve RFQ", "Sign Contracts"],
      startDate: "24/03/2026",
      endDate: "31/03/2026",
    },
  },
  {
    name: "Carlos Mendoza",
    avatarInitial: "C",
    avatarColor: avatarColors[2],
    email: "carlos.mendoza@novus.com",
    role: "Business Executive",
    department: "Pre-Sales",
    team: "CAVI Team",
    manager: "Bella Thompson",
    status: "Active",
    lastActive: "Yesterday",
    canDo: ["Create RFQ", "View team data", "Submit expense claims"],
    cannotDo: ["Approve RFQs", "Modify system settings", "Access finance data"],
    recentActivity: [
      { action: "Submitted RFQ-9002", time: "02:00 PM yesterday" },
      { action: "Logged in", time: "09:15 AM yesterday" },
    ],
  },
  {
    name: "Diana Kim",
    avatarInitial: "D",
    avatarColor: avatarColors[3],
    email: "diana.kim@novus.com",
    role: "Project Manager",
    department: "Sales",
    team: "CATI Team",
    manager: "Abhiram Nair",
    status: "Inactive",
    lastActive: "3 days ago",
    canDo: ["Manage project timelines", "Assign tasks", "View team RFPs"],
    cannotDo: ["Approve finance requests", "Modify roles"],
    recentActivity: [
      { action: "Updated project Phoenix milestones", time: "3 days ago" },
      { action: "Reviewed RFP-7741", time: "4 days ago" },
    ],
  },
  {
    name: "Ethan Park",
    avatarInitial: "E",
    avatarColor: avatarColors[4],
    email: "ethan.park@novus.com",
    role: "Sales Director",
    department: "Sales",
    team: "CAVI Team",
    manager: "Abhiram Nair",
    status: "Active",
    lastActive: "1 hour ago",
    canDo: ["Approve RFQs up to $100k", "Manage sales team", "View finance summaries"],
    cannotDo: ["Modify system settings", "Approve expenses over limit"],
    recentActivity: [
      { action: "Approved RFQ-8900", time: "1 hour ago" },
      { action: "Reviewed sales pipeline", time: "09:00 AM today" },
      { action: "Met with TechGen Ltd", time: "Yesterday" },
    ],
    delegation: {
      delegatedTo: "Fiona Chen",
      delegatedToInitial: "F",
      delegatedToColor: avatarColors[5],
      role: "Sales Director",
      permissions: ["Approve RFQ", "Approve Discount"],
      startDate: "22/03/2026",
      endDate: "28/03/2026",
    },
  },
  {
    name: "Fiona Chen",
    avatarInitial: "F",
    avatarColor: avatarColors[5],
    email: "fiona.chen@novus.com",
    role: "Marketing Lead",
    department: "Pre-Sales",
    team: "CAVI Team",
    manager: "Ethan Park",
    status: "Active",
    lastActive: "30 min ago",
    canDo: ["Create marketing RFPs", "Manage vendor relationships", "View team analytics"],
    cannotDo: ["Approve RFQs over $20k", "Modify system settings"],
    recentActivity: [
      { action: "Submitted RFP #2024-093", time: "30 min ago" },
      { action: "Updated vendor profile", time: "Yesterday" },
    ],
  },
  {
    name: "Gabriel Lee",
    avatarInitial: "G",
    avatarColor: avatarColors[6],
    email: "gabriel.lee@novus.com",
    role: "Financial Analyst",
    department: "Pre-Sales",
    team: "CATI Team",
    manager: "Ethan Park",
    status: "Pending",
    lastActive: "5 hours ago",
    canDo: ["View financial reports", "Create expense claims"],
    cannotDo: ["Approve finance requests", "Access payroll data"],
    recentActivity: [
      { action: "Submitted expense claim #EXP-401", time: "5 hours ago" },
    ],
  },
  {
    name: "Hannah Martinez",
    avatarInitial: "H",
    avatarColor: avatarColors[7],
    email: "hannah.martinez@novus.com",
    role: "Product Manager",
    department: "Operations",
    team: "CATI Team",
    manager: "Abhiram Nair",
    status: "Active",
    lastActive: "4 hours ago",
    canDo: ["Create product RFPs", "Manage roadmap", "View all product data"],
    cannotDo: ["Approve finance requests", "Modify user roles"],
    recentActivity: [
      { action: "Updated product roadmap", time: "4 hours ago" },
      { action: "Reviewed RFP-7800", time: "Yesterday" },
    ],
  },
  {
    name: "Ishaan Patel",
    avatarInitial: "I",
    avatarColor: avatarColors[0],
    email: "ishaan.patel@novus.com",
    role: "Operations Manager",
    department: "Operations",
    team: "CAVI Team",
    manager: "Abhiram Nair",
    status: "Active",
    lastActive: "Today, 9:00 AM",
    canDo: ["Manage operations team", "Approve ops expenses", "View all ops data"],
    cannotDo: ["Approve RFQs over $50k", "Modify system settings"],
    recentActivity: [
      { action: "Logged in", time: "09:00 AM today" },
      { action: "Reviewed ops report", time: "Yesterday" },
    ],
  },
  {
    name: "Jasmine Rodriguez",
    avatarInitial: "J",
    avatarColor: avatarColors[1],
    email: "jasmine.rodriguez@novus.com",
    role: "Tech Lead",
    department: "Operations",
    team: "CATI Team",
    manager: "Ishaan Patel",
    status: "Active",
    lastActive: "15 min ago",
    canDo: ["Manage technical projects", "Approve dev RFPs", "Access system logs"],
    cannotDo: ["Approve finance requests", "Modify user roles"],
    recentActivity: [
      { action: "Created team: Pre-Sales East", time: "15 min ago" },
      { action: "Reviewed tech RFP", time: "Yesterday" },
    ],
  },
  {
    name: "Karan Singh",
    avatarInitial: "K",
    avatarColor: avatarColors[2],
    email: "karan.singh@novus.com",
    role: "Creative Director",
    department: "Pre-Sales",
    team: "CAVI Team",
    manager: "Bella Thompson",
    status: "Inactive",
    lastActive: "1 week ago",
    canDo: ["Manage creative projects", "View team RFPs"],
    cannotDo: ["Approve RFQs", "Access finance data"],
    recentActivity: [
      { action: "Last login", time: "1 week ago" },
    ],
  },
];

const statusConfig = {
  Active:   { bg: "#dcfce7", text: "#166534", dot: "#22c55e" },
  Inactive: { bg: "#f1f2f5", text: "#2f3948", dot: "#9ca3af" },
  Pending:  { bg: "#fef9c3", text: "#854d0e", dot: "#eab308" },
};

const allDepartments = Array.from(new Set(users.map((u) => u.department)));
const allTeams       = Array.from(new Set(users.map((u) => u.team)));
const allRoles       = Array.from(new Set(users.map((u) => u.role)));

const FilterDropdown = ({
  label, options, value, onChange,
}: { label: string; options: string[]; value: string; onChange: (v: string) => void }) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 pl-3 pr-8 rounded-lg border text-sm appearance-none cursor-pointer outline-none [font-family:'Inter',Helvetica] transition-colors ${
        value ? "border-[#6100ff] bg-[#f0ebff] text-[#6100ff] font-medium" : "border-[#dcdfe6] bg-white text-[#3c3c3c]"
      }`}
    >
      <option value="">{label}</option>
      {options.map((o) => <option key={o} value={o}>{o}</option>)}
    </select>
    <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path d="M3 4.5L6 7.5L9 4.5" stroke={value ? "#6100ff" : "#878787"} strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  </div>
);

/* ─── Create Delegation Modal ─── */
const PERMISSION_OPTIONS = [
  { id: "approve_rfq",      label: "Approve RFQ",      desc: "Request for Quotation approvals" },
  { id: "approve_discount", label: "Approve Discount",  desc: "Up to allowed margin limit" },
  { id: "sign_contracts",   label: "Sign Contracts",    desc: "Standard vendor agreements" },
  { id: "approve_expenses", label: "Approve Expenses",  desc: "T&E approvals for team" },
];

interface CreateDelegationModalProps {
  open: boolean;
  forUser: User | null;
  onClose: () => void;
  onConfirm: (delegation: Delegation) => void;
}

const CreateDelegationModal = ({ open, forUser, onClose, onConfirm }: CreateDelegationModalProps): JSX.Element | null => {
  const [delegateTo, setDelegateTo]   = useState("");
  const [scope, setScope]             = useState<"own" | "team">("own");
  const [maxLimit, setMaxLimit]       = useState("");
  const [perms, setPerms]             = useState<string[]>([]);
  const [startDate, setStartDate]     = useState("");
  const [endDate, setEndDate]         = useState("");
  const [permError, setPermError]     = useState(false);

  if (!open || !forUser) return null;

  const otherUsers = users.filter((u) => u.name !== forUser.name);

  const togglePerm = (id: string) => {
    setPerms((prev) => prev.includes(id) ? prev.filter((p) => p !== id) : [...prev, id]);
    setPermError(false);
  };

  const canSubmit = delegateTo !== "" && perms.length > 0 && startDate !== "" && endDate !== "";

  const handleSubmit = () => {
    if (perms.length === 0) { setPermError(true); return; }
    const target = otherUsers.find((u) => u.name === delegateTo)!;
    onConfirm({
      delegatedTo: target.name,
      delegatedToInitial: target.avatarInitial,
      delegatedToColor: target.avatarColor,
      role: forUser.role,
      permissions: perms.map((id) => PERMISSION_OPTIONS.find((p) => p.id === id)!.label),
      startDate: startDate || "—",
      endDate: endDate || "—",
    });
    setDelegateTo(""); setScope("own"); setMaxLimit(""); setPerms([]); setStartDate(""); setEndDate(""); setPermError(false);
  };

  const handleClose = () => {
    setDelegateTo(""); setScope("own"); setMaxLimit(""); setPerms([]); setStartDate(""); setEndDate(""); setPermError(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40" onClick={handleClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-[560px] max-h-[92vh] overflow-y-auto z-10">
        {/* Modal header */}
        <div className="flex items-center justify-between px-6 pt-6 pb-4">
          <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-lg">Create Delegation</span>
          <button onClick={handleClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f6f8fa] text-[#878787] hover:text-[#111111] transition-colors">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="px-6 pb-6 flex flex-col gap-5">
          {/* Security warning */}
          <div className="flex gap-3 px-4 py-3 bg-[#fffbeb] border border-[#fde68a] rounded-xl">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="flex-shrink-0 mt-0.5">
              <path d="M10 2L2 17H18L10 2Z" stroke="#d97706" strokeWidth="1.5" strokeLinejoin="round" />
              <path d="M10 8V12" stroke="#d97706" strokeWidth="1.5" strokeLinecap="round" />
              <circle cx="10" cy="14.5" r="0.75" fill="#d97706" />
            </svg>
            <div>
              <p className="[font-family:'Inter',Helvetica] font-semibold text-[#b45309] text-sm">Security Warning</p>
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#b45309] text-sm mt-0.5 leading-relaxed">
                This user will act on your behalf. Any actions taken by the delegatee during this period will carry your level of authorization. Ensure you trust the selected user.
              </p>
            </div>
          </div>

          {/* Delegate To */}
          <div className="flex flex-col gap-2">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Delegate To <span className="text-[#ef4444]">*</span>
            </label>
            <div className="relative">
              <select
                value={delegateTo}
                onChange={(e) => setDelegateTo(e.target.value)}
                className="w-full h-10 pl-3 pr-10 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] text-sm text-[#3c3c3c] appearance-none outline-none focus:border-[#6100ff] transition-colors bg-white"
              >
                <option value="">Search or select a user...</option>
                {otherUsers.map((u) => <option key={u.name} value={u.name}>{u.name} — {u.role}</option>)}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="#878787" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Scope + Max Approval Limit */}
          <div className="flex gap-6 items-start">
            <div className="flex flex-col gap-2">
              <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Scope</label>
              <div className="flex items-center gap-5">
                <label className="flex items-center gap-2 cursor-pointer">
                  <div
                    onClick={() => setScope("own")}
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center cursor-pointer ${scope === "own" ? "border-[#6100ff]" : "border-[#dcdfe6]"}`}
                  >
                    {scope === "own" && <div className="w-2 h-2 rounded-full bg-[#6100ff]" />}
                  </div>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">Own Data Only</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer">
                  <div
                    onClick={() => setScope("team")}
                    className={`w-4 h-4 rounded-full border-2 flex items-center justify-center cursor-pointer ${scope === "team" ? "border-[#6100ff]" : "border-[#dcdfe6]"}`}
                  >
                    {scope === "team" && <div className="w-2 h-2 rounded-full bg-[#6100ff]" />}
                  </div>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">Team / Department</span>
                </label>
              </div>
            </div>
            <div className="flex flex-col gap-2 flex-1">
              <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
                Max Approval Limit <span className="text-[#878787] font-normal">(Optional)</span>
              </label>
              <div className="flex items-center h-10 rounded-lg border border-[#dcdfe6] overflow-hidden bg-white focus-within:border-[#6100ff] transition-colors">
                <span className="px-3 [font-family:'Inter',Helvetica] text-sm text-[#878787] border-r border-[#dcdfe6] h-full flex items-center bg-[#f6f8fa]">$</span>
                <input
                  type="number"
                  placeholder="e.g. 50000"
                  value={maxLimit}
                  onChange={(e) => setMaxLimit(e.target.value)}
                  className="flex-1 px-3 [font-family:'Inter',Helvetica] text-sm text-[#111111] bg-transparent border-none outline-none"
                />
                <span className="px-3 [font-family:'Inter',Helvetica] text-sm text-[#878787] border-l border-[#dcdfe6] h-full flex items-center bg-[#f6f8fa]">USD</span>
              </div>
            </div>
          </div>

          {/* Permissions */}
          <div className="flex flex-col gap-2">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Permissions <span className="text-[#ef4444]">*</span>
            </label>
            <div className="grid grid-cols-2 gap-3">
              {PERMISSION_OPTIONS.map((perm) => {
                const checked = perms.includes(perm.id);
                return (
                  <button
                    key={perm.id}
                    type="button"
                    onClick={() => togglePerm(perm.id)}
                    className={`flex items-start gap-3 p-3 rounded-xl border text-left transition-colors ${
                      checked ? "border-[#6100ff] bg-[#f0ebff]" : "border-[#dcdfe6] bg-white hover:border-[#c4b5fd]"
                    }`}
                  >
                    <div className={`w-4 h-4 mt-0.5 rounded border-2 flex items-center justify-center flex-shrink-0 transition-colors ${checked ? "border-[#6100ff] bg-[#6100ff]" : "border-[#dcdfe6]"}`}>
                      {checked && (
                        <svg width="10" height="8" viewBox="0 0 10 8" fill="none">
                          <path d="M1 4L3.5 6.5L9 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                      )}
                    </div>
                    <div>
                      <p className={`[font-family:'Inter',Helvetica] font-medium text-sm ${checked ? "text-[#6100ff]" : "text-[#111111]"}`}>{perm.label}</p>
                      <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5">{perm.desc}</p>
                    </div>
                  </button>
                );
              })}
            </div>
            {permError && (
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-sm">Please select at least one permission.</p>
            )}
          </div>

          {/* Duration */}
          <div className="flex flex-col gap-2">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Duration <span className="text-[#ef4444]">*</span>
            </label>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2 h-10 px-3 bg-white rounded-lg border border-[#dcdfe6] flex-1 focus-within:border-[#6100ff] transition-colors">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-[#878787]">
                  <rect x="1" y="3" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M1 7H15" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M5 1V4M11 1V4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <input
                  type="date"
                  value={startDate}
                  onChange={(e) => setStartDate(e.target.value)}
                  className="flex-1 [font-family:'Inter',Helvetica] text-sm text-[#6100ff] bg-transparent border-none outline-none"
                />
              </div>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-[#878787]">
                <path d="M3 8H13M10 5L13 8L10 11" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <div className="flex items-center gap-2 h-10 px-3 bg-white rounded-lg border border-[#dcdfe6] flex-1 focus-within:border-[#6100ff] transition-colors">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" className="flex-shrink-0 text-[#878787]">
                  <rect x="1" y="3" width="14" height="12" rx="2" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M1 7H15" stroke="currentColor" strokeWidth="1.3" />
                  <path d="M5 1V4M11 1V4" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <input
                  type="date"
                  value={endDate}
                  onChange={(e) => setEndDate(e.target.value)}
                  className="flex-1 [font-family:'Inter',Helvetica] text-sm text-[#6100ff] bg-transparent border-none outline-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-[#dcdfe6]">
          <button
            onClick={handleClose}
            className="px-5 py-2 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#f6f8fa] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!canSubmit}
            className={`px-5 py-2 rounded-lg [font-family:'Inter',Helvetica] font-normal text-sm transition-colors ${
              canSubmit ? "bg-[#6100ff] hover:bg-[#4b1c89] text-white" : "bg-[#dcdfe6] text-[#878787] cursor-not-allowed"
            }`}
          >
            Create Delegation
          </button>
        </div>
      </div>
    </div>
  );
};

/* ─── User Detail Panel ─── */
interface UserDetailPanelProps {
  user: User | null;
  onClose: () => void;
  onDelegate: () => void;
}

const UserDetailPanel = ({ user, onClose, onDelegate }: UserDetailPanelProps): JSX.Element | null => {
  if (!user) return null;
  const sc = statusConfig[user.status];

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40 bg-black/20" onClick={onClose} />

      {/* Panel */}
      <div className="fixed top-0 right-0 h-full w-[400px] bg-white z-50 shadow-2xl flex flex-col overflow-hidden">
        {/* Panel header */}
        <div className="flex items-start gap-4 px-6 pt-6 pb-4 border-b border-[#dcdfe6]">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white text-lg font-semibold flex-shrink-0"
            style={{ backgroundColor: user.avatarColor }}
          >
            {user.avatarInitial}
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-base leading-tight">{user.name}</h3>
            <div className="flex items-center gap-2 mt-1">
              <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm">{user.role}</span>
              <span className="text-[#dcdfe6]">·</span>
              <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full" style={{ backgroundColor: sc.bg }}>
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: sc.dot }} />
                <span className="[font-family:'Inter',Helvetica] font-normal text-xs" style={{ color: sc.text }}>{user.status}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="w-8 h-8 flex items-center justify-center rounded-lg hover:bg-[#f6f8fa] text-[#878787] hover:text-[#111111] transition-colors flex-shrink-0">
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M3 3L13 13M13 3L3 13" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto">
          {/* Action buttons */}
          <div className="flex items-center gap-2 px-6 py-4">
            <button className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#f6f8fa] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M9.5 1.5L12.5 4.5L4.5 12.5H1.5V9.5L9.5 1.5Z" stroke="currentColor" strokeWidth="1.2" strokeLinejoin="round" />
              </svg>
              Edit
            </button>
            <button
              onClick={onDelegate}
              className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#f0ebff] hover:border-[#6100ff] hover:text-[#6100ff] transition-colors"
            >
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7H12M8 3L12 7L8 11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              Delegate
            </button>
            <button className="flex-1 flex items-center justify-center gap-1.5 h-9 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#fee2e2] hover:border-[#ef4444] hover:text-[#ef4444] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M4.5 7H9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              Deactivate
            </button>
          </div>

          {/* Basic Information */}
          <div className="px-6 pb-4">
            <p className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wider mb-3">Basic Information</p>
            <div className="rounded-xl border border-[#dcdfe6] overflow-hidden">
              <div className="grid grid-cols-2 divide-x divide-[#dcdfe6]">
                <div className="p-4">
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mb-1">Email Address</p>
                  <p className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm break-all">{user.email}</p>
                </div>
                <div className="p-4">
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mb-1">Manager</p>
                  <p className={`[font-family:'Inter',Helvetica] font-medium text-sm ${user.manager !== "—" ? "text-[#6100ff]" : "text-[#878787]"}`}>
                    {user.manager}
                  </p>
                </div>
              </div>
              <div className="grid grid-cols-2 divide-x divide-[#dcdfe6] border-t border-[#dcdfe6]">
                <div className="p-4">
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mb-1">Department</p>
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm">{user.department}</p>
                </div>
                <div className="p-4">
                  <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mb-1">Team</p>
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm">{user.team}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Delegation banner */}
          <div className="px-6 pb-4">
            {user.delegation ? (
              <div className="rounded-xl border border-[#dcdfe6] bg-[#f9f8fd] p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wider">Active Delegation</p>
                  <button className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-xs hover:underline">Remove</button>
                </div>
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-semibold flex-shrink-0"
                    style={{ backgroundColor: user.delegation.delegatedToColor }}
                  >
                    {user.delegation.delegatedToInitial}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">{user.delegation.delegatedTo}</p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">{user.delegation.startDate} → {user.delegation.endDate}</p>
                  </div>
                </div>
                <div className="flex flex-wrap gap-1.5 mt-3">
                  {user.delegation.permissions.map((p) => (
                    <span key={p} className="inline-flex items-center px-2 py-0.5 bg-[#f0ebff] rounded-md [font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs">
                      {p}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between px-4 py-3 rounded-xl border border-dashed border-[#dcdfe6] bg-[#fafcfd]">
                <div className="flex items-center gap-2 text-[#878787]">
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                    <circle cx="8" cy="8" r="6" stroke="currentColor" strokeWidth="1.2" />
                    <path d="M5 8H11M8 5V11" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" />
                  </svg>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-sm">No active delegations</span>
                </div>
                <button
                  onClick={onDelegate}
                  className="[font-family:'Inter',Helvetica] font-medium text-[#6100ff] text-sm hover:underline"
                >
                  Delegate Authority
                </button>
              </div>
            )}
          </div>

          {/* Delegated Roles / Capability Summary */}
          <div className="px-6 pb-4">
            <div className="flex items-center justify-between mb-3">
              <p className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wider">
                {user.delegation ? "Delegated Roles & Permissions" : "Capability Summary"}
              </p>
              <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs hover:underline">View All Permissions</button>
            </div>

            {user.delegation ? (
              /* Delegated roles view */
              <div className="rounded-xl border border-[#6100ff]/20 bg-[#f0ebff] p-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 7H12M8 3L12 7L8 11" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                  <span className="[font-family:'Inter',Helvetica] font-semibold text-[#6100ff] text-sm">Delegated: {user.delegation.role}</span>
                </div>
                <p className="[font-family:'Inter',Helvetica] font-normal text-[#4b1c89] text-xs mb-3">
                  Active {user.delegation.startDate} → {user.delegation.endDate}
                </p>
                <div className="flex flex-col gap-1.5">
                  {user.delegation.permissions.map((p) => (
                    <div key={p} className="flex items-center gap-2">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M2 6L4.5 8.5L10 3" stroke="#6100ff" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#4b1c89] text-sm">{p}</span>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              /* Regular can-do / cannot-do */
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-[#f0fdf4] border border-[#bbf7d0] p-3">
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#166534] text-xs mb-2">✓ CAN DO:</p>
                  <div className="flex flex-col gap-1.5">
                    {user.canDo.map((item) => (
                      <div key={item} className="flex items-start gap-1.5">
                        <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 mt-0.5">
                          <path d="M2 6L4.5 8.5L10 3" stroke="#22c55e" strokeWidth="1.3" strokeLinecap="round" strokeLinejoin="round" />
                        </svg>
                        <span className="[font-family:'Inter',Helvetica] font-normal text-[#166534] text-xs">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className={`rounded-xl bg-[#fef2f2] border border-[#fecaca] p-3 ${user.cannotDo.length === 0 ? "opacity-40" : ""}`}>
                  <p className="[font-family:'Inter',Helvetica] font-semibold text-[#991b1b] text-xs mb-2">✕ CANNOT DO:</p>
                  <div className="flex flex-col gap-1.5">
                    {user.cannotDo.length === 0
                      ? <span className="[font-family:'Inter',Helvetica] font-normal text-[#991b1b] text-xs">No restrictions</span>
                      : user.cannotDo.map((item) => (
                        <div key={item} className="flex items-start gap-1.5">
                          <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className="flex-shrink-0 mt-0.5">
                            <path d="M2 2L10 10M10 2L2 10" stroke="#ef4444" strokeWidth="1.3" strokeLinecap="round" />
                          </svg>
                          <span className="[font-family:'Inter',Helvetica] font-normal text-[#991b1b] text-xs">{item}</span>
                        </div>
                      ))
                    }
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Recent Activity */}
          <div className="px-6 pb-6">
            <div className="flex items-center gap-2 mb-3">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-[#878787]">
                <circle cx="7" cy="7" r="5.5" stroke="currentColor" strokeWidth="1.2" />
                <path d="M7 4V7.5L9 9.5" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <p className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wider">Recent Activity</p>
            </div>
            <div className="flex flex-col gap-0">
              {user.recentActivity.map((act, i) => (
                <div key={i} className="flex items-start gap-3 py-2.5 border-b border-[#f1f2f5] last:border-b-0">
                  <div className="w-1.5 h-1.5 rounded-full bg-[#dcdfe6] flex-shrink-0 mt-1.5" />
                  <div>
                    <p className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">{act.action}</p>
                    <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5">{act.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

/* ─── UserTab ─── */
const UserTab = (): JSX.Element => {
  const [search, setSearch]           = useState("");
  const [filterDept, setFilterDept]   = useState("");
  const [filterTeam, setFilterTeam]   = useState("");
  const [filterRole, setFilterRole]   = useState("");
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [selectedUser, setSelectedUser]       = useState<User | null>(null);
  const [showDelegateModal, setShowDelegateModal] = useState(false);
  const [userDelegations, setUserDelegations] = useState<Record<string, Delegation | undefined>>(
    Object.fromEntries(users.map((u) => [u.name, u.delegation]))
  );

  const getUser = (u: User): User => ({ ...u, delegation: userDelegations[u.name] });

  const filtered = users.filter((u) => {
    const matchSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchDept   = !filterDept || u.department === filterDept;
    const matchTeam   = !filterTeam || u.team === filterTeam;
    const matchRole   = !filterRole || u.role === filterRole;
    return matchSearch && matchDept && matchTeam && matchRole;
  });

  const hasActiveFilter = search !== "" || filterDept !== "" || filterTeam !== "" || filterRole !== "";
  const clearAll = () => { setSearch(""); setFilterDept(""); setFilterTeam(""); setFilterRole(""); };

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="inline-flex items-center gap-4 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">Users</h2>
        <div className="inline-flex items-center justify-center gap-2.5 px-2 py-1 bg-[#eaeaea] rounded-lg">
          <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">{filtered.length}/{users.length}</span>
        </div>
      </div>

      {/* Search + Dropdowns + Add User */}
      <div className="flex items-center gap-3 pb-6 w-full">
        <div className="flex h-9 items-center gap-2 px-3 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d] min-w-[220px]">
          <img className="w-4 h-4 flex-shrink-0" alt="Search" src="/figmaAssets/remix-icons-line-system-search-line.svg" />
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search by name or email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="w-px h-6 bg-[#dcdfe6] flex-shrink-0" />
        <FilterDropdown label="Department" options={allDepartments} value={filterDept} onChange={setFilterDept} />
        <FilterDropdown label="Team"       options={allTeams}       value={filterTeam} onChange={setFilterTeam} />
        <FilterDropdown label="Role"       options={allRoles}       value={filterRole} onChange={setFilterRole} />
        {hasActiveFilter && (
          <button onClick={clearAll} className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline whitespace-nowrap flex items-center gap-1">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3L11 11M11 3L3 11" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Clear
          </button>
        )}
        <div className="flex-1" />
        <Button
          onClick={() => setShowInviteModal(true)}
          className="h-auto inline-flex items-center gap-2 px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] rounded-lg flex-shrink-0"
        >
          <img className="w-5 h-5" alt="Add" src="/figmaAssets/remix-icons-line-system-add-line.svg" />
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-sm whitespace-nowrap">Add User</span>
        </Button>
      </div>

      {/* Table */}
      <div className="w-full bg-[#f6f8fa] rounded-xl border border-[#dcdfe6] overflow-hidden">
        <Table className="w-full">
          <TableHeader>
            <TableRow className="bg-[#f6f8fa] border-b border-[#dcdfe6] hover:bg-[#f6f8fa]">
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-5">User</TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[160px]">Role</TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[150px]">Department</TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[140px]">Team</TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[110px]">Status</TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[130px]">Last Active</TableHead>
              <TableHead className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide py-3 px-4 w-[90px] text-center">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((user, index) => {
              const delegation = userDelegations[user.name];
              const isSelected = selectedUser?.name === user.name;
              return (
                <TableRow
                  key={user.name}
                  onClick={() => setSelectedUser(isSelected ? null : getUser(user))}
                  className={`border-b border-[#dcdfe6] cursor-pointer transition-colors ${
                    index === filtered.length - 1 ? "border-b-0" : ""
                  } ${isSelected ? "bg-[#f0ebff]" : "bg-white hover:bg-[#fafcfd]"}`}
                >
                  {/* Name + Email + Delegated tag */}
                  <TableCell className="py-3 px-5">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-sm font-semibold flex-shrink-0"
                        style={{ backgroundColor: user.avatarColor }}
                      >
                        {user.avatarInitial}
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm leading-[18px]">{user.name}</span>
                          {delegation && (
                            <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[#fff7ed] border border-[#fed7aa] rounded text-[#c2410c] text-[10px] [font-family:'Inter',Helvetica] font-medium">
                              <svg width="8" height="8" viewBox="0 0 8 8" fill="none">
                                <path d="M1 4H7M5 2L7 4L5 6" stroke="currentColor" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                              </svg>
                              Delegated
                            </span>
                          )}
                        </div>
                        <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs leading-[16px] mt-0.5">{user.email}</div>
                      </div>
                    </div>
                  </TableCell>

                  {/* Role */}
                  <TableCell className="py-3 px-4">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">{user.role}</span>
                  </TableCell>

                  {/* Department */}
                  <TableCell className="py-3 px-4">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">{user.department}</span>
                  </TableCell>

                  {/* Team */}
                  <TableCell className="py-3 px-4">
                    <span className="inline-flex items-center gap-1.5 px-2 py-0.5 bg-[#f0ebff] rounded-md [font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs whitespace-nowrap">
                      {user.team}
                    </span>
                  </TableCell>

                  {/* Status */}
                  <TableCell className="py-3 px-4">
                    <div
                      className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md"
                      style={{ backgroundColor: statusConfig[user.status].bg }}
                    >
                      <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ backgroundColor: statusConfig[user.status].dot }} />
                      <span className="[font-family:'Inter',Helvetica] font-normal text-xs whitespace-nowrap" style={{ color: statusConfig[user.status].text }}>
                        {user.status}
                      </span>
                    </div>
                  </TableCell>

                  {/* Last Active */}
                  <TableCell className="py-3 px-4">
                    <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm whitespace-nowrap">{user.lastActive}</span>
                  </TableCell>

                  {/* Actions */}
                  <TableCell className="py-3 px-4 text-center" onClick={(e) => e.stopPropagation()}>
                    <div className="flex items-center justify-center gap-3">
                      <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline whitespace-nowrap">Edit</button>
                      <span className="text-[#dcdfe6]">|</span>
                      <button className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-sm hover:underline whitespace-nowrap">Remove</button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
            {filtered.length === 0 && (
              <TableRow>
                <TableCell colSpan={7} className="py-10 text-center [font-family:'Inter',Helvetica] text-[#878787] text-sm">
                  No users found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <InviteUserModal open={showInviteModal} onClose={() => setShowInviteModal(false)} />

      <UserDetailPanel
        user={selectedUser}
        onClose={() => setSelectedUser(null)}
        onDelegate={() => setShowDelegateModal(true)}
      />

      <CreateDelegationModal
        open={showDelegateModal}
        forUser={selectedUser}
        onClose={() => setShowDelegateModal(false)}
        onConfirm={(delegation) => {
          if (selectedUser) {
            setUserDelegations((prev) => ({ ...prev, [selectedUser.name]: delegation }));
            setSelectedUser(getUser({ ...selectedUser, delegation }));
          }
          setShowDelegateModal(false);
        }}
      />
    </div>
  );
};

/* ─── Main Export ─── */
export const UserListSection = (): JSX.Element => {
  const [activeTab, setActiveTab] = useState("User");

  return (
    <div className="flex flex-col w-full">
      {/* Tab Navigation */}
      <div className="flex items-center relative self-stretch w-full bg-white overflow-x-auto">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            onClick={() => setActiveTab(tab.label)}
            className={`inline-flex items-center justify-center gap-3 px-6 py-4 relative flex-shrink-0 bg-white cursor-pointer ${
              activeTab === tab.label ? "border-b-2 border-[#6100ff]" : "border-b border-[#dcdfe6]"
            }`}
          >
            <img className="w-5 h-5" alt={tab.alt} src={tab.icon} />
            <span className={`[font-family:'Inter',Helvetica] font-normal text-base leading-[19.2px] whitespace-nowrap ${activeTab === tab.label ? "text-[#6100ff]" : "text-[#111111]"}`}>
              {tab.label}
            </span>
          </button>
        ))}
        <div className="flex-1 min-w-0 h-[52px] bg-white border-b border-[#dcdfe6]" />
      </div>

      {/* Tab Content */}
      <div className="w-full px-9 pt-0">
        {activeTab === "User"                && <UserTab />}
        {activeTab === "Roles and Permissions" && <RolesPermissionsSection />}
        {activeTab === "Teams"               && <TeamsSection />}
        {activeTab === "Hierarchy"           && <HierarchySection />}
        {activeTab === "Audit"               && <AuditLogSection />}
      </div>
    </div>
  );
};
