'use client';

/**
 * TaskCard Component - TaskFlow Design
 * Feature: 007-dashboard-ui (User Story 1 - Redesign)
 *
 * Displays a single task with "TaskFlow" aesthetic:
 * - Clean, card-based layout with subtle shadows
 * - Pill-shaped, pastel/vibrant badges
 * - Smooth hover lift effect
 * - Refined typography and spacing
 */

import { motion } from 'framer-motion';
import { Edit2, Trash2, Calendar, RefreshCw, CheckCircle2, Circle, Clock, Tag } from 'lucide-react';
import { Task, TaskPriority, TaskCategory } from '@/types/task';
import { cn } from '@/lib/utils';
import { Checkbox } from '@/components/ui/checkbox';

interface TaskCardProps {
  task: Task;
  onToggleComplete?: (taskId: number) => void;
  onEdit?: (task: Task) => void;
  onDelete?: (task: Task) => void;
  isToggling?: boolean;
}

// Refined Priority Colors (Softer, modern palette)
const priorityStyles: Record<TaskPriority, string> = {
  [TaskPriority.HIGH]: 'bg-rose-50 text-rose-600 border-rose-200 dark:bg-rose-900/20 dark:text-rose-300 dark:border-rose-900/30',
  [TaskPriority.MEDIUM]: 'bg-amber-50 text-amber-600 border-amber-200 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-900/30',
  [TaskPriority.LOW]: 'bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-900/30',
  [TaskPriority.NONE]: 'bg-slate-50 text-slate-500 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-800',
};

// Refined Category Colors
const categoryStyles: Record<TaskCategory, string> = {
  [TaskCategory.WORK]: 'bg-violet-50 text-violet-600 border-violet-200 dark:bg-violet-900/20 dark:text-violet-300 dark:border-violet-900/30',
  [TaskCategory.HOME]: 'bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-900/30',
  [TaskCategory.PERSONAL]: 'bg-indigo-50 text-indigo-600 border-indigo-200 dark:bg-indigo-900/20 dark:text-indigo-300 dark:border-indigo-900/30',
  [TaskCategory.SHOPPING]: 'bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-900/30',
  [TaskCategory.HEALTH]: 'bg-pink-50 text-pink-600 border-pink-200 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-900/30',
  [TaskCategory.FINANCE]: 'bg-teal-50 text-teal-600 border-teal-200 dark:bg-teal-900/20 dark:text-teal-300 dark:border-teal-900/30',
  [TaskCategory.OTHER]: 'bg-slate-50 text-slate-600 border-slate-200 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-800',
};

const priorityLabels: Record<TaskPriority, string> = {
  [TaskPriority.HIGH]: 'High',
  [TaskPriority.MEDIUM]: 'Medium',
  [TaskPriority.LOW]: 'Low',
  [TaskPriority.NONE]: 'None',
};

const categoryLabels: Record<TaskCategory, string> = {
  [TaskCategory.WORK]: 'Work',
  [TaskCategory.HOME]: 'Home',
  [TaskCategory.PERSONAL]: 'Personal',
  [TaskCategory.SHOPPING]: 'Shopping',
  [TaskCategory.HEALTH]: 'Health',
  [TaskCategory.FINANCE]: 'Finance',
  [TaskCategory.OTHER]: 'Other',
};

export function TaskCard({
  task,
  onToggleComplete,
  onEdit,
  onDelete,
  isToggling = false,
}: TaskCardProps) {

  const handleToggleComplete = () => {
    if (onToggleComplete && !isToggling) {
      onToggleComplete(task.id);
    }
  };

  const priority = (task.priority as TaskPriority) || TaskPriority.NONE;
  const category = (task.category as TaskCategory) || TaskCategory.OTHER;

  const priorityStyle = priorityStyles[priority];
  const categoryStyle = categoryStyles[category];

  return (
    <motion.div
      layout
      whileHover={{ y: -4, transition: { duration: 0.2 } }}
      className={cn(
        'group relative flex flex-col gap-3 rounded-2xl border p-5 transition-all duration-300',
        'bg-white dark:bg-[#1A1A1A]', // Base Background
        'border-neutral-200/60 dark:border-white/5', // Border
        'hover:shadow-xl hover:shadow-black/5 dark:hover:shadow-black/20 hover:border-indigo-500/30', // Hover State
        task.completed && 'bg-neutral-50/50 dark:bg-[#1A1A1A]/50 opacity-75' // Completed State
      )}
    >
      {/* Top Row: Category & Actions */}
      <div className="flex items-center justify-between">
        <span className={cn(
          "text-[10px] uppercase tracking-wider font-bold px-2 py-1 rounded-full border",
          categoryStyle
        )}>
          {categoryLabels[category]}
        </span>

        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          {onEdit && (
            <button
              onClick={() => onEdit(task)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 transition-colors"
            >
              <Edit2 className="h-3.5 w-3.5" />
            </button>
          )}
          {onDelete && (
            <button
              onClick={() => onDelete(task)}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-900/20 transition-colors"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Main Content */}
      <div className="flex gap-3 items-start">
        {/* Checkbox */}
        <div className="pt-1 shrink-0">
          <button
            onClick={handleToggleComplete}
            disabled={isToggling}
            className={cn(
              "flex items-center justify-center h-5 w-5 rounded-full border-2 transition-all duration-300",
              task.completed
                ? "bg-green-500 border-green-500 text-white hover:bg-green-600"
                : "border-neutral-300 text-transparent hover:border-indigo-500 hover:text-indigo-500/20 dark:border-neutral-600"
            )}
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
          </button>
        </div>

        <div className="flex-1 min-w-0">
          <h3 className={cn(
            "font-semibold text-neutral-900 dark:text-neutral-100 leading-tight mb-1 transition-all",
            task.completed && "line-through text-neutral-400 dark:text-neutral-500"
          )}>
            {task.title || "Untitled Task"}
          </h3>
          {task.description && (
            <div
              className={cn(
                "text-sm text-neutral-500 dark:text-neutral-400 line-clamp-2 leading-relaxed prose-sm dark:prose-invert max-w-none [&_p]:m-0",
                task.completed && "text-neutral-400 dark:text-neutral-600"
              )}
              dangerouslySetInnerHTML={{ __html: task.description }}
            />
          )}
        </div>
      </div>

      {/* Footer: Meta Info */}
      <div className="flex items-center gap-3 mt-1 pt-3 border-t border-neutral-100 dark:border-white/5">
        {/* Priority */}
        <div className={cn(
          "flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium",
          priorityStyle
        )}>
          <div className={cn("h-1.5 w-1.5 rounded-full bg-current opacity-60")} />
          {priorityLabels[priority]}
        </div>

        {/* Due Date */}
        {task.due_date && (
          <div className={cn(
            "flex items-center gap-1.5 text-xs font-medium px-2 py-0.5 rounded-md border",
            new Date(task.due_date) < new Date() && !task.completed
              ? "bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-400 dark:border-red-900/30"
              : "bg-slate-50 text-slate-600 border-slate-100 dark:bg-slate-800/50 dark:text-slate-400 dark:border-slate-800"
          )}>
            <Calendar className="h-3 w-3 opacity-70" />
            {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </div>
        )}

        {/* Recurring */}
        {task.is_recurring && (
          <div className="flex items-center gap-1.5 text-xs text-indigo-600 bg-indigo-50 px-2 py-0.5 rounded-md border border-indigo-100 dark:bg-indigo-900/20 dark:text-indigo-400 dark:border-indigo-900/30">
            <RefreshCw className="h-3 w-3" />
            {task.recurring_interval ? task.recurring_interval.slice(0, 3) : "Rec"}
          </div>
        )}
      </div>
    </motion.div>
  );
}
