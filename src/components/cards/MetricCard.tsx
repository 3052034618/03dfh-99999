import { ArrowUpRight, ArrowDownRight, type LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface MetricCardProps {
  title: string;
  value: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    isPositive: boolean;
  };
  color?: 'blue' | 'green' | 'orange' | 'red' | 'purple';
  subtitle?: string;
}

const colorVariants = {
  blue: {
    bg: 'bg-gradient-to-br from-primary-50 to-primary-100',
    icon: 'bg-primary-500 text-white',
    trend: 'text-primary-600',
  },
  green: {
    bg: 'bg-gradient-to-br from-success-50 to-success-100',
    icon: 'bg-success-500 text-white',
    trend: 'text-success-600',
  },
  orange: {
    bg: 'bg-gradient-to-br from-warning-50 to-warning-100',
    icon: 'bg-warning-500 text-white',
    trend: 'text-warning-600',
  },
  red: {
    bg: 'bg-gradient-to-br from-danger-50 to-danger-100',
    icon: 'bg-danger-500 text-white',
    trend: 'text-danger-600',
  },
  purple: {
    bg: 'bg-gradient-to-br from-purple-50 to-purple-100',
    icon: 'bg-purple-500 text-white',
    trend: 'text-purple-600',
  },
};

export default function MetricCard({
  title,
  value,
  icon: Icon,
  trend,
  color = 'blue',
  subtitle,
}: MetricCardProps) {
  const variant = colorVariants[color];
  
  return (
    <div className="card card-hover group">
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <p className="text-sm text-neutral-500 font-medium mb-1">{title}</p>
          <p className="metric-value group-hover:animate-count-up">{value}</p>
          {subtitle && (
            <p className="text-xs text-neutral-400 mt-1">{subtitle}</p>
          )}
          {trend && (
            <div className={cn('flex items-center gap-1 mt-2 text-sm font-medium', variant.trend)}>
              {trend.isPositive ? (
                <ArrowUpRight className="w-4 h-4" strokeWidth={2} />
              ) : (
                <ArrowDownRight className="w-4 h-4" strokeWidth={2} />
              )}
              <span>{Math.abs(trend.value * 100).toFixed(1)}%</span>
              <span className="text-neutral-400 font-normal">较上周</span>
            </div>
          )}
        </div>
        <div className={cn('w-12 h-12 rounded-xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110', variant.icon)}>
          <Icon className="w-6 h-6" strokeWidth={2} />
        </div>
      </div>
      <div className={cn('absolute bottom-0 left-0 right-0 h-1 rounded-b-xl opacity-0 group-hover:opacity-100 transition-opacity', variant.bg)} />
    </div>
  );
}
