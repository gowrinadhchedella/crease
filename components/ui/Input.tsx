import { cn } from "@/lib/utils";
import { forwardRef } from "react";

export const inputClasses =
  "w-full rounded-xl border border-border bg-surface px-4 h-11 text-sm text-foreground placeholder:text-muted outline-none transition-[border-color,box-shadow,background-color] duration-150 focus:border-lime/60 focus:bg-surface-raised focus:ring-2 focus:ring-lime/20 disabled:opacity-50 aria-invalid:border-red-400/50 aria-invalid:ring-2 aria-invalid:ring-red-400/20";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement>>(
  function Input({ className, ...props }, ref) {
    return <input ref={ref} className={cn(inputClasses, className)} {...props} />;
  }
);

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement>
>(function Textarea({ className, ...props }, ref) {
  return (
    <textarea
      ref={ref}
      className={cn(inputClasses, "h-auto min-h-24 py-3 resize-y", className)}
      {...props}
    />
  );
});

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...props }, ref) {
    return (
      <select ref={ref} className={cn(inputClasses, "appearance-none pr-8", className)} {...props}>
        {children}
      </select>
    );
  }
);

export function Label({ className, ...props }: React.LabelHTMLAttributes<HTMLLabelElement>) {
  return (
    <label
      className={cn("mb-1.5 block text-sm font-medium text-foreground/90", className)}
      {...props}
    />
  );
}

export function FieldError({ children }: { children?: string }) {
  if (!children) return null;
  return <p className="mt-1.5 text-xs text-lime">{children}</p>;
}
