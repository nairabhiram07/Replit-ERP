import { useState } from "react";
import { useSearch } from "wouter";
import { MemberManagementHeaderSection } from "./sections/MemberManagementHeaderSection";
import { UserListSection } from "./sections/UserListSection";
import { RFPsSection } from "./sections/RFPsSection";

export const RfpVar = (): JSX.Element => {
  const search = useSearch();
  const params = new URLSearchParams(search);
  const [activeNav, setActiveNav] = useState(
    params.get("tab") === "rfps" ? "RFP's" : "Members"
  );

  return (
    <div className="flex flex-col w-full min-h-screen bg-white">
      {/* Top navigation bar */}
      <header className="w-full h-16 bg-[#2e256a] flex items-center justify-between px-9 flex-shrink-0">
        <div className="flex items-center gap-4">
          <div className="[font-family:'Arial-Bold',Helvetica] font-bold text-white text-xl leading-[24px] tracking-[0] whitespace-nowrap">
            Novus Insights
          </div>
          <img className="w-px h-6" alt="Vector" src="/figmaAssets/vector-10.svg" />
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-[3px]" />
            <div className="[font-family:'Inter',Helvetica] font-normal text-white text-sm leading-[16.8px] whitespace-nowrap">
              Updated 7 minutes ago
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <img className="w-8 h-8 object-cover" alt="Ellipse" src="/figmaAssets/ellipse-2.svg" />
          <div className="[font-family:'Inter',Helvetica] font-normal text-white text-sm leading-[16.8px] whitespace-nowrap">
            Alex Hales
          </div>
          <img className="w-6 h-6" alt="Expand more" src="/figmaAssets/expand-more.svg" />
        </div>
      </header>

      {/* Secondary nav */}
      <MemberManagementHeaderSection activeItem={activeNav} onItemChange={setActiveNav} />

      {/* Page content */}
      {activeNav === "RFP's" && <RFPsSection />}

      {activeNav === "Members" && (
        <>
          <div className="flex items-center gap-4 px-9 py-3">
            <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-2xl tracking-[0.24px] leading-[28.8px] whitespace-nowrap">
              Member management
            </div>
          </div>
          <UserListSection />
        </>
      )}

      {(activeNav === "Dashboard" || activeNav === "Client" || activeNav === "Project" || activeNav === "Finance") && (
        <div className="flex flex-col items-center justify-center flex-1 py-24 text-[#878787] [font-family:'Inter',Helvetica] text-base">
          <svg width="40" height="40" viewBox="0 0 40 40" fill="none" className="mb-4 opacity-30">
            <rect x="4" y="4" width="32" height="32" rx="8" stroke="#878787" strokeWidth="2" />
            <path d="M14 20h12M20 14v12" stroke="#878787" strokeWidth="2" strokeLinecap="round" />
          </svg>
          {activeNav} section coming soon
        </div>
      )}
    </div>
  );
};
