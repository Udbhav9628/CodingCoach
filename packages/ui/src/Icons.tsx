/**
 * Every icon in the product, from Lucide (outline, 2px stroke). Add a new one here, under the name
 * callers use, rather than importing lucide-react elsewhere.
 */
export {
  Captions as CaptionsIcon,
  ChevronDown as ChevronDownIcon,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  ArrowRight as ArrowRightIcon,
  BookOpen as BookOpenIcon,
  Check as CheckIcon,
  CircleCheck as CircleCheckIcon,
  Code as CodeBracketsIcon,
  ExternalLink as ExternalLinkIcon,
  GraduationCap as GraduationCapIcon,
  Headphones as HeadphonesIcon,
  House as HomeIcon,
  Info as InfoIcon,
  Laptop as LaptopIcon,
  Layers as LayersIcon,
  Lightbulb as LightbulbIcon,
  Lock as LockIcon,
  Maximize2 as ExpandIcon,
  Minimize2 as ShrinkIcon,
  AppWindow as AppWindowIcon,
  FastForward as FastForwardIcon,
  Gauge as GaugeIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
  RotateCw as ReloadIcon,
  Search as SearchIcon,
  Settings as SettingsIcon,
  Target as TargetIcon,
  User as UserIcon,
  Volume2 as VolumeIcon,
  X as CloseIcon,
  VolumeX as MuteIcon,
  Users as CoachIcon,
  ChartNoAxesColumnIncreasing as PathBarsIcon,
  Zap as ZapIcon,
} from 'lucide-react';

import { ChevronRight } from 'lucide-react';

/** The chevron on a "next" button. */
export function NavArrow() {
  return <ChevronRight className="size-4" aria-hidden />;
}
