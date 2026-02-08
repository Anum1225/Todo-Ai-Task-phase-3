'use client';

/**
 * DeleteConfirmDialog Component
 * Redesigned with Premium Theme
 */

import { motion } from 'framer-motion';
import { AlertTriangle, Trash2, X } from 'lucide-react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';
import { useDeleteTask } from '@/lib/hooks/useTasks';

interface DeleteConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  taskId: number | null;
  taskTitle: string | null;
}

export function DeleteConfirmDialog({
  open,
  onOpenChange,
  taskId,
  taskTitle,
}: DeleteConfirmDialogProps) {
  const { mutate: deleteTask, isPending } = useDeleteTask();

  const handleDelete = () => {
    if (taskId === null) return;

    deleteTask(taskId, {
      onSuccess: () => {
        onOpenChange(false);
      },
    });
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[480px] w-[95vw] overflow-hidden p-0 rounded-3xl border border-rose-100 bg-white/95 backdrop-blur-xl shadow-2xl">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.4, type: 'spring', stiffness: 300, damping: 30 }}
        >
          {/* Premium Header Section (Destructive themed) */}
          <div className="relative overflow-hidden bg-gradient-to-r from-rose-600 to-red-600 px-8 py-8">
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full bg-white/10 blur-3xl animate-pulse" />
            <div className="absolute -left-12 -bottom-12 h-32 w-32 rounded-full bg-rose-400/20 blur-2xl" />

            <div className="relative flex items-center justify-between">
              <AlertDialogHeader>
                <div className="flex items-center gap-3 mb-1">
                  <div className="p-2 bg-white/20 rounded-xl backdrop-blur-md border border-white/10 shadow-inner">
                    <Trash2 className="h-6 w-6 text-white" />
                  </div>
                  <AlertDialogTitle className="text-2xl font-black text-white tracking-tight">
                    Confirm Deletion
                  </AlertDialogTitle>
                </div>
              </AlertDialogHeader>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                onClick={() => onOpenChange(false)}
                className="text-white/70 hover:bg-white/10 hover:text-white rounded-full h-10 w-10"
              >
                <X className="h-6 w-6" />
              </Button>
            </div>
          </div>

          {/* Content */}
          <div className="p-8">
            <AlertDialogDescription asChild>
              <div className="space-y-4">
                <div className="flex flex-col items-center justify-center py-6 px-4 bg-rose-50/50 rounded-2xl border-2 border-rose-100 border-dashed">
                  <p className="text-neutral-500 text-sm font-medium mb-1">Warning: Irreversible action</p>
                  <p className="text-neutral-900 text-lg font-bold text-center leading-tight">
                    Delete "<span className="text-rose-600">{taskTitle || 'this task'}</span>"?
                  </p>
                </div>

                <p className="text-neutral-500 text-sm font-medium text-center px-4">
                  All data associated with this achievement will be permanently removed from Nova's database.
                </p>
              </div>
            </AlertDialogDescription>

            <AlertDialogFooter className="mt-8 flex items-center justify-center gap-3 sm:flex-row flex-col">
              <AlertDialogCancel asChild>
                <Button
                  variant="ghost"
                  disabled={isPending}
                  className="px-8 h-12 text-sm font-bold text-neutral-500 hover:bg-neutral-100 rounded-2xl w-full sm:w-auto"
                >
                  Keep Task
                </Button>
              </AlertDialogCancel>
              <AlertDialogAction asChild>
                <Button
                  onClick={handleDelete}
                  disabled={isPending}
                  className="px-10 h-12 bg-gradient-to-r from-rose-600 to-red-600 text-white font-bold text-sm rounded-2xl shadow-xl shadow-rose-200 hover:shadow-2xl transition-all w-full sm:w-auto"
                >
                  {isPending ? (
                    <span className="flex items-center gap-2">
                      <motion.div animate={{ rotate: 360 }} transition={{ duration: 1, repeat: Infinity, ease: 'linear' }} className="h-4 w-4 rounded-full border-2 border-white border-t-transparent" />
                      Removing...
                    </span>
                  ) : (
                    'Confirm Delete'
                  )}
                </Button>
              </AlertDialogAction>
            </AlertDialogFooter>
          </div>
        </motion.div>
      </AlertDialogContent>
    </AlertDialog>
  );
}
