import {
  Utensils,
  Coffee,
  Car,
  ShoppingBag,
  ReceiptText,
  Film,
  Stethoscope,
  GraduationCap,
  Plane,
  PawPrint,
  Dumbbell,
  Home,
  Briefcase,
  Laptop,
  Gift,
  TrendingUp,
  Store,
  MoreHorizontal,
  Zap,
  Footprints,
  Armchair,
  Smartphone,
  Flag,
  Landmark,
  PiggyBank,
  Banknote,
  Wallet,
  type LucideIcon,
} from 'lucide-react';

export const CATEGORY_ICON_OPTIONS = [
  'restaurant',
  'coffee',
  'directions_car',
  'shopping_bag',
  'receipt_long',
  'movie',
  'medical_services',
  'school',
  'flight',
  'pets',
  'fitness_center',
  'home',
  'work',
  'laptop_mac',
  'redeem',
  'trending_up',
  'storefront',
  'more_horiz',
] as const;

const ICON_MAP: Record<string, LucideIcon> = {
  restaurant: Utensils,
  coffee: Coffee,
  directions_car: Car,
  shopping_bag: ShoppingBag,
  receipt_long: ReceiptText,
  movie: Film,
  medical_services: Stethoscope,
  school: GraduationCap,
  flight: Plane,
  pets: PawPrint,
  fitness_center: Dumbbell,
  home: Home,
  work: Briefcase,
  laptop_mac: Laptop,
  redeem: Gift,
  trending_up: TrendingUp,
  storefront: Store,
  more_horiz: MoreHorizontal,
  bolt: Zap,
  directions_run: Footprints,
  chair: Armchair,
  devices: Smartphone,
  flag: Flag,
  account_balance: Landmark,
  savings: PiggyBank,
  payments: Banknote,
  account_balance_wallet: Wallet,
};

export function getLucideIcon(name: string): LucideIcon {
  return ICON_MAP[name] || MoreHorizontal;
}

export function AppIcon({
  name,
  className = 'w-5 h-5',
  strokeWidth = 1.9,
}: {
  name: string;
  className?: string;
  strokeWidth?: number;
}) {
  switch (name) {
    case 'restaurant':
      return <Utensils className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'coffee':
      return <Coffee className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'directions_car':
      return <Car className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'shopping_bag':
      return <ShoppingBag className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'receipt_long':
      return <ReceiptText className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'movie':
      return <Film className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'medical_services':
      return <Stethoscope className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'school':
      return <GraduationCap className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'flight':
      return <Plane className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'pets':
      return <PawPrint className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'fitness_center':
      return <Dumbbell className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'home':
      return <Home className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'work':
      return <Briefcase className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'laptop_mac':
      return <Laptop className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'redeem':
      return <Gift className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'trending_up':
      return <TrendingUp className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'storefront':
      return <Store className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'bolt':
      return <Zap className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'directions_run':
      return <Footprints className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'chair':
      return <Armchair className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'devices':
      return <Smartphone className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'flag':
      return <Flag className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'account_balance':
      return <Landmark className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'savings':
      return <PiggyBank className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'payments':
      return <Banknote className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    case 'account_balance_wallet':
      return <Wallet className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
    default:
      return <MoreHorizontal className={className} strokeWidth={strokeWidth} aria-hidden="true" />;
  }
}
