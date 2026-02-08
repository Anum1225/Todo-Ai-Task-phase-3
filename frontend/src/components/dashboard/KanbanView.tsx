'use client';

/**
 * KanbanView Component - Drag and drop Kanban board for tasks
 * Supports reordering within columns and transition between all 4 status columns
 */

import React, { useState, useMemo } from 'react';
import {
    DndContext,
    DragOverlay,
    closestCorners,
    KeyboardSensor,
    PointerSensor,
    useSensor,
    useSensors,
    DragStartEvent,
    DragEndEvent,
    DragOverEvent,
} from '@dnd-kit/core';
import {
    arrayMove,
    SortableContext,
    sortableKeyboardCoordinates,
    verticalListSortingStrategy,
    useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Task, TaskPriority, TaskCategory } from '@/types/task';
import { cn } from '@/lib/utils';
import {
    CheckCircle2, Circle, MoreVertical, Edit3, Trash2,
    Calendar as CalendarIcon, AlertTriangle, Repeat, GripVertical
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

interface KanbanViewProps {
    tasks: Task[];
    onToggleComplete: (taskId: number) => void;
    onEdit: (task: Task) => void;
    onDelete: (task: Task) => void;
    onUpdateTask?: (taskId: number, data: Partial<Task>) => void;
    togglingTaskId?: number | null;
}

const priorityColors: Record<TaskPriority, string> = {
    [TaskPriority.HIGH]: 'bg-red-50 text-red-600 border-red-100 dark:bg-red-900/20 dark:text-red-300 dark:border-red-900/30',
    [TaskPriority.MEDIUM]: 'bg-amber-50 text-amber-600 border-amber-100 dark:bg-amber-900/20 dark:text-amber-300 dark:border-amber-900/30',
    [TaskPriority.LOW]: 'bg-emerald-50 text-emerald-600 border-emerald-100 dark:bg-emerald-900/20 dark:text-emerald-300 dark:border-emerald-900/30',
    [TaskPriority.NONE]: 'bg-neutral-50 text-neutral-500 border-neutral-100 dark:bg-neutral-800/50 dark:text-neutral-400 dark:border-neutral-800',
};

const categoryColors: Record<TaskCategory, string> = {
    [TaskCategory.WORK]: 'bg-blue-50 text-blue-600 border-blue-100 dark:bg-blue-900/20 dark:text-blue-300 dark:border-blue-900/30',
    [TaskCategory.HOME]: 'bg-purple-50 text-purple-600 border-purple-100 dark:bg-purple-900/20 dark:text-purple-300 dark:border-purple-900/30',
    [TaskCategory.PERSONAL]: 'bg-pink-50 text-pink-600 border-pink-100 dark:bg-pink-900/20 dark:text-pink-300 dark:border-pink-900/30',
    [TaskCategory.HEALTH]: 'bg-green-50 text-green-600 border-green-100 dark:bg-green-900/20 dark:text-green-300 dark:border-green-900/30',
    [TaskCategory.FINANCE]: 'bg-yellow-50 text-yellow-700 border-yellow-100 dark:bg-yellow-900/20 dark:text-yellow-300 dark:border-yellow-900/30',
    [TaskCategory.SHOPPING]: 'bg-orange-50 text-orange-600 border-orange-100 dark:bg-orange-900/20 dark:text-orange-300 dark:border-orange-900/30',
    [TaskCategory.OTHER]: 'bg-neutral-50 text-neutral-600 border-neutral-100 dark:bg-neutral-800/50 dark:text-neutral-400 dark:border-neutral-800',
};

type ColumnId = 'todo' | 'upcoming' | 'overdue' | 'done';

interface KanbanColumnType {
    id: ColumnId;
    title: string;
    color: string;
    bgColor: string;
}

const columns: KanbanColumnType[] = [
    { id: 'todo', title: 'To Do', color: 'text-blue-600', bgColor: 'bg-blue-50/50' },
    { id: 'upcoming', title: 'Upcoming', color: 'text-amber-600', bgColor: 'bg-amber-50/50' },
    { id: 'overdue', title: 'Overdue', color: 'text-red-600', bgColor: 'bg-red-50/50' },
    { id: 'done', title: 'Completed', color: 'text-emerald-600', bgColor: 'bg-emerald-50/50' },
];

const SortableTaskItem = ({
    task,
    onToggleComplete,
    onEdit,
    onDelete,
    isToggling,
}: {
    task: Task;
    onToggleComplete: (taskId: number) => void;
    onEdit: (task: Task) => void;
    onDelete: (task: Task) => void;
    isToggling: boolean;
}) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
        id: task.id,
        data: { type: 'Task', task },
    });

    const style = { transform: CSS.Transform.toString(transform), transition };
    const isOverdue = task.due_date && !task.completed && new Date(task.due_date) < new Date(new Date().setHours(0, 0, 0, 0));

    if (isDragging) {
        return (
            <div ref={setNodeRef} style={style} className="bg-indigo-50 border-2 border-indigo-500 opacity-40 rounded-xl h-[120px] mb-3" />
        );
    }

    return (
        <div ref={setNodeRef} style={style} className={cn(
            "group relative bg-white dark:bg-neutral-900 rounded-xl border border-neutral-200/80 dark:border-neutral-800 p-4 shadow-sm mb-3",
            "hover:shadow-md hover:border-indigo-200 dark:hover:border-indigo-900/50 transition-all duration-200",
            task.completed && "opacity-60"
        )}>
            <div {...attributes} {...listeners} className="absolute left-1 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-50 transition-opacity cursor-grab hover:cursor-grabbing p-1 z-10">
                <GripVertical className="h-4 w-4 text-neutral-400" />
            </div>

            <div className="flex items-start gap-3 pl-4">
                <button onClick={() => onToggleComplete(task.id)} disabled={isToggling} className={cn("mt-0.5 shrink-0 transition-all duration-200", isToggling && "animate-pulse")}>
                    {task.completed ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <Circle className="h-5 w-5 text-neutral-300 hover:text-indigo-400" />}
                </button>
                <div className="flex-1 min-w-0">
                    <h3 className={cn("font-semibold text-sm text-neutral-800 dark:text-neutral-200 line-clamp-2 leading-tight", task.completed && "line-through text-neutral-400")}>{task.title}</h3>
                    {task.description && (
                        <div
                            className="text-[11px] text-neutral-500 dark:text-neutral-400 line-clamp-1 mt-1 leading-relaxed opacity-80 prose-xs dark:prose-invert max-w-none [&_p]:m-0"
                            dangerouslySetInnerHTML={{ __html: task.description }}
                        />
                    )}
                </div>
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="h-7 w-7 opacity-0 group-hover:opacity-100 transition-opacity"><MoreVertical className="h-4 w-4" /></Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end" className="w-36">
                        <DropdownMenuItem onClick={() => onEdit(task)} className="gap-2 cursor-pointer"><Edit3 className="h-4 w-4" /> Edit</DropdownMenuItem>
                        <DropdownMenuItem onClick={() => onDelete(task)} className="gap-2 cursor-pointer text-red-600 focus:text-red-600"><Trash2 className="h-4 w-4" /> Delete</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>

            <div className="flex flex-wrap gap-1.5 mt-3 pl-4">
                <span className={cn("px-2 py-0.5 text-[10px] font-semibold rounded-full border", priorityColors[task.priority as TaskPriority || TaskPriority.NONE])}>{task.priority || 'None'}</span>
                <span className={cn("px-2 py-0.5 text-[10px] font-semibold rounded-full border", categoryColors[task.category as TaskCategory || TaskCategory.OTHER])}>{task.category || 'Other'}</span>
                {task.is_recurring && (
                    <span className="px-2 py-0.5 text-[10px] font-semibold rounded-full bg-violet-50 text-violet-600 border border-violet-100 flex items-center gap-1"><Repeat className="h-3 w-3" /> {task.recurring_interval}</span>
                )}
            </div>

            {task.due_date && (
                <div className={cn("flex items-center gap-1.5 mt-3 pl-4 text-xs font-medium", isOverdue ? "text-red-500" : "text-neutral-500 dark:text-neutral-400")}>
                    {isOverdue ? <AlertTriangle className="h-3.5 w-3.5" /> : <CalendarIcon className="h-3.5 w-3.5" />}
                    {new Date(task.due_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                </div>
            )}
        </div>
    );
};

export function KanbanView({
    tasks: initialTasks,
    onToggleComplete,
    onEdit,
    onDelete,
    onUpdateTask,
    togglingTaskId,
}: KanbanViewProps) {
    const getTaskColumn = (task: Task): ColumnId => {
        if (task.completed) return 'done';
        const dueDate = task.due_date ? new Date(task.due_date) : null;
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        if (dueDate && dueDate < today) return 'overdue';
        if (dueDate && dueDate >= today) return 'upcoming';
        return 'todo';
    };

    const [activeId, setActiveId] = useState<number | null>(null);
    const [tasks, setTasks] = useState<Task[]>(initialTasks);

    React.useEffect(() => {
        setTasks(initialTasks);
    }, [initialTasks]);

    const sensors = useSensors(
        useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
        useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
    );

    const onDragStart = (event: DragStartEvent) => {
        setActiveId(event.active.id as number);
    };

    const onDragEnd = (event: DragEndEvent) => {
        const { active, over } = event;
        setActiveId(null);
        if (!over) return;

        const activeTaskId = active.id as number;
        const overId = over.id as string;

        const taskToMove = tasks.find(t => t.id === activeTaskId);
        if (!taskToMove) return;

        // Determine destination column and position
        let targetColumn: ColumnId;
        let newIndex: number | null = null;
        let neighboringTasks: Task[] = [];

        if (['todo', 'upcoming', 'overdue', 'done'].includes(overId)) {
            // Dropped on a column
            targetColumn = overId as ColumnId;
            const columnTasks = tasksByColumn[targetColumn];
            newIndex = columnTasks.length;
            neighboringTasks = columnTasks;
        } else {
            // Dropped on another task
            const overTask = tasks.find(t => t.id === Number(overId));
            if (!overTask) return;
            targetColumn = getTaskColumn(overTask);
            const columnTasks = tasksByColumn[targetColumn];
            newIndex = columnTasks.findIndex(t => t.id === overTask.id);
            neighboringTasks = columnTasks;
        }

        const currentColumn = getTaskColumn(taskToMove);
        const isSameColumn = currentColumn === targetColumn;

        // Calculate new position
        let newPosition: number;
        if (neighboringTasks.length === 0) {
            newPosition = 0;
        } else if (newIndex === 0) {
            newPosition = neighboringTasks[0].position - 1;
        } else if (newIndex >= neighboringTasks.length) {
            newPosition = neighboringTasks[neighboringTasks.length - 1].position + 1;
        } else {
            // Between two tasks
            const before = neighboringTasks[newIndex - 1];
            const after = neighboringTasks[newIndex];
            newPosition = (before.position + after.position) / 2;
        }

        // Prepare property updates
        const updates: Partial<Task> = { position: newPosition };
        const now = new Date();
        now.setHours(12, 0, 0, 0);
        const yesterday = new Date(now); yesterday.setDate(now.getDate() - 1);
        const tomorrow = new Date(now); tomorrow.setDate(now.getDate() + 1);

        if (!isSameColumn) {
            if (targetColumn === 'done') {
                updates.completed = true;
            } else {
                updates.completed = false;
                if (targetColumn === 'overdue') updates.due_date = yesterday.toISOString();
                else if (targetColumn === 'upcoming') updates.due_date = tomorrow.toISOString();
                else if (targetColumn === 'todo') updates.due_date = null;
            }
        }

        // Update Backend
        if (onUpdateTask) {
            onUpdateTask(activeTaskId, updates);

            // Optimistic Update
            setTasks(prev => {
                const updatedTasks = prev.map(t => t.id === activeTaskId ? { ...t, ...updates } : t);
                // We don't need arrayMove here because tasksByColumn useMemo sorts by position
                return updatedTasks;
            });
        }
    };

    const tasksByColumn = useMemo(() => {
        const grouped: Record<ColumnId, Task[]> = { todo: [], upcoming: [], overdue: [], done: [] };
        tasks.sort((a, b) => a.position - b.position).forEach((task) => {
            grouped[getTaskColumn(task)].push(task);
        });
        return grouped;
    }, [tasks]);

    return (
        <DndContext sensors={sensors} collisionDetection={closestCorners} onDragStart={onDragStart} onDragEnd={onDragEnd}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4 h-full overflow-x-auto min-h-[calc(100vh-12rem)]">
                {columns.map((column) => (
                    <div key={column.id} id={column.id} className={cn("flex flex-col rounded-2xl border border-neutral-200/80 dark:border-neutral-800/50 overflow-hidden h-full min-h-[500px]", column.bgColor)}>
                        <div className="flex items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-800 bg-white/80 dark:bg-neutral-900/80 backdrop-blur-sm sticky top-0 z-10">
                            <div className="flex items-center gap-2">
                                <span className={cn("font-bold text-sm", column.color)}>{column.title}</span>
                                <span className="px-2 py-0.5 text-xs font-semibold bg-neutral-100 dark:bg-neutral-800 text-neutral-600 dark:text-neutral-400 rounded-full">{tasksByColumn[column.id].length}</span>
                            </div>
                        </div>

                        <SortableContext id={column.id} items={tasksByColumn[column.id].map(t => t.id)} strategy={verticalListSortingStrategy}>
                            <div id={column.id} className="flex-1 p-3 overflow-y-auto scrollbar-thin scrollbar-thumb-neutral-200 dark:scrollbar-thumb-neutral-800">
                                {tasksByColumn[column.id].map((task) => (
                                    <SortableTaskItem key={task.id} task={task} onToggleComplete={onToggleComplete} onEdit={onEdit} onDelete={onDelete} isToggling={togglingTaskId === task.id} />
                                ))}
                                {tasksByColumn[column.id].length === 0 && (
                                    <div className="h-full min-h-[100px] flex items-center justify-center text-neutral-400 dark:text-neutral-600 text-xs italic opacity-50">Drop tasks here</div>
                                )}
                            </div>
                        </SortableContext>
                    </div>
                ))}
            </div>

            <DragOverlay>
                {activeId ? (
                    <div className="bg-white dark:bg-neutral-900 rounded-xl border border-indigo-200 dark:border-indigo-900/50 p-4 shadow-xl opacity-90 rotate-2 cursor-grabbing w-[280px]">
                        <div className="h-4 w-3/4 bg-neutral-100 dark:bg-neutral-800 rounded mb-2"></div>
                        <div className="h-3 w-1/2 bg-neutral-50 dark:bg-neutral-800/50 rounded"></div>
                    </div>
                ) : null}
            </DragOverlay>
        </DndContext>
    );
}
