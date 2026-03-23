import { MemberManagementHeaderSection } from "./sections/MemberManagementHeaderSection";
import { UserListSection } from "./sections/UserListSection";

export const RfpVar = (): JSX.Element => {
  return (
    <div className="flex flex-col w-full min-h-screen bg-white">
      {/* Top navigation bar */}
      <header className="w-full h-16 bg-[#2e256a] flex items-center justify-between px-9 flex-shrink-0">
        {/* Left side: Logo and status */}
        <div className="flex items-center gap-4">
          <div className="[font-family:'Arial-Bold',Helvetica] font-bold text-white text-xl leading-[24.0px] tracking-[0] whitespace-nowrap">
            Novus Insights
          </div>

          <img
            className="w-px h-6"
            alt="Vector"
            src="/figmaAssets/vector-10.svg"
          />

          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 bg-white rounded-[3px]" />
            <div className="[font-family:'Inter',Helvetica] font-normal text-white text-sm leading-[16.8px] tracking-[0] whitespace-nowrap">
              Updated 7 minutes ago
            </div>
          </div>
        </div>

        {/* Right side: User info */}
        <div className="flex items-center gap-3">
          <img
            className="w-8 h-8 object-cover"
            alt="Ellipse"
            src="/figmaAssets/ellipse-2.svg"
          />
          <div className="[font-family:'Inter',Helvetica] font-normal text-white text-sm tracking-[0] leading-[16.8px] whitespace-nowrap">
            Alex Hales
          </div>
          <img
            className="w-6 h-6"
            alt="Expand more"
            src="/figmaAssets/expand-more.svg"
          />
        </div>
      </header>

      {/* MemberManagementHeaderSection placeholder */}
      <MemberManagementHeaderSection />

      {/* Member management title */}
      <div className="flex items-center gap-4 px-9 py-3">
        <div className="[font-family:'Inter',Helvetica] font-semibold text-[#111111] text-2xl text-center tracking-[0.24px] leading-[28.8px] whitespace-nowrap">
          Member management
        </div>
      </div>

      {/* UserListSection */}
      <UserListSection />
    </div>
  );
};
