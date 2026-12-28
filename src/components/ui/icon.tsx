import Ionicons from '@expo/vector-icons/Ionicons';
import type { ComponentProps } from 'react';

import { Colors } from '@/constants/theme';

export type IconName = ComponentProps<typeof Ionicons>['name'];

interface IconProps {
  name: IconName;
  size?: number;
  color?: ComponentProps<typeof Ionicons>['color'];
}

/** One icon family (Ionicons) everywhere, so iOS, Android and web look the same. */
export function Icon({ name, size = 22, color = Colors.ink }: IconProps) {
  return <Ionicons name={name} size={size} color={color} accessibilityElementsHidden />;
}
