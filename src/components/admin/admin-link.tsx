/**
 * Link for admin URLs built from data (nav config, search results).
 * Uses the router's `href` navigation so it stays client-side while
 * accepting plain strings (splat "em breve" modules included).
 */
import type { AnchorHTMLAttributes, MouseEvent } from "react";
import { useRouter } from "@tanstack/react-router";

export function useAdminGo() {
  const router = useRouter();
  return (href: string) => void router.navigate({ href });
}

export function AdminLink({ href, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const go = useAdminGo();
  const handle = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
    e.preventDefault();
    go(href);
  };
  return <a href={href} onClick={handle} {...rest} />;
}
