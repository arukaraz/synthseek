import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

export type WidgetHeaderHeadingLevel = "h2" | "h3";

export interface WidgetHeaderAction {
  label: string;
  ariaLabel?: string;
  onClick?: () => void;
  href?: string;
  external?: boolean;
}

export interface WidgetHeaderLeadProps {
  icon?: LucideIcon;
  title: string;
  subtitle: string;
  headingLevel?: WidgetHeaderHeadingLevel;
  titleId?: string;
  info?: string;
}

export interface WidgetHeaderProps extends WidgetHeaderLeadProps {
  action?: WidgetHeaderAction;
  aside?: ReactNode;
}

export interface WidgetHeaderActionLinkProps {
  action: WidgetHeaderAction;
}
