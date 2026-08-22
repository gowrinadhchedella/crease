"use client";

import Link, { type LinkProps } from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { forwardRef, useCallback } from "react";
import { useTransition } from "./PageTransitionProvider";
import { cn } from "@/lib/utils";

type SmoothLinkProps = LinkProps &
  Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkProps> & {
    scrollToTop?: boolean;
  };

function isExternalHref(href: string): boolean {
  if (href.startsWith("http://") || href.startsWith("https://")) return true;
  if (href.startsWith("mailto:") || href.startsWith("tel:")) return true;
  if (href.startsWith("#")) return true;
  return false;
}

export const SmoothLink = forwardRef<HTMLAnchorElement, SmoothLinkProps>(
  function SmoothLink(
    { href, scrollToTop = true, className, onClick, children, prefetch = true, ...rest },
    ref
  ) {
    const router = useRouter();
    const pathname = usePathname();
    const { playTransition } = useTransition();

    const handleClick = useCallback(
      (e: React.MouseEvent<HTMLAnchorElement>) => {
        if (onClick) onClick(e);
        if (e.defaultPrevented) return;
        if (e.button !== 0) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;

        const hrefStr = typeof href === "string" ? href : href.pathname ?? "/";
        if (isExternalHref(hrefStr)) return;

        const targetPath = typeof href === "string" ? href.split("#")[0] : href.pathname;
        const samePage = targetPath === pathname;

        if (samePage) {
          if (typeof href === "string" && href.includes("#")) return;
          if (scrollToTop) {
            e.preventDefault();
            window.scrollTo({ top: 0, behavior: "auto" });
          }
          return;
        }

        e.preventDefault();
        const pushHref = typeof href === "string" ? href : targetPath ?? "/";
        if (scrollToTop) window.scrollTo({ top: 0, behavior: "auto" });
        // Navigate immediately — no waiting on animations.
        playTransition(() => router.push(pushHref), pushHref);
      },
      [href, onClick, pathname, playTransition, router, scrollToTop]
    );

    const handleMouseEnter = useCallback(() => {
      const hrefStr = typeof href === "string" ? href : href.pathname;
      if (hrefStr && !isExternalHref(hrefStr)) router.prefetch(hrefStr);
    }, [href, router]);

    return (
      <Link
        ref={ref}
        href={href}
        prefetch={prefetch}
        className={cn(className)}
        onClick={handleClick}
        onMouseEnter={handleMouseEnter}
        {...rest}
      >
        {children}
      </Link>
    );
  }
);
