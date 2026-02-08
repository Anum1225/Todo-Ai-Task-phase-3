'use client';

/**
 * CalendarView Component - Monthly Calendar with Daily Task List
 * Layout: Left side Calendar Grid, Right side Daily Task List
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Task, TaskPriority, TaskCategory } from '@/types/task';
import { cn } from '@/lib/utils';
import { ChevronLeft, ChevronRight, Plus, Calendar as CalendarIcon, Clock, CheckCircle2, Circle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    format,
    addMonths,
    subMonths,
    startOfMonth,
    endOfMonth,
    startOfWeek,
    endOfWeek,
    eachDayOfInterval,
    isSameMonth,
    isSameDay,
    addDays,
    isToday
} from 'date-fns';

interface CalendarViewProps {
    tasks: Task[];
    onToggleComplete: (taskId: number) => void;
    onEdit: (task: Task) => void;
    onDelete: (task: Task) => void;
    onAdd: () => void;
    togglingTaskId?: number | null;
}

// Priority color mapping
const priorityColors: Record<TaskPriority, string> = {
    [TaskPriority.HIGH]: 'bg-red-50 text-red-600 border-red-100',
    [TaskPriority.MEDIUM]: 'bg-amber-50 text-amber-600 border-amber-100',
    [TaskPriority.LOW]: 'bg-emerald-50 text-emerald-600 border-emerald-100',
    [TaskPriority.NONE]: 'bg-neutral-50 text-neutral-500 border-neutral-100',
};

// Category badge color mapping
const categoryColors: Record<TaskCategory, string> = {
    [TaskCategory.WORK]: 'bg-blue-500 text-white',
    [TaskCategory.HOME]: 'bg-purple-500 text-white',
    [TaskCategory.PERSONAL]: 'bg-pink-500 text-white',
    [TaskCategory.HEALTH]: 'bg-green-500 text-white',
    [TaskCategory.FINANCE]: 'bg-yellow-500 text-white',
    [TaskCategory.SHOPPING]: 'bg-orange-500 text-white',
    [TaskCategory.OTHER]: 'bg-neutral-500 text-white',
};

export function CalendarView({
    tasks,
    onToggleComplete,
    onEdit,
    onDelete,
    onAdd,
    togglingTaskId
}: CalendarViewProps) {
    const [currentMonth, setCurrentMonth] = useState(new Date());
    const [selectedDate, setSelectedDate] = useState(new Date());

    const startDate = startOfWeek(startOfMonth(currentMonth));
    const endDate = endOfWeek(endOfMonth(currentMonth));
    const days = eachDayOfInterval({ start: startDate, end: endDate });

    const nextMonth = () => setCurrentMonth(addMonths(currentMonth, 1));
    const prevMonth = () => setCurrentMonth(subMonths(currentMonth, 1));
    const goToToday = () => {
        const today = new Date();
        setCurrentMonth(today);
        setSelectedDate(today);
    };

    // Filter tasks for the selected date
    const selectedDateTasks = tasks.filter(task => {
        if (!task.due_date) return false;
        return isSameDay(new Date(task.due_date), selectedDate);
    });

    // Get tasks for a specific date (for dot indicators)
    const getTasksForDate = (date: Date) => {
        return tasks.filter(task => {
            if (!task.due_date) return false;
            return isSameDay(new Date(task.due_date), date);
        });
    };

    return (
        <div className="flex flex-col lg:flex-row gap-6 h-[calc(100vh-200px)] min-h-[600px]">
            {/* Left Column: Calendar Grid */}
            <div className="flex-1 bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm flex flex-col">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <h2 className="text-2xl font-bold text-neutral-800">
                        {format(currentMonth, 'MMMM yyyy')}
                    </h2>
                    <div className="flex items-center gap-2">
                        <Button variant="outline" size="icon" onClick={prevMonth} className="h-9 w-9 rounded-xl">
                            <ChevronLeft className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" onClick={goToToday} className="h-9 rounded-xl font-medium px-4">
                            Today
                        </Button>
                        <Button variant="outline" size="icon" onClick={nextMonth} className="h-9 w-9 rounded-xl">
                            <ChevronRight className="h-4 w-4" />
                        </Button>
                    </div>
                </div>

                {/* Days Header */}
                <div className="grid grid-cols-7 mb-4">
                    {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
                        <div key={day} className="text-center text-sm font-semibold text-neutral-400 py-2">
                            {day}
                        </div>
                    ))}
                </div>

                {/* Calendar Grid */}
                <div className="grid grid-cols-7 gap-2 flex-1">
                    {days.map((day, dayIdx) => {
                        const isSelected = isSameDay(day, selectedDate);
                        const isCurrentMonth = isSameMonth(day, currentMonth);
                        const dayTasks = getTasksForDate(day);
                        const hasTasks = dayTasks.length > 0;
                        const isTodayDate = isToday(day);

                        return (
                            <button
                                key={day.toString()}
                                onClick={() => setSelectedDate(day)}
                                className={cn(
                                    "relative flex flex-col items-center justify-start py-3 rounded-2xl transition-all duration-200 min-h-[60px]",
                                    !isCurrentMonth && "text-neutral-300",
                                    isSelected ? "bg-indigo-600 text-white shadow-lg shadow-indigo-200 scale-105 z-10" : "hover:bg-neutral-50",
                                    isTodayDate && !isSelected && "text-indigo-600 font-bold bg-indigo-50"
                                )}
                            >
                                <span className={cn("text-sm font-medium", isSelected ? "text-white" : "")}>
                                    {format(day, 'd')}
                                </span>
                                {hasTasks && (
                                    <div className="flex gap-1 mt-1">
                                        {dayTasks.slice(0, 3).map((task, i) => (
                                            <div
                                                key={i}
                                                className={cn(
                                                    "h-1.5 w-1.5 rounded-full",
                                                    isSelected ? "bg-white/50" : "bg-indigo-400"
                                                )}
                                            />
                                        ))}
                                        {dayTasks.length > 3 && (
                                            <div className={cn("h-1.5 w-1.5 rounded-full", isSelected ? "bg-white/50" : "bg-neutral-300")} />
                                        )}
                                    </div>
                                )}
                                {hasTasks && isSelected && (
                                    <span className="text-[10px] mt-1 font-medium bg-white/20 px-1.5 rounded text-white">
                                        {dayTasks.length}
                                    </span>
                                )}
                            </button>
                        );
                    })}
                </div>
            </div>

            {/* Right Column: Daily Tasks */}
            <div className="w-full lg:w-[400px] flex flex-col gap-6">
                <div className="bg-white rounded-3xl border border-neutral-200 p-6 shadow-sm flex-1 flex flex-col">
                    <div className="flex items-center justify-between mb-6">
                        <div>
                            <h3 className="text-lg font-bold text-neutral-800">
                                {format(selectedDate, 'EEEE, MMM d')}
                            </h3>
                            <p className="text-sm text-neutral-500">
                                {selectedDateTasks.length} tasks
                            </p>
                        </div>
                        <Button className="h-9 w-9 rounded-xl p-0" variant="outline" onClick={onAdd}>
                            <Plus className="h-4 w-4" />
                        </Button>
                    </div>

                    <div className="flex-1 overflow-y-auto space-y-3 custom-scrollbar pr-2">
                        {selectedDateTasks.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-full text-neutral-400 py-10">
                                <CalendarIcon className="h-10 w-10 mb-3 opacity-20" />
                                <p className="text-sm">No tasks for this day</p>
                                <Button variant="link" className="text-indigo-600 mt-2" onClick={onAdd}>Add a task</Button>
                            </div>
                        ) : (
                            <AnimatePresence mode="popLayout">
                                {selectedDateTasks.map((task) => (
                                    <motion.div
                                        key={task.id}
                                        initial={{ opacity: 0, x: 20 }}
                                        animate={{ opacity: 1, x: 0 }}
                                        exit={{ opacity: 0, x: -20 }}
                                        className="group bg-neutral-50 rounded-2xl p-4 border border-neutral-100 hover:border-indigo-100 hover:bg-white hover:shadow-md transition-all duration-200"
                                    >
                                        <div className="flex items-start gap-3">
                                            <button
                                                onClick={() => onToggleComplete(task.id)}
                                                disabled={togglingTaskId === task.id}
                                                className="mt-1 shrink-0"
                                            >
                                                {task.completed ? (
                                                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                                                ) : (
                                                    <Circle className="h-5 w-5 text-amber-400 hover:text-emerald-500 transition-colors" />
                                                )}
                                            </button>
                                            <div className="flex-1 min-w-0">
                                                <h4 className={cn(
                                                    "font-semibold text-neutral-800 text-sm mb-1",
                                                    task.completed && "line-through text-neutral-400"
                                                )}>
                                                    {task.title}
                                                </h4>
                                                {task.description && (
                                                    <div
                                                        className={cn(
                                                            "text-xs text-neutral-500 line-clamp-2 mb-2 prose-xs dark:prose-invert max-w-none [&_p]:m-0",
                                                            task.completed && "text-neutral-400"
                                                        )}
                                                        dangerouslySetInnerHTML={{ __html: task.description }}
                                                    />
                                                )}
                                                <div className="flex flex-wrap gap-2 mt-2">
                                                    <span className={cn("px-2 py-0.5 text-[10px] font-semibold rounded-md flex items-center gap-1", categoryColors[task.category])}>
                                                        {task.category}
                                                    </span>
                                                    <span className={cn("px-2 py-0.5 text-[10px] font-semibold rounded-md border", priorityColors[task.priority])}>
                                                        {task.priority}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </AnimatePresence>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}

