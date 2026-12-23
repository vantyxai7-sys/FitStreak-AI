import React from 'react';
import {
  Activity,
  Bike,
  Dumbbell,
  Flower2,
  Footprints,
  Trophy,
  Zap,
} from 'lucide-react';
import type { ActivityType } from '../../types';

interface ActivityIconProps {
  type: ActivityType;
  className?: string;
}

export const ActivityIcon: React.FC<ActivityIconProps> = ({ type, className = 'h-4 w-4' }) => {
  switch (type) {
    case 'Walking':
      return <Footprints className={className} aria-hidden="true" />;
    case 'Running':
      return <Zap className={className} aria-hidden="true" />;
    case 'Cycling':
      return <Bike className={className} aria-hidden="true" />;
    case 'Yoga':
      return <Flower2 className={className} aria-hidden="true" />;
    case 'Strength':
      return <Dumbbell className={className} aria-hidden="true" />;
    case 'Sports':
      return <Trophy className={className} aria-hidden="true" />;
    case 'Other':
    default:
      return <Activity className={className} aria-hidden="true" />;
  }
};
