import React from 'react';
import { Award, Compass, Crown, Flame, Footprints, HeartHandshake, Star, Timer } from 'lucide-react';
import type { MilestoneDefinition } from '../../types';

interface BadgeEmblemProps {
  milestone: MilestoneDefinition;
  size?: 'sm' | 'md' | 'lg';
}

const PALETTE_STYLES: Record<
  MilestoneDefinition['palette'],
  { bg: string; ring: string; icon: string }
> = {
  gold: {
    bg: 'linear-gradient(145deg, #FDE047 0%, #F59E0B 100%)',
    ring: '#FBBF24',
    icon: '#78350F',
  },
  emerald: {
    bg: 'linear-gradient(145deg, #6EE7B7 0%, #10B981 100%)',
    ring: '#34D399',
    icon: '#064E3B',
  },
  sky: {
    bg: 'linear-gradient(145deg, #93C5FD 0%, #2563EB 100%)',
    ring: '#60A5FA',
    icon: '#FFFFFF',
  },
  violet: {
    bg: 'linear-gradient(145deg, #C4B5FD 0%, #7C3AED 100%)',
    ring: '#A78BFA',
    icon: '#FFFFFF',
  },
  amber: {
    bg: 'linear-gradient(145deg, #FDBA74 0%, #EA580C 100%)',
    ring: '#FB923C',
    icon: '#FFFFFF',
  },
  teal: {
    bg: 'linear-gradient(145deg, #5EEAD4 0%, #0D9488 100%)',
    ring: '#2DD4BF',
    icon: '#042F2E',
  },
};

export const BadgeEmblem: React.FC<BadgeEmblemProps> = ({ milestone, size = 'md' }) => {
  const palette = PALETTE_STYLES[milestone.palette];
  const dim =
    size === 'sm' ? 'h-11 w-11' : size === 'lg' ? 'h-18 w-18' : 'h-14 w-14';
  const iconDim =
    size === 'sm' ? 'h-5 w-5' : size === 'lg' ? 'h-8 w-8' : 'h-6 w-6';

  const renderIcon = () => {
    switch (milestone.id) {
      case 'first-step':
        return <Footprints className={iconDim} />;
      case 'min-60':
        return <Star className={iconDim} />;
      case 'consistent-3':
        return <Flame className={iconDim} />;
      case 'min-300':
        return <Timer className={iconDim} />;
      case 'variety-3':
        return <Compass className={iconDim} />;
      case 'first-week':
        return <HeartHandshake className={iconDim} />;
      case 'min-1000':
        return <Award className={iconDim} />;
      case 'min-3000':
      default:
        return <Crown className={iconDim} />;
    }
  };

  return (
    <div
      className={`${dim} relative flex shrink-0 items-center justify-center rounded-full transition-transform ${
        milestone.unlocked ? 'shadow-md' : 'opacity-45 grayscale'
      }`}
      style={{
        background: milestone.unlocked
          ? palette.bg
          : 'linear-gradient(145deg, #CBD5E1 0%, #94A3B8 100%)',
        color: milestone.unlocked ? palette.icon : '#334155',
        boxShadow: milestone.unlocked
          ? `0 0 0 3px rgba(255,255,255,0.75) inset, 0 6px 16px -6px ${palette.ring}`
          : '0 0 0 2px rgba(255,255,255,0.4) inset',
      }}
      aria-hidden="true"
    >
      {renderIcon()}
    </div>
  );
};
