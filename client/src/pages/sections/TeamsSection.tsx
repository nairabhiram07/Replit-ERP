import { useState } from "react";

interface TeamMember {
  name: string;
  role: string;
  initials: string;
  avatarColor: string;
}

interface Team {
  id: string;
  name: string;
  department: string;
  departmentColor: string;
  manager: string;
  managerInitials: string;
  managerColor: string;
  membersCount: number;
  members: TeamMember[];
}

const teams: Team[] = [
  {
    id: "1",
    name: "Enterprise Sales",
    department: "Sales",
    departmentColor: "#f0ebff",
    manager: "Sarah Jenkins",
    managerInitials: "SJ",
    managerColor: "#c4b5fd",
    membersCount: 12,
    members: [
      { name: "Sarah Jenkins", role: "VP of Sales", initials: "SJ", avatarColor: "#c4b5fd" },
      { name: "Marcus Chen", role: "Sales Director", initials: "MC", avatarColor: "#bfdbfe" },
      { name: "Alicia Keys", role: "Account Executive", initials: "AK", avatarColor: "#bbf7d0" },
      { name: "Tom Bradley", role: "Sales Rep", initials: "TB", avatarColor: "#fde68a" },
      { name: "Lisa Monroe", role: "Sales Rep", initials: "LM", avatarColor: "#fecaca" },
    ],
  },
  {
    id: "2",
    name: "Core Engineering",
    department: "Engineering",
    departmentColor: "#e0f2fe",
    manager: "David Kim",
    managerInitials: "DK",
    managerColor: "#bfdbfe",
    membersCount: 24,
    members: [
      { name: "David Kim", role: "Engineering Manager", initials: "DK", avatarColor: "#bfdbfe" },
      { name: "Priya Sharma", role: "Senior Engineer", initials: "PS", avatarColor: "#c4b5fd" },
      { name: "James O'Brien", role: "Backend Engineer", initials: "JO", avatarColor: "#bbf7d0" },
      { name: "Yuki Tanaka", role: "Frontend Engineer", initials: "YT", avatarColor: "#fde68a" },
      { name: "Omar Hassan", role: "DevOps Engineer", initials: "OH", avatarColor: "#fecaca" },
    ],
  },
  {
    id: "3",
    name: "Product Marketing",
    department: "Marketing",
    departmentColor: "#fdf4ff",
    manager: "Emily Blunt",
    managerInitials: "EB",
    managerColor: "#f5d0fe",
    membersCount: 8,
    members: [
      { name: "Emily Blunt", role: "Marketing Director", initials: "EB", avatarColor: "#f5d0fe" },
      { name: "Carlos Ruiz", role: "Content Strategist", initials: "CR", avatarColor: "#c4b5fd" },
      { name: "Nina Patel", role: "Brand Designer", initials: "NP", avatarColor: "#bbf7d0" },
    ],
  },
  {
    id: "4",
    name: "Global HR",
    department: "Human Resources",
    departmentColor: "#fef9c3",
    manager: "Michael Scott",
    managerInitials: "MS",
    managerColor: "#fde68a",
    membersCount: 5,
    members: [
      { name: "Michael Scott", role: "HR Director", initials: "MS", avatarColor: "#fde68a" },
      { name: "Angela Martin", role: "HR Specialist", initials: "AM", avatarColor: "#c4b5fd" },
      { name: "Ryan Howard", role: "Recruiter", initials: "RH", avatarColor: "#bfdbfe" },
    ],
  },
  {
    id: "5",
    name: "Financial Planning",
    department: "Finance",
    departmentColor: "#f0fdf4",
    manager: "Oscar Martinez",
    managerInitials: "OM",
    managerColor: "#bbf7d0",
    membersCount: 9,
    members: [
      { name: "Oscar Martinez", role: "CFO", initials: "OM", avatarColor: "#bbf7d0" },
      { name: "Diane Foster", role: "Financial Analyst", initials: "DF", avatarColor: "#c4b5fd" },
      { name: "Kevin Malone", role: "Accountant", initials: "KM", avatarColor: "#fde68a" },
    ],
  },
];

const Avatar = ({ initials, color, size = "sm" }: { initials: string; color: string; size?: "sm" | "md" | "lg" }) => {
  const sz = size === "lg" ? "w-10 h-10 text-sm" : size === "md" ? "w-8 h-8 text-xs" : "w-7 h-7 text-xs";
  return (
    <div
      className={`${sz} rounded-full flex items-center justify-center font-semibold flex-shrink-0`}
      style={{ backgroundColor: color, color: "#3c3c3c" }}
    >
      {initials}
    </div>
  );
};

const PeopleIcon = () => (
  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
    <circle cx="5" cy="4.5" r="2" stroke="#878787" strokeWidth="1.2" />
    <path d="M1 12c0-2.209 1.791-4 4-4s4 1.791 4 4" stroke="#878787" strokeWidth="1.2" strokeLinecap="round" />
    <circle cx="10" cy="4.5" r="1.5" stroke="#878787" strokeWidth="1.2" />
    <path d="M12 12c0-1.657-0.895-3-2-3.5" stroke="#878787" strokeWidth="1.2" strokeLinecap="round" />
  </svg>
);

const departmentOptions = ["Sales", "Engineering", "Marketing", "Human Resources", "Finance", "Operations", "Technical"];
const managerOptions = [
  { name: "Sarah Jenkins", role: "VP of Sales", initials: "SJ", color: "#c4b5fd" },
  { name: "David Kim", role: "Engineering Manager", initials: "DK", color: "#bfdbfe" },
  { name: "Emily Blunt", role: "Marketing Director", initials: "EB", color: "#f5d0fe" },
  { name: "Rahul Sharma", role: "Sales Director", initials: "RS", color: "#bbf7d0" },
  { name: "Oscar Martinez", role: "CFO", initials: "OM", color: "#fde68a" },
];
const memberPool = [
  "Vikram", "Anita", "Carlos", "Diana", "Ethan", "Fiona", "Gabriel", "Hannah",
  "Ishaan", "Jasmine", "Karan", "Lisa", "Marcus", "Nina", "Omar", "Priya",
];
const roleOptions = ["Contributor", "Editor", "Viewer", "Admin", "Lead"];

const CreateTeamModal = ({ open, onClose }: { open: boolean; onClose: () => void }) => {
  const [teamName, setTeamName] = useState("");
  const [department, setDepartment] = useState("Finance");
  const [manager, setManager] = useState(managerOptions[3]);
  const [selectedMembers, setSelectedMembers] = useState<string[]>(["Vikram", "Anita"]);
  const [advancedOpen, setAdvancedOpen] = useState(false);
  const [defaultRole, setDefaultRole] = useState("Contributor");
  const [description, setDescription] = useState("");
  const [memberSearch, setMemberSearch] = useState("");
  const [showMemberDropdown, setShowMemberDropdown] = useState(false);

  if (!open) return null;

  const reset = () => {
    setTeamName(""); setDepartment("Finance"); setManager(managerOptions[3]);
    setSelectedMembers(["Vikram", "Anita"]); setAdvancedOpen(false);
    setDefaultRole("Contributor"); setDescription(""); setMemberSearch("");
    setShowMemberDropdown(false);
  };

  const handleClose = () => { reset(); onClose(); };

  const removeMember = (m: string) => setSelectedMembers((prev) => prev.filter((x) => x !== m));
  const addMember = (m: string) => {
    if (!selectedMembers.includes(m)) setSelectedMembers((prev) => [...prev, m]);
    setMemberSearch(""); setShowMemberDropdown(false);
  };

  const filteredPool = memberPool.filter(
    (m) => !selectedMembers.includes(m) && m.toLowerCase().includes(memberSearch.toLowerCase())
  );

  const canCreate = teamName.trim() !== "";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-[1px]" onClick={handleClose} />
      <div className="relative z-10 w-[560px] max-h-[92vh] bg-white rounded-2xl shadow-2xl flex flex-col overflow-hidden">

        {/* Modal header */}
        <div className="px-6 pt-6 pb-5 border-b border-[#f0f0f0]">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#f0ebff] flex items-center justify-center flex-shrink-0">
                <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                  <circle cx="7" cy="6" r="3" stroke="#6100ff" strokeWidth="1.4" />
                  <path d="M1 16c0-3.314 2.686-6 6-6" stroke="#6100ff" strokeWidth="1.4" strokeLinecap="round" />
                  <circle cx="13" cy="9" r="2" stroke="#6100ff" strokeWidth="1.4" />
                  <path d="M13 11v2.5M11.5 13h3" stroke="#6100ff" strokeWidth="1.4" strokeLinecap="round" />
                </svg>
              </div>
              <div>
                <h2 className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-lg">Create Team</h2>
                <p className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm">Define a team, assign a manager, and add members</p>
              </div>
            </div>
            <button onClick={handleClose} className="w-7 h-7 flex items-center justify-center rounded-lg text-[#878787] hover:text-[#111] hover:bg-[#f6f8fa] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">

          {/* Team Name */}
          <div className="flex flex-col gap-1.5">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Team Name <span className="text-[#ef4444]">*</span>
            </label>
            <input
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Enter team name (e.g., North Zone Sales)"
              className={`h-10 px-3 rounded-lg border text-sm [font-family:'Inter',Helvetica] outline-none transition-colors ${
                teamName ? "border-[#6100ff] bg-[#fdfcff] text-[#111]" : "border-[#dcdfe6] bg-white text-[#111] placeholder:text-[#b0b7c3]"
              }`}
            />
          </div>

          {/* Department */}
          <div className="flex flex-col gap-1.5">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Department</label>
            <div className="relative">
              <select
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full h-10 pl-3 pr-8 rounded-lg border border-[#dcdfe6] text-sm [font-family:'Inter',Helvetica] appearance-none cursor-pointer outline-none bg-white text-[#111]"
              >
                {departmentOptions.map((d) => <option key={d} value={d}>{d}</option>)}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="#878787" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Team Manager */}
          <div className="flex flex-col gap-1.5">
            <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">
              Team Manager <span className="text-[#ef4444]">*</span>
            </label>
            <div className="relative">
              <div className="flex items-center gap-3 h-14 px-3 rounded-lg border border-[#dcdfe6] bg-white cursor-pointer">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-semibold flex-shrink-0"
                  style={{ backgroundColor: manager.color, color: "#3c3c3c" }}
                >
                  {manager.initials}
                </div>
                <div className="flex-1">
                  <div className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">{manager.name}</div>
                  <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">{manager.role}</div>
                </div>
                <select
                  className="absolute inset-0 opacity-0 cursor-pointer w-full"
                  value={manager.name}
                  onChange={(e) => {
                    const m = managerOptions.find((x) => x.name === e.target.value);
                    if (m) setManager(m);
                  }}
                >
                  {managerOptions.map((m) => <option key={m.name} value={m.name}>{m.name} — {m.role}</option>)}
                </select>
                <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                  <path d="M3 4.5L6 7.5L9 4.5" stroke="#878787" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </div>
            </div>
          </div>

          {/* Members */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between">
              <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Members</label>
              <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">
                {selectedMembers.length} selected
              </span>
            </div>
            <div className="relative">
              <div
                className="min-h-10 px-3 py-2 rounded-lg border border-[#dcdfe6] bg-white flex flex-wrap gap-2 items-center cursor-text"
                onClick={() => setShowMemberDropdown(true)}
              >
                {selectedMembers.map((m) => (
                  <span key={m} className="flex items-center gap-1 px-2 py-0.5 bg-[#f0ebff] text-[#6100ff] text-xs [font-family:'Inter',Helvetica] font-medium rounded-full">
                    <span className="w-4 h-4 rounded-full bg-[#6100ff] text-white flex items-center justify-center text-[9px] font-bold">{m[0]}</span>
                    {m}
                    <button onClick={(e) => { e.stopPropagation(); removeMember(m); }} className="ml-0.5 text-[#6100ff] hover:text-[#4b1c89]">
                      <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                        <path d="M2.5 2.5L7.5 7.5M7.5 2.5L2.5 7.5" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round" />
                      </svg>
                    </button>
                  </span>
                ))}
                <input
                  className="flex-1 min-w-[80px] text-sm [font-family:'Inter',Helvetica] outline-none bg-transparent placeholder:text-[#b0b7c3]"
                  placeholder={selectedMembers.length === 0 ? "Search and add members..." : ""}
                  value={memberSearch}
                  onChange={(e) => { setMemberSearch(e.target.value); setShowMemberDropdown(true); }}
                  onFocus={() => setShowMemberDropdown(true)}
                />
              </div>
              {showMemberDropdown && filteredPool.length > 0 && (
                <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-[#dcdfe6] rounded-lg shadow-lg z-10 max-h-40 overflow-y-auto">
                  {filteredPool.map((m) => (
                    <button
                      key={m}
                      onMouseDown={(e) => { e.preventDefault(); addMember(m); }}
                      className="w-full flex items-center gap-2 px-3 py-2 hover:bg-[#f0ebff] transition-colors text-left"
                    >
                      <span className="w-5 h-5 rounded-full bg-[#dcdfe6] text-[#3c3c3c] flex items-center justify-center text-[10px] font-bold">{m[0]}</span>
                      <span className="[font-family:'Inter',Helvetica] text-sm text-[#111]">{m}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Advanced Settings */}
          <div className="border border-[#dcdfe6] rounded-xl overflow-hidden">
            <button
              onClick={() => setAdvancedOpen(!advancedOpen)}
              className="w-full flex items-center gap-2 px-4 py-3 bg-[#f9f8fd] hover:bg-[#f0ebff] transition-colors"
            >
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none" className={`transition-transform ${advancedOpen ? "rotate-180" : ""}`}>
                <path d="M2 4L6 8L10 4" stroke="#878787" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M2 7h10M2 3.5h10M2 10.5h10" stroke="#878787" strokeWidth="1.3" strokeLinecap="round" />
                <circle cx="5" cy="7" r="1.5" fill="white" stroke="#878787" strokeWidth="1.2" />
                <circle cx="9" cy="3.5" r="1.5" fill="white" stroke="#878787" strokeWidth="1.2" />
              </svg>
              <span className="[font-family:'Inter',Helvetica] font-medium text-[#3c3c3c] text-sm">Advanced Settings</span>
            </button>

            {advancedOpen && (
              <div className="px-4 py-4 bg-[#f9f8fd] border-t border-[#dcdfe6] flex flex-col gap-4">
                {/* Default Member Role */}
                <div className="flex flex-col gap-1.5">
                  <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Default Member Role</label>
                  <div className="relative">
                    <select
                      value={defaultRole}
                      onChange={(e) => setDefaultRole(e.target.value)}
                      className="w-full h-10 pl-3 pr-8 rounded-lg border border-[#dcdfe6] text-sm [font-family:'Inter',Helvetica] appearance-none cursor-pointer outline-none bg-white text-[#111]"
                    >
                      {roleOptions.map((r) => <option key={r} value={r}>{r}</option>)}
                    </select>
                    <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2">
                      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                        <path d="M3 4.5L6 7.5L9 4.5" stroke="#878787" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
                      </svg>
                    </div>
                  </div>
                </div>

                {/* Team Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm">Team Description</label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Add a brief description about this team's purpose..."
                    rows={3}
                    className="px-3 py-2.5 rounded-lg border border-[#dcdfe6] bg-white text-sm [font-family:'Inter',Helvetica] outline-none resize-none text-[#111] placeholder:text-[#b0b7c3] focus:border-[#6100ff] transition-colors"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer preview + actions */}
        <div className="border-t border-[#dcdfe6] px-6 py-4 flex items-center justify-between gap-4 bg-white">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#f0ebff] flex items-center justify-center flex-shrink-0">
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <circle cx="7" cy="6" r="3" stroke="#6100ff" strokeWidth="1.4" />
                <path d="M1 16c0-3.314 2.686-6 6-6" stroke="#6100ff" strokeWidth="1.4" strokeLinecap="round" />
                <circle cx="13" cy="9" r="2" stroke="#6100ff" strokeWidth="1.4" />
              </svg>
            </div>
            <div>
              <div className="[font-family:'Inter',Helvetica] font-medium text-[#6100ff] text-sm italic">
                {teamName.trim() || "Unnamed Team"}
              </div>
              <div className="flex items-center gap-3 mt-0.5">
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs flex items-center gap-1">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <circle cx="5" cy="5" r="4.5" stroke="#878787" strokeWidth="1" />
                    <circle cx="5" cy="5" r="1.5" stroke="#878787" strokeWidth="1" />
                  </svg>
                  {manager.name.split(" ")[0]}
                </span>
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs flex items-center gap-1">
                  <svg width="10" height="10" viewBox="0 0 10 10" fill="none">
                    <circle cx="4" cy="3.5" r="2" stroke="#878787" strokeWidth="1" />
                    <path d="M0.5 9c0-2 1.567-3.5 3.5-3.5" stroke="#878787" strokeWidth="1" strokeLinecap="round" />
                    <path d="M7.5 6v2.5M6 7.5h3" stroke="#878787" strokeWidth="1" strokeLinecap="round" />
                  </svg>
                  {selectedMembers.length} members
                </span>
              </div>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={handleClose}
              className="px-4 py-2 rounded-lg border border-[#dcdfe6] [font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm hover:bg-[#f6f8fa] transition-colors"
            >
              Cancel
            </button>
            <button
              disabled={!canCreate}
              onClick={handleClose}
              className={`px-5 py-2 rounded-lg [font-family:'Inter',Helvetica] font-medium text-sm transition-colors ${
                canCreate ? "bg-[#4b1c89] hover:bg-[#3d1670] text-white" : "bg-[#dcdfe6] text-[#9ca3af] cursor-not-allowed"
              }`}
            >
              Create Team
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

const allDepts = Array.from(new Set(teams.map((t) => t.department)));
const allManagers = Array.from(new Set(teams.map((t) => t.manager)));

const TeamFilterDropdown = ({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: string[];
  value: string;
  onChange: (v: string) => void;
}) => (
  <div className="relative">
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className={`h-9 pl-3 pr-8 rounded-lg border text-sm appearance-none cursor-pointer outline-none [font-family:'Inter',Helvetica] transition-colors ${
        value
          ? "border-[#6100ff] bg-[#f0ebff] text-[#6100ff] font-medium"
          : "border-[#dcdfe6] bg-white text-[#3c3c3c]"
      }`}
    >
      <option value="">{label}</option>
      {options.map((o) => (
        <option key={o} value={o}>{o}</option>
      ))}
    </select>
    <div className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2">
      <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
        <path
          d="M3 4.5L6 7.5L9 4.5"
          stroke={value ? "#6100ff" : "#878787"}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </div>
  </div>
);

export const TeamsSection = (): JSX.Element => {
  const [search, setSearch] = useState("");
  const [filterDept, setFilterDept] = useState("");
  const [filterManager, setFilterManager] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);
  const [showCreateModal, setShowCreateModal] = useState(false);

  const hasActiveFilter = search !== "" || filterDept !== "" || filterManager !== "";

  const clearAll = () => { setSearch(""); setFilterDept(""); setFilterManager(""); };

  const filtered = teams.filter((t) => {
    const matchSearch =
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase()) ||
      t.manager.toLowerCase().includes(search.toLowerCase());
    const matchDept = !filterDept || t.department === filterDept;
    const matchManager = !filterManager || t.manager === filterManager;
    return matchSearch && matchDept && matchManager;
  });

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="inline-flex items-center gap-4 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px]">
          Teams
        </h2>
        <div className="inline-flex items-center px-2 py-1 bg-[#eaeaea] rounded-lg">
          <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">
            {teams.length} teams
          </span>
        </div>
      </div>

      {/* Search + Filters + Create Team — single line matching Users page */}
      <div className="flex items-center gap-3 pb-6 w-full">
        {/* Search */}
        <div className="flex h-9 items-center gap-2 px-3 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d] min-w-[220px]">
          <img className="w-4 h-4 flex-shrink-0" alt="Search" src="/figmaAssets/remix-icons-line-system-search-line.svg" />
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search by team or manager..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {/* Divider */}
        <div className="w-px h-6 bg-[#dcdfe6] flex-shrink-0" />

        {/* Dropdowns */}
        <TeamFilterDropdown label="Department" options={allDepts} value={filterDept} onChange={setFilterDept} />
        <TeamFilterDropdown label="Manager" options={allManagers} value={filterManager} onChange={setFilterManager} />

        {/* Clear */}
        {hasActiveFilter && (
          <button
            onClick={clearAll}
            className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline whitespace-nowrap flex items-center gap-1"
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M3 3L11 11M11 3L3 11" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Clear
          </button>
        )}

        {/* Spacer + Create Team pushed to right */}
        <div className="flex-1" />
        <button
          onClick={() => setShowCreateModal(true)}
          className="h-auto inline-flex items-center gap-2 px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] text-white rounded-lg transition-colors [font-family:'Inter',Helvetica] text-sm font-normal flex-shrink-0"
        >
          <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
            <path d="M9 3V15M3 9H15" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
          </svg>
          Create Team
        </button>
      </div>

      {/* Table */}
      <div className="relative w-full rounded-xl border border-[#dcdfe6] overflow-hidden bg-white">

        {/* ── TABLE ── */}
        <div className="w-full">
          {/* Table header */}
          <div className="grid grid-cols-[2fr_1.5fr_2fr_1fr_1fr] border-b border-[#dcdfe6] bg-[#f6f8fa] px-5 py-3">
            {["Team Name", "Department", "Manager", "Members", "Actions"].map((col) => (
              <div key={col} className="[font-family:'Inter',Helvetica] font-medium text-[#878787] text-xs uppercase tracking-wide">
                {col}
              </div>
            ))}
          </div>

          {/* Rows */}
          {filtered.map((team, idx) => (
            <div
              key={team.id}
              onClick={() => setSelectedTeam(team)}
              className={`grid grid-cols-[2fr_1.5fr_2fr_1fr_1fr] items-center px-5 py-4 cursor-pointer transition-colors hover:bg-[#f9f8fd] ${
                idx < filtered.length - 1 ? "border-b border-[#dcdfe6]" : ""
              } ${selectedTeam?.id === team.id ? "bg-[#f0ebff]" : "bg-white"}`}
            >
              {/* Team Name */}
              <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm">
                {team.name}
              </div>

              {/* Department */}
              <div>
                <span
                  className="inline-flex items-center px-2.5 py-1 rounded-full text-xs [font-family:'Inter',Helvetica] font-medium text-[#3c3c3c]"
                  style={{ backgroundColor: team.departmentColor }}
                >
                  {team.department}
                </span>
              </div>

              {/* Manager */}
              <div className="flex items-center gap-2">
                <Avatar initials={team.managerInitials} color={team.managerColor} size="sm" />
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                  {team.manager}
                </span>
              </div>

              {/* Members */}
              <div className="flex items-center gap-1.5">
                <PeopleIcon />
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-sm">
                  {team.membersCount}
                </span>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-3" onClick={(e) => e.stopPropagation()}>
                <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline">
                  Edit
                </button>
                <span className="text-[#dcdfe6]">|</span>
                <button className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-sm hover:underline">
                  Delete
                </button>
              </div>
            </div>
          ))}

          {filtered.length === 0 && (
            <div className="py-12 text-center [font-family:'Inter',Helvetica] text-[#878787] text-sm">
              No teams found.
            </div>
          )}
        </div>
      </div>

      {/* ── FIXED DRAWER OVERLAY ── */}
      {selectedTeam && (
        <>
          {/* Backdrop — dims everything behind the drawer */}
          <div
            className="fixed inset-0 z-40 bg-black/30 backdrop-blur-[2px]"
            onClick={() => setSelectedTeam(null)}
          />

          {/* Drawer — slides in from the right edge of the viewport */}
          <div className="fixed top-0 right-0 z-50 h-full w-[360px] bg-white shadow-2xl flex flex-col border-l border-[#dcdfe6]">
            {/* Drawer header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-[#dcdfe6]">
              <span className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-base">
                Team Details
              </span>
              <button
                onClick={() => setSelectedTeam(null)}
                className="w-7 h-7 flex items-center justify-center rounded-lg text-[#878787] hover:text-[#111] hover:bg-[#f6f8fa] transition-colors"
              >
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 3L11 11M11 3L3 11" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>
            </div>

            {/* Drawer body */}
            <div className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-5">
              {/* Team name + badges */}
              <div>
                <h3 className="[font-family:'Inter',Helvetica] font-bold text-[#111111] text-2xl mb-3">
                  {selectedTeam.name}
                </h3>
                <div className="flex items-center gap-2">
                  <span
                    className="inline-flex items-center px-2.5 py-1 rounded-full text-xs [font-family:'Inter',Helvetica] font-medium text-[#3c3c3c]"
                    style={{ backgroundColor: selectedTeam.departmentColor }}
                  >
                    {selectedTeam.department}
                  </span>
                  <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs [font-family:'Inter',Helvetica] font-medium text-[#3c3c3c] bg-[#f0f0f0]">
                    {selectedTeam.membersCount} Members
                  </span>
                </div>
              </div>

              {/* Manager */}
              <div className="flex items-center gap-2">
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <circle cx="7" cy="7" r="6" stroke="#878787" strokeWidth="1.3" />
                  <circle cx="7" cy="7" r="2" stroke="#878787" strokeWidth="1.3" />
                </svg>
                <span className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm">
                  Managed by{" "}
                  <span className="font-semibold text-[#111111]">{selectedTeam.manager}</span>
                </span>
              </div>

              {/* Action buttons */}
              <div className="flex gap-3">
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 bg-[#4b1c89] hover:bg-[#3d1670] text-white rounded-lg [font-family:'Inter',Helvetica] text-sm font-medium transition-colors">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <circle cx="6" cy="5" r="3" stroke="white" strokeWidth="1.3" />
                    <path d="M1 13c0-2.761 2.239-5 5-5" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
                    <path d="M11 9V13M9 11H13" stroke="white" strokeWidth="1.3" strokeLinecap="round" />
                  </svg>
                  Add Member
                </button>
                <button className="flex-1 flex items-center justify-center gap-1.5 py-2.5 border border-[#dcdfe6] bg-white hover:bg-[#f6f8fa] text-[#3c3c3c] rounded-lg [font-family:'Inter',Helvetica] text-sm font-medium transition-colors">
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                    <path d="M2 10L9 3L11 5L4 12H2V10Z" stroke="#3c3c3c" strokeWidth="1.3" strokeLinejoin="round" />
                  </svg>
                  Edit Team
                </button>
              </div>

              {/* Divider */}
              <div className="border-t border-[#dcdfe6]" />

              {/* Member list */}
              <div>
                <div className="[font-family:'Inter',Helvetica] font-semibold text-[#878787] text-xs uppercase tracking-widest mb-3">
                  Team Members
                </div>
                <div className="flex flex-col gap-1">
                  {selectedTeam.members.map((member, i) => (
                    <div
                      key={i}
                      className="flex items-center gap-3 py-2.5 px-3 rounded-lg hover:bg-[#f9f8fd] transition-colors"
                    >
                      <Avatar initials={member.initials} color={member.avatarColor} size="md" />
                      <div className="flex-1 min-w-0">
                        <div className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-sm truncate">
                          {member.name}
                        </div>
                        <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">
                          {member.role}
                        </div>
                      </div>
                      {member.name === selectedTeam.manager && (
                        <span className="text-xs bg-[#f0ebff] text-[#6100ff] px-1.5 py-0.5 rounded [font-family:'Inter',Helvetica] font-medium flex-shrink-0">
                          Lead
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      <CreateTeamModal open={showCreateModal} onClose={() => setShowCreateModal(false)} />
    </div>
  );
};
