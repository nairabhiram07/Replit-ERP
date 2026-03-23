import { useState } from "react";
import { Button } from "@/components/ui/button";

interface TeamMember {
  name: string;
  role: string;
  avatarInitial?: string;
  avatarSrc?: string;
}

interface Team {
  id: string;
  name: string;
  description: string;
  lead: string;
  leadInitial: string;
  membersCount: number;
  status: "Active" | "Inactive";
  members: TeamMember[];
  color: string;
}

const teams: Team[] = [
  {
    id: "1",
    name: "Head",
    description: "Executive leadership team",
    lead: "Abhiram Nair",
    leadInitial: "A",
    membersCount: 2,
    status: "Active",
    color: "#6100ff",
    members: [
      { name: "Abhiram Nair", role: "CEO", avatarInitial: "A" },
      { name: "Bella Thompson", role: "Team Lead", avatarInitial: "B" },
    ],
  },
  {
    id: "2",
    name: "Sales",
    description: "Sales and business development",
    lead: "Ethan Park",
    leadInitial: "E",
    membersCount: 5,
    status: "Active",
    color: "#0ea5e9",
    members: [
      { name: "Ethan Park", role: "Sales Director", avatarInitial: "E" },
      { name: "Diana Kim", role: "Project Manager", avatarInitial: "D" },
      { name: "Bella Thompson", role: "Team Lead", avatarInitial: "B" },
      { name: "Fiona Chen", role: "Marketing Lead", avatarInitial: "F" },
      { name: "Carlos Mendoza", role: "Business Executive", avatarInitial: "C" },
    ],
  },
  {
    id: "3",
    name: "Pre-Sales",
    description: "Pre-sales and RFP/RFQ management",
    lead: "Fiona Chen",
    leadInitial: "F",
    membersCount: 4,
    status: "Active",
    color: "#22c55e",
    members: [
      { name: "Fiona Chen", role: "Marketing Lead", avatarInitial: "F" },
      { name: "Gabriel Lee", role: "Financial Analyst", avatarInitial: "G" },
      { name: "Jasmine Rodriguez", role: "Tech Lead", avatarInitial: "J" },
      { name: "Karan Singh", role: "Creative Director", avatarInitial: "K" },
    ],
  },
  {
    id: "4",
    name: "Operations",
    description: "Operational excellence and delivery",
    lead: "Ishaan Patel",
    leadInitial: "I",
    membersCount: 3,
    status: "Active",
    color: "#f59e0b",
    members: [
      { name: "Ishaan Patel", role: "Operations Manager", avatarInitial: "I" },
      { name: "Hannah Martinez", role: "Product Manager", avatarInitial: "H" },
      { name: "Gabriel Lee", role: "Financial Analyst", avatarInitial: "G" },
    ],
  },
  {
    id: "5",
    name: "Finance",
    description: "Financial planning and analysis",
    lead: "Jasmine Rodriguez",
    leadInitial: "J",
    membersCount: 3,
    status: "Active",
    color: "#ef4444",
    members: [
      { name: "Jasmine Rodriguez", role: "Tech Lead", avatarInitial: "J" },
      { name: "Karan Singh", role: "Creative Director", avatarInitial: "K" },
      { name: "Diana Kim", role: "Project Manager", avatarInitial: "D" },
    ],
  },
];

const AvatarInitial = ({ initial, color }: { initial: string; color: string }) => (
  <div
    className="w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-medium flex-shrink-0"
    style={{ backgroundColor: color }}
  >
    {initial}
  </div>
);

export const TeamsSection = (): JSX.Element => {
  const [expandedTeam, setExpandedTeam] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");

  const filtered = teams.filter(
    (t) =>
      t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex flex-col w-full items-start">
      {/* Header */}
      <div className="inline-flex items-center gap-4 px-0 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">
          Teams
        </h2>
        <div className="inline-flex items-center justify-center gap-2.5 p-1 bg-[#eaeaea] rounded-lg">
          <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm leading-[18.2px] whitespace-nowrap">
            {teams.length}
          </span>
        </div>
      </div>

      {/* Search + Add Team */}
      <div className="flex items-center justify-between pb-6 w-full">
        <div className="flex w-[312px] h-9 items-center gap-2 px-4 py-2 bg-white rounded-lg border border-solid border-[#dcdfe6] shadow-[0px_1px_2px_#0000000d,0px_4px_4px_#0000000a,0px_9px_6px_#00000008,0px_17px_7px_#00000003]">
          <img className="w-6 h-6 flex-shrink-0" alt="Search" src="/figmaAssets/remix-icons-line-system-search-line.svg" />
          <input
            className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-sm bg-transparent border-none outline-none w-full"
            placeholder="Search teams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Button className="h-auto inline-flex items-center gap-[9px] px-3 py-1.5 bg-[#4b1c89] hover:bg-[#3d1670] rounded-lg shadow-[0px_0px_1px_#0000000d,0px_2px_2px_#0000000a,0px_4px_3px_#00000008,0px_8px_3px_#00000003]">
          <img className="w-6 h-6" alt="Add" src="/figmaAssets/remix-icons-line-system-add-line.svg" />
          <span className="[font-family:'Inter',Helvetica] font-normal text-white text-base text-center tracking-[0.16px] leading-4 whitespace-nowrap">
            Add Team
          </span>
        </Button>
      </div>

      {/* Team cards grid */}
      <div className="w-full grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filtered.map((team) => {
          const isExpanded = expandedTeam === team.id;
          return (
            <div
              key={team.id}
              className="bg-white rounded-lg border border-[#dcdfe6] overflow-hidden flex flex-col"
            >
              {/* Card header */}
              <div className="flex items-center gap-3 px-5 py-4 border-b border-[#dcdfe6]">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 text-white font-semibold text-base"
                  style={{ backgroundColor: team.color }}
                >
                  {team.name[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm truncate">
                    {team.name}
                  </div>
                  <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5 truncate">
                    {team.description}
                  </div>
                </div>
                <div
                  className={`inline-flex items-center gap-1 px-1.5 py-1 rounded flex-shrink-0 ${
                    team.status === "Active" ? "bg-[#63ffa9]" : "bg-[#f1f2f5]"
                  }`}
                >
                  <span
                    className={`[font-family:'Inter',Helvetica] font-normal text-xs ${
                      team.status === "Active" ? "text-[#39654d]" : "text-[#2f3948]"
                    }`}
                  >
                    {team.status}
                  </span>
                </div>
              </div>

              {/* Stats row */}
              <div className="flex items-center px-5 py-3 gap-4 border-b border-[#dcdfe6] bg-[#f9f8fd]">
                <div className="flex items-center gap-2">
                  <img className="w-4 h-4" alt="Users" src="/figmaAssets/user-line.svg" />
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-xs">
                    {team.membersCount} members
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 flex items-center justify-center">
                    <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                      <circle cx="7" cy="4" r="2.5" stroke="#878787" strokeWidth="1.2" />
                      <path d="M2 12c0-2.761 2.239-5 5-5s5 2.239 5 5" stroke="#878787" strokeWidth="1.2" strokeLinecap="round" />
                    </svg>
                  </div>
                  <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-xs">
                    Lead: {team.lead}
                  </span>
                </div>
              </div>

              {/* Members preview */}
              <div className="px-5 py-3">
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex -space-x-2">
                    {team.members.slice(0, 4).map((member, i) => (
                      <div
                        key={i}
                        className="w-7 h-7 rounded-full border-2 border-white flex items-center justify-center text-white text-xs font-medium"
                        style={{ backgroundColor: ["#6100ff", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444"][i % 5] }}
                        title={member.name}
                      >
                        {member.name[0]}
                      </div>
                    ))}
                    {team.membersCount > 4 && (
                      <div className="w-7 h-7 rounded-full border-2 border-white bg-[#eaeaea] flex items-center justify-center text-[#3c3c3c] text-xs font-medium">
                        +{team.membersCount - 4}
                      </div>
                    )}
                  </div>
                </div>

                {/* Expand/collapse */}
                <button
                  onClick={() => setExpandedTeam(isExpanded ? null : team.id)}
                  className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-xs hover:underline flex items-center gap-1"
                >
                  {isExpanded ? "Hide members" : "View all members"}
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 12 12"
                    fill="none"
                    className={`transition-transform ${isExpanded ? "rotate-180" : ""}`}
                  >
                    <path d="M3 4.5L6 7.5L9 4.5" stroke="#6100ff" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>

                {isExpanded && (
                  <div className="mt-3 flex flex-col gap-2">
                    {team.members.map((member, i) => (
                      <div key={i} className="flex items-center gap-3 py-1.5">
                        <div
                          className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-medium flex-shrink-0"
                          style={{ backgroundColor: ["#6100ff", "#0ea5e9", "#22c55e", "#f59e0b", "#ef4444"][i % 5] }}
                        >
                          {member.name[0]}
                        </div>
                        <div>
                          <div className="[font-family:'Inter',Helvetica] font-normal text-[#111111] text-xs">
                            {member.name}
                          </div>
                          <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs">
                            {member.role}
                          </div>
                        </div>
                        {member.name === team.lead && (
                          <span className="ml-auto text-xs bg-[#f0ebff] text-[#6100ff] px-1.5 py-0.5 rounded">Lead</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Card footer */}
              <div className="flex items-center gap-3 px-5 py-3 border-t border-[#dcdfe6] mt-auto">
                <button className="[font-family:'Inter',Helvetica] font-normal text-[#6100ff] text-sm hover:underline">
                  Edit
                </button>
                <button className="[font-family:'Inter',Helvetica] font-normal text-[#ef4444] text-sm hover:underline">
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
