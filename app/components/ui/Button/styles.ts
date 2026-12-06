import { cva } from "class-variance-authority";

export const buttonVariants = cva(
  "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 focus-visible:ring-ring",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90 focus-visible:ring-ring",
        destructiveOutline:
          "border-4 border-destructive/60 bg-background text-destructive-vivid hover:border-destructive hover:bg-destructive/10 focus-visible:ring-destructive",
        destructiveGhost: "text-destructive-vivid hover:bg-destructive/10 focus-visible:ring-ring",
        outline:
          "border-4 border-primary/60 bg-background text-primary more-contrast:text-primary-400 hover:border-primary hover:bg-accent/60 focus-visible:ring-primary",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 focus-visible:ring-ring",
        accent:
          "border border-accent-500/30 bg-accent-500/10 text-accent-400 hover:bg-accent-500/20 focus-visible:ring-ring",
        ghost: "hover:bg-accent hover:text-accent-foreground focus-visible:ring-ring",
        link: "text-primary more-contrast:text-primary-400 underline-offset-4 hover:underline focus-visible:ring-ring",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "size-10",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);
