import {
  Activity,
  FolderCode,
  Grid2X2,
  KeyRound,
  LayoutGrid,
  Settings2,
  ShieldCheck,
  Users,
  type LucideIcon,
} from "lucide-react";

const ICON_REGISTRY: Record<string, LucideIcon> = {
  Activity,
  FolderCode,
  Grid2X2,
  KeyRound,
  LayoutGrid,
  Settings2,
  ShieldCheck,
  Users,
};

/**
 * Resolves a supported icon name from navigation metadata to its Lucide component.
 */
export function getNavIcon(iconKey?: string | null): LucideIcon {
  return (iconKey && ICON_REGISTRY[iconKey]) || FolderCode;
}
