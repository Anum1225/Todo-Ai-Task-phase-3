// Task-related TypeScript type definitions
// Feature: 007-dashboard-ui
// Reference: specs/007-dashboard-ui/data-model.md

export enum TaskPriority {
  HIGH = 'high',
  MEDIUM = 'medium',
  LOW = 'low',
  NONE = 'none'
}

export enum TaskCategory {
  WORK = 'work',
  HOME = 'home',
  PERSONAL = 'personal',
  HEALTH = 'health',
  FINANCE = 'finance',
  SHOPPING = 'shopping',
  OTHER = 'other'
}

export interface Task {
  id: number;
  user_id: string;
  title: string;
  description: string | null;
  completed: boolean;
  priority: TaskPriority;
  category: TaskCategory;
  due_date: string | null;
  is_recurring: boolean;
  recurring_interval: string | null;
  reminder_at: string | null;
  created_at: string; // ISO 8601 timestamp
  updated_at: string; // ISO 8601 timestamp
  position: number;
}

export interface TaskCreateInput {
  title: string;
  description?: string;
  priority: TaskPriority;
  category: TaskCategory;
  due_date?: string | null;
  is_recurring?: boolean;
  recurring_interval?: string | null;
  reminder_at?: string | null;
  position?: number;
}

export interface TaskUpdateInput {
  title?: string;
  description?: string | null;
  completed?: boolean;
  priority?: TaskPriority;
  category?: TaskCategory;
  due_date?: string | null;
  is_recurring?: boolean;
  recurring_interval?: string | null;
  reminder_at?: string | null;
  position?: number;
}
