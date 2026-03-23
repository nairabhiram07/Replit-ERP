import { useState } from "react";

interface OrgNode {
  id: string;
  name: string;
  role: string;
  team: string;
  avatarInitial: string;
  color: string;
  children?: OrgNode[];
}

const orgData: OrgNode = {
  id: "1",
  name: "Abhiram Nair",
  role: "CEO",
  team: "Head",
  avatarInitial: "A",
  color: "#6100ff",
  children: [
    {
      id: "2",
      name: "Bella Thompson",
      role: "Team Lead",
      team: "Sales",
      avatarInitial: "B",
      color: "#0ea5e9",
      children: [
        {
          id: "5",
          name: "Diana Kim",
          role: "Project Manager",
          team: "Sales",
          avatarInitial: "D",
          color: "#0ea5e9",
          children: [
            {
              id: "9",
              name: "Carlos Mendoza",
              role: "Business Executive",
              team: "Sales",
              avatarInitial: "C",
              color: "#0ea5e9",
            },
          ],
        },
        {
          id: "6",
          name: "Ethan Park",
          role: "Sales Director",
          team: "Sales",
          avatarInitial: "E",
          color: "#0ea5e9",
        },
      ],
    },
    {
      id: "3",
      name: "Fiona Chen",
      role: "Marketing Lead",
      team: "Pre-Sales",
      avatarInitial: "F",
      color: "#22c55e",
      children: [
        {
          id: "7",
          name: "Gabriel Lee",
          role: "Financial Analyst",
          team: "Pre-Sales",
          avatarInitial: "G",
          color: "#22c55e",
        },
        {
          id: "8",
          name: "Jasmine Rodriguez",
          role: "Tech Lead",
          team: "Pre-Sales",
          avatarInitial: "J",
          color: "#22c55e",
        },
      ],
    },
    {
      id: "4",
      name: "Ishaan Patel",
      role: "Operations Manager",
      team: "Operations",
      avatarInitial: "I",
      color: "#f59e0b",
      children: [
        {
          id: "10",
          name: "Hannah Martinez",
          role: "Product Manager",
          team: "Operations",
          avatarInitial: "H",
          color: "#f59e0b",
        },
        {
          id: "11",
          name: "Karan Singh",
          role: "Creative Director",
          team: "Finance",
          avatarInitial: "K",
          color: "#ef4444",
        },
      ],
    },
  ],
};

interface OrgCardProps {
  node: OrgNode;
  depth?: number;
}

const OrgCard = ({ node, depth = 0 }: OrgCardProps): JSX.Element => {
  const [expanded, setExpanded] = useState(depth < 2);
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="flex flex-col items-center">
      {/* Card */}
      <div className="relative">
        <div className="w-[180px] bg-white rounded-xl border border-[#dcdfe6] shadow-[0px_1px_4px_#00000010] p-4 flex flex-col items-center gap-2">
          <div
            className="w-12 h-12 rounded-full flex items-center justify-center text-white text-base font-semibold flex-shrink-0"
            style={{ backgroundColor: node.color }}
          >
            {node.avatarInitial}
          </div>
          <div className="text-center">
            <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-sm leading-[16.8px]">
              {node.name}
            </div>
            <div className="[font-family:'Inter',Helvetica] font-normal text-[#878787] text-xs mt-0.5">
              {node.role}
            </div>
            <div
              className="inline-flex items-center mt-1.5 px-2 py-0.5 rounded-full text-xs"
              style={{ backgroundColor: node.color + "20", color: node.color }}
            >
              {node.team}
            </div>
          </div>
          {hasChildren && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="absolute -bottom-3 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full bg-white border border-[#dcdfe6] flex items-center justify-center shadow-sm z-10 hover:bg-[#f0ebff] transition-colors"
            >
              <svg
                width="12"
                height="12"
                viewBox="0 0 12 12"
                fill="none"
                className={`transition-transform ${expanded ? "rotate-180" : ""}`}
              >
                <path d="M3 4.5L6 7.5L9 4.5" stroke="#6100ff" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Children */}
      {hasChildren && expanded && (
        <div className="mt-8 flex flex-col items-center">
          {/* Vertical connector */}
          <div className="w-px h-4 bg-[#dcdfe6]" />

          {/* Horizontal bar + children */}
          <div className="flex items-start gap-0 relative">
            {/* Top horizontal line spanning all children */}
            {node.children!.length > 1 && (
              <div
                className="absolute top-0 left-1/2 -translate-x-1/2 h-px bg-[#dcdfe6]"
                style={{
                  width: `calc(${node.children!.length * 200}px - 40px)`,
                }}
              />
            )}
            {node.children!.map((child, index) => (
              <div key={child.id} className="flex flex-col items-center" style={{ width: 200 }}>
                {/* Vertical drop from horizontal */}
                <div className="w-px h-4 bg-[#dcdfe6]" />
                <OrgCard node={child} depth={depth + 1} />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const HierarchySection = (): JSX.Element => {
  return (
    <div className="flex flex-col w-full items-start">
      {/* Header */}
      <div className="inline-flex items-center gap-4 px-0 py-6">
        <h2 className="[font-family:'Inter',Helvetica] font-medium text-[#111111] text-xl leading-[24px] whitespace-nowrap">
          Hierarchy
        </h2>
      </div>

      {/* Legend */}
      <div className="flex items-center gap-6 mb-6 pb-4 border-b border-[#dcdfe6] w-full flex-wrap">
        {[
          { color: "#6100ff", label: "Head" },
          { color: "#0ea5e9", label: "Sales" },
          { color: "#22c55e", label: "Pre-Sales" },
          { color: "#f59e0b", label: "Operations" },
          { color: "#ef4444", label: "Finance" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full" style={{ backgroundColor: color }} />
            <span className="[font-family:'Inter',Helvetica] font-normal text-[#3c3c3c] text-sm">{label}</span>
          </div>
        ))}
      </div>

      {/* Org chart */}
      <div className="w-full overflow-x-auto pb-8">
        <div className="min-w-max flex justify-center pt-4 px-8">
          <OrgCard node={orgData} depth={0} />
        </div>
      </div>
    </div>
  );
};
