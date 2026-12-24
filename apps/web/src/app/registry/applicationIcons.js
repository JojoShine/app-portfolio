import {
  Basketball,
  BowlFood,
  CarProfile,
  Compass,
  FirstAidKit,
  ForkKnife,
  House,
  Key,
  Microphone,
  MusicNotes,
  PawPrint,
} from '@phosphor-icons/react';
import {
  AppOutline,
  BankcardOutline,
  CheckShieldOutline,
  CollectMoneyOutline,
  ContentOutline,
  CouponOutline,
  EnvironmentOutline,
  FileOutline,
  FillinOutline,
  PayCircleOutline,
  SendOutline,
  ShopbagOutline,
  TeamOutline,
} from 'antd-mobile-icons';

/**
 * 统一的应用图标映射表。
 * 目录页与应用体验前说明页共用此处映射；新增应用图标只需在此处注册一次。
 */
export const APPLICATION_ICON_MAP = Object.freeze({
  FirstAidKit,
  Key,
  MusicNotes,
  Basketball,
  BowlFood,
  CarProfile,
  Compass,
  ForkKnife,
  Microphone,
  PawPrint,
  BookOpen: FileOutline,
  Briefcase: ShopbagOutline,
  Building2: BankcardOutline,
  DollarSign: CollectMoneyOutline,
  Content: ContentOutline,
  Coupon: CouponOutline,
  Fillin: FillinOutline,
  GraduationCap: FillinOutline,
  Home: House,
  MapPin: EnvironmentOutline,
  Shield: CheckShieldOutline,
  Shopbag: ShopbagOutline,
  Send: SendOutline,
  Team: TeamOutline,
  Users: TeamOutline,
  Zap: PayCircleOutline,
});

export const resolveApplicationIcon = (iconName, fallback = AppOutline) => (
  APPLICATION_ICON_MAP[iconName] || fallback
);
