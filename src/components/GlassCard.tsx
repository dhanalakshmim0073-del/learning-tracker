import React from 'react';
import { cn } from '../lib/utils';

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
}

export default function GlassCard({ children, className, hover = true }: GlassCardProps) {
  return (
    <div className={cn(
      "glass rounded-3xl p-6 overflow-hidden",
      hover && "glass-hover",
      className
    )}>
      {children}
    </div>
  );
}
