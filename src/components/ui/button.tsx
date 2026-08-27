import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap font-medium transition-[background-color,color,box-shadow,transform,opacity] duration-[var(--motion-quick)] ease-[var(--ease-out)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/70 focus-visible:ring-offset-2 focus-visible:ring-offset-bg disabled:pointer-events-none disabled:opacity-40 active:not-disabled:scale-[0.96] [&_svg]:pointer-events-none [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary:
          "bg-primary text-primary-fg shadow-[var(--shadow-border)] hover:bg-fg",
        ghost:
          "bg-transparent text-fg hover:bg-surface-2 shadow-none",
        outline:
          "bg-surface text-fg shadow-[var(--shadow-border)] hover:shadow-[var(--shadow-border-hover)] hover:bg-surface-2",
        subtle:
          "bg-surface-2 text-fg shadow-[var(--shadow-border)] hover:bg-surface",
      },
      size: {
        sm: "h-9 min-w-9 rounded-[var(--radius-sm)] px-3 text-sm [&_svg]:size-4",
        md: "h-11 min-w-11 rounded-[var(--radius-md)] px-4 text-sm [&_svg]:size-4",
        icon: "size-11 rounded-[var(--radius-md)] [&_svg]:size-4",
        "icon-sm": "size-9 rounded-[var(--radius-sm)] [&_svg]:size-4",
      },
    },
    defaultVariants: {
      variant: "outline",
      size: "md",
    },
  },
);

type ButtonProps = React.ComponentProps<"button"> &
  VariantProps<typeof buttonVariants> & {
    pressed?: boolean;
  };

export function Button({
  className,
  variant,
  size,
  pressed,
  ...props
}: ButtonProps) {
  return (
    <button
      data-pressed={pressed ? "true" : undefined}
      className={cn(
        buttonVariants({ variant, size }),
        pressed && "bg-primary text-primary-fg hover:bg-primary",
        className,
      )}
      {...props}
    />
  );
}
