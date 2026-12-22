import {
  BookOpenText,
  Brain,
  Code2,
  Compass,
  Crown,
  FlaskConical,
  Flame,
  Globe2,
  Languages,
  Rocket,
  ShieldCheck,
  Sigma,
  Sparkles,
  Target,
  Trophy,
  Zap,
  type LucideIcon,
} from "lucide-react";
import type { IconName } from "@/lib/types";

const ICONS: Record<IconName, LucideIcon> = {
  sigma: Sigma,
  flask: FlaskConical,
  languages: Languages,
  book: BookOpenText,
  globe: Globe2,
  code: Code2,
  sparkles: Sparkles,
  target: Target,
  flame: Flame,
  trophy: Trophy,
  zap: Zap,
  rocket: Rocket,
  brain: Brain,
  shield: ShieldCheck,
  crown: Crown,
  compass: Compass,
};

export function SubjectIcon({
  name,
  className = "h-5 w-5",
  strokeWidth = 2.2,
}: {
  name: IconName;
  className?: string;
  strokeWidth?: number;
}) {
  const Icon = ICONS[name] ?? Sparkles;
  return <Icon className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
}
