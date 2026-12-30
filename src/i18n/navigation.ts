import { createElement, type ComponentProps } from "react";
import { createNavigation } from "next-intl/navigation";
import { routing } from "./routing";

const { Link: LocalizedLink, redirect, usePathname, useRouter } = createNavigation(routing);

export { redirect, usePathname, useRouter };

// The guide can show dozens of links at once. Fetch a page on navigation so a
// mobile visitor's current request doesn't compete with speculative requests.
export function Link(props: ComponentProps<typeof LocalizedLink>) {
  return createElement(LocalizedLink, { prefetch: false, ...props });
}
