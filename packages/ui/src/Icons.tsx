/**
 * Every icon in the product, from Lucide (outline, 2px stroke). Add a new one here, under the name
 * callers use, rather than importing lucide-react elsewhere.
 */
export {
  Captions as CaptionsIcon,
  ChevronDown as ChevronDownIcon,
  ChevronRight as ChevronRightIcon,
  PanelRight as DockIcon,
  PictureInPicture2 as FloatIcon,
  ArrowRight as ArrowRightIcon,
  ArrowUp as ArrowUpIcon,
  Check as CheckIcon,
  Ellipsis as MoreIcon,
  Code as CodeBracketsIcon,
  ExternalLink as ExternalLinkIcon,
  GraduationCap as GraduationCapIcon,
  Headphones as HeadphonesIcon,
  Laptop as LaptopIcon,
  Lightbulb as LightbulbIcon,
  LoaderCircle as LoadingIcon,
  Lock as LockIcon,
  Maximize2 as ExpandIcon,
  Menu as MenuIcon,
  MousePointer2 as CursorIcon,
  Minimize2 as ShrinkIcon,
  AppWindow as AppWindowIcon,
  FastForward as FastForwardIcon,
  Flag as FlagIcon,
  Gauge as GaugeIcon,
  SkipBack as SkipBackIcon,
  SkipForward as SkipForwardIcon,
  Pause as PauseIcon,
  Play as PlayIcon,
  RotateCw as ReloadIcon,
  Target as TargetIcon,
  Volume2 as VolumeIcon,
  X as CloseIcon,
  VolumeX as MuteIcon,
  Users as CoachIcon,
  History as MemoryIcon,
  ChartNoAxesColumnIncreasing as PathBarsIcon,
} from 'lucide-react';

import { ChevronRight } from 'lucide-react';

/** The chevron on a "next" button. */
export function NavArrow() {
  return <ChevronRight className="size-4" aria-hidden />;
}
