"use client";
import { Map, LockKeyhole, Compass, Route, House, UserRound } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useAuth } from "@/lib/auth-context";

export function BottomNav() {
  const t = useTranslations("nav");
  const path = usePathname();
  const { isLoggedIn, hasPaid } = useAuth();
  if (path === "/") return null;
  const links = [
    [hasPaid ? "/dashboard" : "/", House, "home"],
    ["/ontdek", Compass, "ontdek"],
    ["/routes", Route, "routes"],
    ["/map", hasPaid ? Map : LockKeyhole, "map"],
    [isLoggedIn ? "/account" : "/login", UserRound, isLoggedIn ? "account" : "login"],
  ] as const;
  return (
    <nav className="walk-bottom md:hidden">
      {links.map(([href, Icon, key]) => (
        <Link
          href={href}
          key={key}
          aria-current={path === href || path.startsWith(href + "/") ? "page" : undefined}
        >
          <Icon size={21} />
          {t(key)}
        </Link>
      ))}
    </nav>
  );
}
