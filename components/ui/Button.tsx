import { cn } from "@/lib/utils";
import { SmoothLink } from "@/components/transitions/SmoothLink";
import { forwardRef } from "react";

const variants = {
  primary:
    "bg-lime text-lime-foreground hover:bg-lime-dim shadow-[0_6px_20px_rgba(232,197,107,0.22)] hover:shadow-[0_8px_24px_rgba(232,197,107,0.32)] hover:-translate-y-px",
  secondary:
    "bg-white/12 text-foreground border border-white/25 hover:bg-white/18 hover:border-lime/45 hover:text-lime",
  ghost: "bg-transparent text-foreground hover:bg-white/12",
  outline: "bg-transparent border border-white/35 text-foreground hover:border-lime hover:bg-white/8 hover:text-lime",
  danger: "bg-red-500/15 text-red-200 border border-red-400/30 hover:bg-red-500/25",
};

const sizes = {
  sm: "h-9 px-3.5 text-sm rounded-lg",
  md: "h-11 px-5 text-sm rounded-xl",
  lg: "h-12 px-7 text-base rounded-xl",
};

type CommonProps = {
  variant?: keyof typeof variants;
  size?: keyof typeof sizes;
  className?: string;
  children?: React.ReactNode;
};

type ButtonAsButton = CommonProps &
  React.ButtonHTMLAttributes<HTMLButtonElement> & { href?: undefined };

type ButtonAsLink = CommonProps & {
  href: string;
} & Omit<React.AnchorHTMLAttributes<HTMLAnchorElement>, "href">;

export type ButtonProps = ButtonAsButton | ButtonAsLink;

const base =
  "inline-flex items-center justify-center gap-2 font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-out active:scale-[0.98] active:translate-y-0 disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap cursor-pointer select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lime/40 focus-visible:ring-offset-2 focus-visible:ring-offset-background";

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", className, children, ...props },
  ref
) {
  const classes = cn(base, variants[variant], sizes[size], className);

  if ("href" in props && props.href !== undefined) {
    const { href, ...rest } = props as ButtonAsLink;
    return (
      <SmoothLink href={href} className={classes} {...rest}>
        {children}
      </SmoothLink>
    );
  }

  return (
    <button ref={ref} className={classes} {...(props as ButtonAsButton)}>
      {children}
    </button>
  );
});
