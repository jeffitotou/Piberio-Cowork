import type { Member } from "../types";

export function MemberAvatar({ member, size = 24 }: { member: Pick<Member, "display_name" | "color">; size?: number }) {
  return (
    <div
      className="grid shrink-0 place-items-center rounded-full font-bold text-[#0e1017]"
      style={{ width: size, height: size, fontSize: size * 0.45, background: `linear-gradient(135deg,${member.color},${member.color}aa)` }}
    >
      {member.display_name.trim()[0]?.toUpperCase() ?? "?"}
    </div>
  );
}
