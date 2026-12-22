import * as React from 'react';
import {
  Sun,
  Leaf,
  Scale,
  Droplets,
  Wind,
  Gauge,
  Flame,
  CloudFog,
  Sparkles
} from 'lucide-react';

const MOOD_ICONS: Record<string, React.ComponentType<{ className?: string; 'aria-hidden'?: boolean | 'true' | 'false' }>> = {
  happy: Sun,
  calm: Leaf,
  okay: Scale,
  sad: Droplets,
  anxious: Wind,
  stressed: Gauge,
  angry: Flame,
  overwhelmed: CloudFog
};

export function MoodIcon({
  moodId,
  className = 'h-5 w-5'
}: {
  moodId: string;
  className?: string;
}) {
  const Icon = MOOD_ICONS[moodId] || Sparkles;
  return <Icon className={className} aria-hidden="true" />;
}
