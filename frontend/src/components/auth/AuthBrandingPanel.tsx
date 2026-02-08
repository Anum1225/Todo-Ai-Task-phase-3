import { CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AuthBrandingPanelProps {
  className?: string;
}

/**
 * Right-side branding panel for auth pages
 * Shows gradient background with logo and tagline
 * Hidden on mobile, visible on tablet and desktop
 */
export function AuthBrandingPanel({ className }: AuthBrandingPanelProps) {
  return (
    <div className={cn('lg:w-1/2 bg-[#2E90FA] relative overflow-hidden flex flex-col', className)}>
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-10 pointer-events-none"
        style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '40px 40px' }} />

      {/* Content */}
      <div className="relative z-10 flex flex-col h-full px-16 py-12">
        {/* Logo */}
        <div className="flex items-center gap-2 mb-20">
          <div className="p-2 bg-white/20 rounded-lg">
            <CheckSquare className="h-6 w-6 text-white" />
          </div>
          <span className="text-2xl font-semibold text-white">TaskFlow</span>
        </div>

        {/* Main Heading */}
        <div className="flex-1 flex flex-col justify-center max-w-xl">
          <h1 className="text-6xl font-bold text-white mb-6 leading-tight">
            Start your productivity journey today
          </h1>

          <p className="text-white/80 text-xl mb-12">
            Join thousands of productive people managing their tasks smarter.
          </p>

          {/* Feature highlights */}
          <div className="space-y-6">
            <FeatureItem text="AI-powered task management" />
            <FeatureItem text="Smart reminders & scheduling" />
            <FeatureItem text="Beautiful Kanban boards" />
            <FeatureItem text="Team collaboration tools" />
          </div>
        </div>

        {/* Footer info */}
        <div className="text-white/60 text-sm mt-auto">
          © {new Date().getFullYear()} TaskFlow. All rights reserved.
        </div>
      </div>
    </div>
  );
}

function FeatureItem({ text }: { text: string }) {
  return (
    <div className="flex items-center gap-4 text-white">
      <div className="flex items-center justify-center w-6 h-6 rounded-full border border-white/40 bg-white/10">
        <span className="text-xs">✓</span>
      </div>
      <span className="text-lg font-medium">{text}</span>
    </div>
  );
}
