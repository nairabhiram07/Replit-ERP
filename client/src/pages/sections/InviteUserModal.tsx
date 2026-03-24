import { useState } from "react";

interface InviteUserModalProps {
  open: boolean;
  onClose: () => void;
}

const roleOptions = [
  "Sales Manager",
  "Sales Executive",
  "Pre-Sales Analyst",
  "Operations Manager",
  "Finance Manager",
  "System Administrator",
];

const departmentOptions = ["Sales", "Pre-Sales", "Finance", "Operations", "Technical", "Head"];
const teamOptions = ["CATI Team", "CAVI Team", "Leadership", "Technical Architecture", "Finance Team"];
const managerOptions = ["Abhiram Nair", "Bob Johnson", "Carlos Mendoza", "Diana Kim", "Ethan Park"];

const roleAccess: Record<string, { can: string[]; cannot: string[] }> = {
  "Sales Manager": {
    can: ["View all RFQs", "Manage team pipeline", "Approve quotes", "Access reports"],
    cannot: ["Manage system settings", "Delete records"],
  },
  "Sales Executive": {
    can: ["View assigned RFQs", "Create quotes", "Access client profiles"],
    cannot: ["Approve pricing", "Access financial reports", "Manage team"],
  },
  "Pre-Sales Analyst": {
    can: ["View RFQs", "Add technical requirements", "Access knowledge base"],
    cannot: ["Cannot approve pricing", "Cannot sign contracts"],
  },
  "Operations Manager": {
    can: ["View all projects", "Assign resources", "Manage delivery timelines", "Access ops reports"],
    cannot: ["Modify financial records", "Manage system users"],
  },
  "Finance Manager": {
    can: ["View invoices", "Issue refunds", "Access financial reports", "Approve billing"],
    cannot: ["Delete project records", "Manage system settings"],
  },
  "System Administrator": {
    can: ["Full system access", "Manage all users", "Configure permissions", "Access audit logs"],
    cannot: [],
  },
};

const CheckIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <path d="M2.5 7L5.5 10L11.5 4" stroke="#22c55e" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

const XIcon = ({ small }: { small?: boolean }) => (
  <svg width={small ? 12 : 16} height={small ? 12 : 16} viewBox="0 0 16 16" fill="none">
    <path d="M4 4L12 12M12 4L4 12" stroke={small ? "#ef4444" : "currentColor"} strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const ChevronDown = ({ up }: { up?: boolean }) => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className={`transition-transform ${up ? "rotate-180" : ""}`}>
    <path d="M3 5L7 9L11 5" stroke="#878787" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

export const InviteUserModal = ({ open, onClose }: InviteUserModalProps): JSX.Element | null => {
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");
  const [department, setDepartment] = useState("");
  const [team, setTeam] = useState("");
  const [manager, setManager] = useState("");
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [accessScope, setAccessScope] = useState<"own" | "team">("team");
  const [sendWelcome, setSendWelcome] = useState(true);

  if (!open) return null;

  const accessData = role ? roleAccess[role] : null;
  const canSend = email.trim() !== "" && role !== "";

  const reset = () => {
    setEmail(""); setRole(""); setDepartment(""); setTeam("");
    setManager(""); setAdvancedOpen(false); setAccessScope("team"); setSendWelcome(true);
  };

  const handleClose = () => { reset(); onClose(); };
  const handleSend = () => { reset(); onClose(); };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      {/* Backdrop */}
      <div
        className="absolute inset-0 bg-black/40 backdrop-blur-[1px]"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="relative z-10 w-[480px] max-h-[90vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#f0f0f0]">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-lg leading-[24px]">
                Invite User
              </h2>
              <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm mt-0.5">
                Add a new user and assign role and team.
              </p>
            </div>
            <button
              onClick={handleClose}
              className="w-7 h-7 flex items-center justify-center rounded-lg text-[#878787] hover:text-[#111] hover:bg-[#f6f8fa] transition-colors -mt-0.5 -mr-1"
            >
              <XIcon />
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-4">

          {/* Email Address */}
          <div className="flex flex-col gap-1.5">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Email Address <span className="text-[#ef4444]">*</span>
            </label>
            <div className={`flex items-center gap-2.5 h-10 px-3 rounded-lg border transition-colors ${
              email ? "border-[#6100ff] bg-[#fdfcff]" : "border-[#dcdfe6] bg-white"
            }`}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                <rect x="1.5" y="3.5" width="13" height="9" rx="1.5" stroke="#878787" strokeWidth="1.3" />
                <path d="M1.5 6L8 9.5L14.5 6" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email address"
                className="[font-family:'Inter',Helvetica] text-sm text-[#111] bg-transparent border-none outline-none w-full placeholder:text-[#b0b7c3]"
              />
            </div>
          </div>

          {/* Role */}
          <div className="flex flex-col gap-1.5">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Role <span className="text-[#ef4444]">*</span>
            </label>
            <div className="relative">
              <div className={`flex items-center gap-2.5 h-10 px-3 rounded-lg border cursor-pointer transition-colors ${
                role ? "border-[#6100ff] bg-[#fdfcff]" : "border-[#dcdfe6] bg-white"
              }`}>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="5.5" r="3" stroke="#878787" strokeWidth="1.3" />
                  <path d="M2 13.5C2 11 4.686 9 8 9C11.314 9 14 11 14 13.5" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="[font-family:'Inter',Helvetica] text-sm text-[#111] bg-transparent border-none outline-none w-full appearance-none cursor-pointer"
                >
                  <option value="">Select a role</option>
                  {roleOptions.map((r) => (
                    <option key={r} value={r}>{r}</option>
                  ))}
                </select>
                <ChevronDown />
              </div>
            </div>

            {/* Role Access Preview */}
            {accessData && (
              <div className="mt-1 rounded-lg border border-[#e8e0ff] bg-[#faf8ff] p-3 flex flex-col gap-1.5">
                <span className="[font-family:'Inter',Helvetica] font-semibold text-[#6100ff] text-xs">
                  {role} Access Preview
                </span>
                <div className="flex flex-col gap-1">
                  {accessData.can.map((item) => (
                    <div key={item} className="flex items-center gap-2">
                      <CheckIcon />
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-xs">{item}</span>
                    </div>
                  ))}
                  {accessData.cannot.map((item) => (
                    <div key={item} className="flex items-center gap-2">
                      <XIcon small />
                      <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-xs">{item}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Department + Team */}
          <div className="flex gap-3">
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
                Department <span className="text-[#ef4444]">*</span>
              </label>
              <div className="relative">
                <select
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className={`w-full h-10 pl-3 pr-8 rounded-lg border text-sm [font-family:'Inter',Helvetica] appearance-none cursor-pointer outline-none transition-colors ${
                    department ? "border-[#6100ff] bg-[#fdfcff] text-[#111]" : "border-[#dcdfe6] bg-white text-[#b0b7c3]"
                  }`}
                >
                  <option value="">Select department</option>
                  {departmentOptions.map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                  <ChevronDown />
                </div>
              </div>
            </div>
            <div className="flex flex-col gap-1.5 flex-1">
              <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
                Team <span className="text-[#ef4444]">*</span>
              </label>
              <div className="relative">
                <select
                  value={team}
                  onChange={(e) => setTeam(e.target.value)}
                  className={`w-full h-10 pl-3 pr-8 rounded-lg border text-sm [font-family:'Inter',Helvetica] appearance-none cursor-pointer outline-none transition-colors ${
                    team ? "border-[#6100ff] bg-[#fdfcff] text-[#111]" : "border-[#dcdfe6] bg-white text-[#b0b7c3]"
                  }`}
                >
                  <option value="">Select team</option>
                  {teamOptions.map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
                <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                  <ChevronDown />
                </div>
              </div>
            </div>
          </div>

          {/* Reporting Manager */}
          <div className="flex flex-col gap-1.5">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Reporting Manager
            </label>
            <div className="relative">
              <select
                value={manager}
                onChange={(e) => setManager(e.target.value)}
                className={`w-full h-10 pl-9 pr-8 rounded-lg border text-sm [font-family:'Inter',Helvetica] appearance-none cursor-pointer outline-none transition-colors ${
                  manager ? "border-[#6100ff] bg-[#fdfcff] text-[#111]" : "border-[#dcdfe6] bg-white text-[#b0b7c3]"
                }`}
              >
                <option value="">Search and assign manager</option>
                {managerOptions.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2">
                <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
                  <circle cx="7" cy="5" r="3" stroke="#878787" strokeWidth="1.3" />
                  <path d="M1 13C1 10.5 3.686 8.5 7 8.5C10.314 8.5 13 10.5 13 13" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
                </svg>
              </div>
              <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
                <ChevronDown />
              </div>
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="border border-[#dcdfe6] rounded-xl overflow-hidden">
            <button
              onClick={() => setAdvancedOpen(!advancedOpen)}
              className="w-full flex items-center justify-between px-4 py-3 bg-[#f9f8fd] hover:bg-[#f0ebff] transition-colors"
            >
              <span className="[font-family:'Inter',Helvetica] font-medium text-[#3c3c3c] text-sm">
                Advanced Settings
              </span>
              <ChevronDown up={advancedOpen} />
            </button>

            {advancedOpen && (
              <div className="px-4 py-4 flex flex-col gap-4 bg-white border-t border-[#dcdfe6]">
                {/* Default Access Scope */}
                <div className="flex flex-col gap-2">
                  <span className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
                    Default Access Scope
                  </span>
                  <div className="flex gap-0 rounded-lg border border-[#dcdfe6] overflow-hidden w-fit">
                    <button
                      onClick={() => setAccessScope("own")}
                      className={`px-4 py-2 [font-family:'Inter',Helvetica] text-sm font-medium transition-colors ${
                        accessScope === "own"
                          ? "bg-[#6100ff] text-white"
                          : "bg-white text-[#3c3c3c] hover:bg-[#f6f8fa]"
                      }`}
                    >
                      Own Data
                    </button>
                    <button
                      onClick={() => setAccessScope("team")}
                      className={`px-4 py-2 [font-family:'Inter',Helvetica] text-sm font-medium border-l border-[#dcdfe6] transition-colors ${
                        accessScope === "team"
                          ? "bg-[#6100ff] text-white"
                          : "bg-white text-[#3c3c3c] hover:bg-[#f6f8fa]"
                      }`}
                    >
                      Team Data
                    </button>
                  </div>
                </div>

                {/* Send welcome email */}
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
                      Send welcome email
                    </div>
                    <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5">
                      Includes sign instructions and platform link
                    </div>
                  </div>
                  <button
                    onClick={() => setSendWelcome(!sendWelcome)}
                    className={`relative w-10 h-6 rounded-full flex-shrink-0 transition-colors mt-0.5 ${sendWelcome ? "bg-[#6100ff]" : "bg-[#dcdfe6]"}`}
                  >
                    <span className={`absolute top-0.5 left-0.5 w-5 h-5 bg-white rounded-full shadow transition-transform ${sendWelcome ? "translate-x-4" : "translate-x-0"}`} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-[#f0f0f0] flex items-center justify-end gap-3 bg-white">
          <button
            onClick={handleClose}
            className="px-4 py-2 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#f6f8fa] transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleSend}
            disabled={!canSend}
            className={`px-5 py-2 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm transition-colors ${
              canSend
                ? "bg-[#4b1c89] hover:bg-[#3d1670] text-white"
                : "bg-[#dcdfe6] text-[#9ca3af] cursor-not-allowed"
            }`}
          >
            Send Invitation
          </button>
        </div>
      </div>
    </div>
  );
};
