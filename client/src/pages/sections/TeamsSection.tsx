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

export const TeamsSection = (): JSX.Element => {
  const [search, setSearch] = useState("");
  const [selectedTeam, setSelectedTeam] = useState<Team | null>(null);

  const filtered = teams.filter(
    (t) =>
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.department.toLowerCase().includes(search.toLowerCase()) ||
      t.manager.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full">
      {/* Header */}
      <div className="flex items-center justify-between py-6">
        <div className="inline-flex items-center gap-4">
          <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px]">
            Teams
          </h2>
          <div className="inline-flex items-center px-2 py-1 bg-[#eaeaea] rounded-lg">
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">
              {teams.length} teams
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* View toggle */}
          <div className="flex items-center rounded-lg border border-[#dcdfe6] overflow-hidden bg-white">
            <button className="flex items-center gap-1.5 px-3 py-2 bg-[#f0ebff] border-r border-[#dcdfe6]">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <rect x="1" y="1" width="5" height="5" rx="1" stroke="#6100ff" strokeWidth="1.3" />
                <rect x="8" y="1" width="5" height="5" rx="1" stroke="#6100ff" strokeWidth="1.3" />
                <rect x="1" y="8" width="5" height="5" rx="1" stroke="#6100ff" strokeWidth="1.3" />
                <rect x="8" y="8" width="5" height="5" rx="1" stroke="#6100ff" strokeWidth="1.3" />
              </svg>
              <span className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#6100ff]">Table View</span>
            </button>
            <button className="flex items-center gap-1.5 px-3 py-2 hover:bg-[#f6f8fa] transition-colors">
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <circle cx="7" cy="2.5" r="1.5" stroke="#878787" strokeWidth="1.2" />
                <circle cx="2.5" cy="10" r="1.5" stroke="#878787" strokeWidth="1.2" />
                <circle cx="11.5" cy="10" r="1.5" stroke="#878787" strokeWidth="1.2" />
                <path d="M7 4V6.5L2.5 8.5M7 6.5L11.5 8.5" stroke="#878787" strokeWidth="1.2" strokeLinecap="round" />
              </svg>
              <span className="[font-family:'Inter',Helvetica] text-xs font-medium text-[#878787]">Hierarchy</span>
            </button>
          </div>

          {/* Create Team button */}
          <button className="flex items-center gap-1.5 px-3 py-2 bg-[#4b1c89] hover:bg-[#3d1670] text-white rounded-lg transition-colors [font-family:'Inter',Helvetica] text-sm font-normal">
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M7 2V12M2 7H12" stroke="white" strokeWidth="1.5" strokeLinecap="round" />
            </svg>
            Create Team
          </button>
        </div>
      </div>

      {/* Search */}
      <div className="flex items-center gap-3 pb-5 justify-between">
        <div className="flex h-9 items-center gap-2 px-3 py-2 bg-white rounded-lg border border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d] w-[312px]">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <circle cx="7" cy="7" r="5" stroke="#878787" strokeWidth="1.4" />
            <path d="M11 11L14 14" stroke="#878787" strokeWidth="1.4" strokeLinecap="round" />
          </svg>
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search teams, departments..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <button className="w-8 h-8 flex items-center justify-center rounded-lg border border-[#dcdfe6] bg-white text-[#878787] hover:text-[#111] hover:border-[#6100ff] transition-colors">
          <svg width="15" height="15" viewBox="0 0 15 15" fill="none">
            <path d="M2 12.5H13M2 7.5H13M2 2.5H13" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" />
            <circle cx="5" cy="7.5" r="1.5" fill="white" stroke="currentColor" strokeWidth="1.2" />
          </svg>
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
                  {selectedTeam.membersCount > selectedTeam.members.length && (
                    <button className="mt-2 [font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs hover:underline text-center py-1">
                      +{selectedTeam.membersCount - selectedTeam.members.length} more members
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
};
