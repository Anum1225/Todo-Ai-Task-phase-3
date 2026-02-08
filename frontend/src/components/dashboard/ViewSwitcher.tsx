'use client';

/**
 * ViewSwitcher Component - Toggle between List, Kanban, and Calendar views
 */

import React from 'react';
import { cn } from '@/lib/utils';
import { List, Columns3, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export type ViewMode = 'list' | 'kanban' | 'calendar';

interface ViewSwitcherProps {
    currentView: ViewMode;
    onViewChange: (view: ViewMode) => void;
}

const views: { id: ViewMode; label: string; icon: typeof List }[] = [
    { id: 'list', label: 'List', icon: List },
    { id: 'kanban', label: 'Kanban', icon: Columns3 },
    { id: 'calendar', label: 'Calendar', icon: Calendar },
];

export function ViewSwitcher({ currentView, onViewChange }: ViewSwitcherProps) {
    return (
        <div className="inline-flex items-center gap-1 p-1 bg-neutral-100/80 rounded-xl border border-neutral-200/50">
            {views.map(({ id, label, icon: Icon }) => (
                <Button
                    key={id}
                    variant="ghost"
                    size="sm"
                    onClick={() => onViewChange(id)}
                    className={cn(
                        "gap-2 px-3 h-8 rounded-lg transition-all duration-200",
                        currentView === id
                            ? "bg-white text-indigo-700 shadow-sm font-semibold"
                            : "text-neutral-500 hover:text-neutral-700 hover:bg-white/50"
                    )}
                >
                    <Icon className="h-4 w-4" />
                    <span className="hidden sm:inline">{label}</span>
                </Button>
            ))}
        </div>
    );
}
