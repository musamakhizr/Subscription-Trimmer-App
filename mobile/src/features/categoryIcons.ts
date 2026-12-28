import BookOpen from 'lucide-react-native/icons/book-open';
import Box from 'lucide-react-native/icons/box';
import Dumbbell from 'lucide-react-native/icons/dumbbell';
import Globe from 'lucide-react-native/icons/globe';
import Music from 'lucide-react-native/icons/music';
import Smartphone from 'lucide-react-native/icons/smartphone';
import Tv from 'lucide-react-native/icons/tv';

import type { Category } from '../domain/categories';
import type { LucideIcon } from '../kit/icons';

export const CATEGORY_ICONS: Record<Category, LucideIcon> = {
  video: Tv,
  music: Music,
  sport: Dumbbell,
  apps: Smartphone,
  internet: Globe,
  reading: BookOpen,
  other: Box,
};
