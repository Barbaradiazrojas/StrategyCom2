import React from 'react';
import { TrendingUp, TrendingDown } from 'lucide-react';

const themeStyles = {
  blue: {
    gradient: 'linear-gradient(135deg, var(--c-blue), var(--c-violet))',
    iconBg: 'rgba(37, 99, 235, 0.14)',
    trendPositive: 'rgba(220, 248, 255, 0.25)',
    trendNegative: 'rgba(255, 224, 230, 0.25)'
  },
  green: {
    gradient: 'linear-gradient(135deg, var(--c-emerald), var(--c-emerald-bg))',
    iconBg: 'rgba(16, 185, 129, 0.16)',
    trendPositive: 'rgba(220, 248, 255, 0.25)',
    trendNegative: 'rgba(255, 224, 230, 0.25)'
  },
  purple: {
    gradient: 'linear-gradient(135deg, var(--c-violet), var(--c-violet-lt))',
    iconBg: 'rgba(139, 92, 246, 0.16)',
    trendPositive: 'rgba(220, 248, 255, 0.25)',
    trendNegative: 'rgba(255, 224, 230, 0.25)'
  },
  orange: {
    gradient: 'linear-gradient(135deg, var(--c-amber), var(--c-amber-lt))',
    iconBg: 'rgba(249, 115, 22, 0.16)',
    trendPositive: 'rgba(255, 247, 205, 0.4)',
    trendNegative: 'rgba(255, 224, 230, 0.25)'
  },
  red: {
    gradient: 'linear-gradient(135deg, var(--c-rose), #db2777)',
    iconBg: 'rgba(225, 29, 72, 0.16)',
    trendPositive: 'rgba(255, 247, 205, 0.4)',
    trendNegative: 'rgba(255, 224, 230, 0.25)'
  }
};

const DashboardCard = ({ title, value, color = 'blue', icon: Icon, trend }) => {
  const theme = themeStyles[color] || themeStyles.blue;
  const isPositive = typeof trend === 'string' && trend.trim().startsWith('+');
  const formattedValue = typeof value === 'number'
    ? value.toLocaleString(undefined, { maximumFractionDigits: 0 })
    : value;

  return (
    <article
      className="overflow-hidden rounded-3xl shadow-2xl transition-shadow duration-300 hover:shadow-2xl"
      style={{ backgroundImage: theme.gradient }}
    >
      <div className="relative p-6">
        <div
          className="absolute -top-4 right-4 rounded-3xl p-3"
          style={{ backgroundColor: theme.iconBg }}
        >
          {Icon ? <Icon className="h-7 w-7 text-white" aria-hidden="true" /> : null}
        </div>

        <p className="mb-3 text-sm font-semibold uppercase tracking-[0.22em] text-white/80">
          {title}
        </p>

        <p className="text-4xl font-semibold leading-tight text-white">
          {formattedValue}
        </p>

        {trend ? (
          <div
            className="mt-4 inline-flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-white/90"
            style={{ backgroundColor: isPositive ? theme.trendPositive : theme.trendNegative }}
          >
            {isPositive ? (
              <TrendingUp className="h-4 w-4" aria-hidden="true" />
            ) : (
              <TrendingDown className="h-4 w-4" aria-hidden="true" />
            )}
            <span>{trend}</span>
          </div>
        ) : null}
      </div>
    </article>
  );
};

export default DashboardCard;
