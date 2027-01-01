"use client";
import { Map, LockKeyhole, Compass, Route, House, UserRound } from "lucide-react";
import { useNavigationCopy } from "./use-navigation-copy";
import { MemberLink } from "../guide/MemberNavigation";
import { usePathname } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

export function BottomNav() {
  const { t, locale } = useNavigationCopy();
  const path = usePathname();
  const { isLoggedIn, hasPaid } = useAuth();
  if (path === "/") return null;
  const links = [
    [isLoggedIn ? "/dashboard" : "/", House, isLoggedIn ? "dashboard" : "home"],
    ["/ontdek", Compass, "ontdek"],
    ["/routes", Route, "routes"],
    ["/map", hasPaid ? Map : LockKeyhole, "map"],
    [isLoggedIn ? "/account" : "/login", UserRound, isLoggedIn ? "account" : "login"],
  ] as const;
  return (
    <nav lang={locale} aria-label={t("nav.quick")} className="walk-bottom md:hidden" data-member={isLoggedIn || undefined}>
      {links.map(([href, Icon, key]) => (
        <MemberLink
          href={href}
          key={key}
          aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}
        >
          <Icon size={21} aria-hidden />
          {t(`nav.${key}`)}
        </MemberLink>
      ))}
    </nav>
  );
}
