/**
 * MindCare - Lucide Icon Service (for legacy vanilla HTML templates)
 * Renders crisp inline Lucide SVGs with proper aria-hidden attributes.
 * Replaces fragile Google Material Symbols font ligatures.
 */
import {
  createElement,
  Sparkles,
  Sun,
  Leaf,
  Scale,
  Droplets,
  Wind,
  Gauge,
  Flame,
  CloudFog,
  Home,
  LayoutDashboard,
  MessageCircle,
  Gamepad2,
  NotebookPen,
  Activity,
  Users,
  Settings,
  Lock,
  Heart,
  LogOut,
  Phone,
  MessageSquare,
  Shield,
  MapPin,
  ArrowRight,
  RotateCcw,
  Play,
  Pause,
  Volume2,
  VolumeX,
  Plus,
  Trash2,
  Pencil,
  Save,
  Send,
  X,
  Check,
  CheckCircle2,
  AlertTriangle,
  Info,
  Compass,
  SlidersHorizontal,
  UserPlus,
  Star,
  User,
  MoreHorizontal,
  Feather,
  Eye,
  EyeOff,
  Download,
  Globe,
  ExternalLink,
  Copy,
  Navigation,
  Moon,
  Waves,
  CircleDot,
  Palette,
  BookOpen,
  History,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ChevronUp,
  Clock,
  Search,
  Tag,
  WifiOff,
  Upload,
  FileSpreadsheet,
  CalendarDays,
  Cloud,
  CloudRain,
  Grid3x3,
  Music,
  Square,
  Undo2,
  Move
} from 'lucide';

const ICON_MAP = {
  // Moods
  wb_sunny: Sun,
  spa: Leaf,
  balance: Scale,
  water_drop: Droplets,
  air: Wind,
  compress: Gauge,
  local_fire_department: Flame,
  cyclone: CloudFog,

  // Navigation & actions
  home: Home,
  dashboard: LayoutDashboard,
  chat_bubble: MessageCircle,
  chat: MessageCircle,
  sports_esports: Gamepad2,
  edit_note: NotebookPen,
  timeline: Activity,
  group: Users,
  group_add: UserPlus,
  settings: Settings,
  lock: Lock,
  favorite: Heart,
  logout: LogOut,
  more_horiz: MoreHorizontal,
  close: X,
  arrow_forward: ArrowRight,
  chevron_right: ChevronRight,
  chevron_left: ChevronLeft,
  restart_alt: RotateCcw,
  play_arrow: Play,
  pause: Pause,
  volume_up: Volume2,
  volume_off: VolumeX,
  send: Send,
  save: Save,
  edit: Pencil,
  delete: Trash2,
  person_add: UserPlus,
  person: User,
  stars: Star,
  call: Phone,
  sms: MessageSquare,
  shield: Shield,
  location_on: MapPin,
  my_location: Navigation,
  check: Check,
  check_circle: CheckCircle2,
  info: Info,
  crisis_alert: AlertTriangle,
  warning: AlertTriangle,
  auto_awesome: Sparkles,
  self_improvement: Compass,
  tune: SlidersHorizontal,
  filter_vintage: Feather,
  visibility: Eye,
  visibility_off: EyeOff,
  download: Download,
  globe: Globe,
  external_link: ExternalLink,
  content_copy: Copy,
  bedtime: Moon,
  waves: Waves,
  water: Waves,
  adjust: CircleDot,
  palette: Palette,
  grain: Sparkles,
  lens: CircleDot,
  nature: Leaf,
  history_edu: BookOpen,
  history: History,
  clock: Clock,
  plus: Plus,
  double_arrow: ArrowRight,
  ring_volume: Phone,
  gavel: Shield,
  health_and_safety: Shield,
  search: Search,
  tag: Tag,
  wifi_off: WifiOff,
  upload: Upload,
  csv: FileSpreadsheet,
  chevron_down: ChevronDown,
  chevron_up: ChevronUp,
  calendar_days: CalendarDays,
  cloud: Cloud,
  rain: CloudRain,
  grid: Grid3x3,
  music: Music,
  stop: Square,
  undo: Undo2,
  move: Move
};

/**
 * Returns an inline SVG HTML string for a Lucide icon.
 * Decorative by default (aria-hidden="true") unless label is provided.
 */
export function iconSvg(name, { size = 18, className = '', strokeWidth = 2, label = '' } = {}) {
  const iconDef = ICON_MAP[name] || Sparkles;
  const attrs = {
    width: size,
    height: size,
    'stroke-width': strokeWidth,
    class: `lucide-inline-icon ${className}`.trim()
  };

  if (label) {
    attrs.role = 'img';
    attrs['aria-label'] = label;
    attrs['aria-hidden'] = 'false';
  } else {
    attrs['aria-hidden'] = 'true';
    attrs.focusable = 'false';
  }

  const el = createElement(iconDef, attrs);
  return el.outerHTML;
}

export function getLucideIconDef(name) {
  return ICON_MAP[name] || Sparkles;
}
