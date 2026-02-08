'use client';

/**
 * DashboardStats Component
 * Feature: 007-dashboard-ui (Enhanced)
 *
 * Displays animated statistics cards and charts:
 * - Total, Pending, Completed task counts
 * - Priority distribution chart
 * - Category distribution chart
 * - Beautiful gradients and animations
 */

import { Task } from '@/types/task';
import { Card } from '@/components/ui/card';
import {
  ListTodo,
  CheckCircle2,
  Clock,
  Activity,
  AlertCircle,
  Briefcase,
  User,
  Home,
  Star,
  Zap,
  TrendingUp,
} from 'lucide-react';
import {
  Chart as ChartJS,
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
} from 'chart.js';
import { Doughnut, Bar } from 'react-chartjs-2';
import { motion } from 'framer-motion';

ChartJS.register(
  ArcElement,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  Title
);

interface DashboardStatsProps {
  tasks: Task[];
}

interface StatCardProps {
  title: string;
  value: number | string;
  icon: React.ReactNode;
  gradient: string;
  textColor: string;
  delay: number;
}

function StatCard({ title, value, icon, gradient, delay }: StatCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay }}
      whileHover={{ y: -5, scale: 1.02 }}
      className="relative group"
    >
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-br ${gradient} opacity-10 blur-xl transition-opacity duration-500 group-hover:opacity-20`} />
      <Card className="relative overflow-hidden border-0 bg-white/50 backdrop-blur-xl p-6 shadow-xl ring-1 ring-black/5 dark:bg-neutral-900/50 dark:ring-white/10">
        <div className={`absolute -right-6 -top-6 h-32 w-32 rounded-full bg-gradient-to-br ${gradient} opacity-[0.08] blur-2xl group-hover:opacity-[0.15] transition-opacity duration-500`} />

        <div className="relative flex items-start justify-between">
          <div className="space-y-2">
            <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{title}</p>
            <motion.div
              initial={{ scale: 0.5, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: delay + 0.2, type: "spring" }}
            >
              <h4 className={`text-4xl font-bold bg-gradient-to-br ${gradient} bg-clip-text text-transparent`}>
                {value}
              </h4>
            </motion.div>
          </div>
          <motion.div
            className={`rounded-2xl p-3 shadow-sm bg-gradient-to-br ${gradient} text-white`}
            whileHover={{ rotate: 15, scale: 1.1 }}
            transition={{ type: "spring", stiffness: 300 }}
          >
            {icon}
          </motion.div>
        </div>

        <div className="absolute bottom-0 left-0 h-1 w-full bg-neutral-100 dark:bg-neutral-800">
          <motion.div
            className={`h-full bg-gradient-to-r ${gradient}`}
            initial={{ width: 0 }}
            animate={{ width: "100%" }}
            transition={{ duration: 1, delay: delay + 0.4 }}
          />
        </div>
      </Card>
    </motion.div>
  );
}

export function DashboardStats({ tasks }: DashboardStatsProps) {
  // Calculate statistics
  const totalTasks = tasks.length;
  const pendingTasks = tasks.filter((t) => !t.completed).length;
  const completedTasks = tasks.filter((t) => t.completed).length;
  const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

  // Priority Chart Data
  const highPriority = tasks.filter((t) => t.priority === 'high').length;
  const mediumPriority = tasks.filter((t) => t.priority === 'medium').length;
  const lowPriority = tasks.filter((t) => t.priority === 'low').length;

  const priorityChartData = {
    labels: ['High', 'Medium', 'Low'],
    datasets: [
      {
        data: [highPriority, mediumPriority, lowPriority],
        backgroundColor: [
          'rgba(239, 68, 68, 0.9)',
          'rgba(245, 158, 11, 0.9)',
          'rgba(59, 130, 246, 0.9)',
        ],
        borderColor: ['#ffffff', '#ffffff', '#ffffff'],
        borderWidth: 2,
        hoverOffset: 8,
      },
    ],
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: '75%',
    plugins: {
      legend: {
        position: 'bottom' as const,
        labels: {
          usePointStyle: true,
          pointStyle: 'circle',
          padding: 20,
          font: {
            family: "'Inter', sans-serif",
            size: 12,
            weight: 500,
          },
          color: '#64748b'
        },
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#1e293b',
        bodyColor: '#475569',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        boxPadding: 4,
        cornerRadius: 8,
        titleFont: { family: "'Inter', sans-serif", size: 14, weight: 600 },
        bodyFont: { family: "'Inter', sans-serif", size: 13 },
        callbacks: {
          label: function (context: any) {
            const value = context.parsed;
            const total = context.dataset.data.reduce((a: number, b: number) => a + b, 0);
            const percentage = total > 0 ? Math.round((value / total) * 100) + '%' : '0%';
            return ` ${context.label}: ${value} (${percentage})`;
          }
        }
      }
    },
    animation: {
      animateScale: true,
      animateRotate: true,
      duration: 1000,
      easing: 'easeOutQuart',
    }
  };

  // Category Chart Data
  const workCount = tasks.filter((t) => t.category === 'work').length;
  const personalCount = tasks.filter((t) => t.category === 'personal').length;
  const shoppingCount = tasks.filter((t) => t.category === 'shopping').length;
  const healthCount = tasks.filter((t) => t.category === 'health').length;
  const otherCount = tasks.filter((t) => {
    return !['work', 'personal', 'shopping', 'health'].includes(t.category || '');
  }).length;

  const categoryChartData = {
    labels: ['Work', 'Personal', 'Health', 'Shop', 'Other'],
    datasets: [
      {
        label: 'Tasks',
        data: [workCount, personalCount, healthCount, shoppingCount, otherCount],
        backgroundColor: [
          'rgba(99, 102, 241, 0.8)',
          'rgba(236, 72, 153, 0.8)',
          'rgba(16, 185, 129, 0.8)',
          'rgba(245, 158, 11, 0.8)',
          'rgba(107, 114, 128, 0.8)',
        ],
        borderRadius: 8,
        borderSkipped: false,
        barThickness: 24,
      },
    ],
  };

  const barChartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        display: false,
      },
      tooltip: {
        backgroundColor: 'rgba(255, 255, 255, 0.95)',
        titleColor: '#1e293b',
        bodyColor: '#475569',
        borderColor: '#e2e8f0',
        borderWidth: 1,
        padding: 12,
        cornerRadius: 8,
        titleFont: { family: "'Inter', sans-serif", size: 14, weight: 600 },
      }
    },
    scales: {
      y: {
        beginAtZero: true,
        grid: {
          color: 'rgba(241, 245, 249, 1)',
          drawBorder: false,
        },
        ticks: {
          stepSize: 1,
          font: { family: "'Inter', sans-serif", size: 11 },
          color: '#94a3b8'
        },
        border: { display: false }
      },
      x: {
        grid: { display: false },
        ticks: {
          font: { family: "'Inter', sans-serif", size: 12, weight: 500 },
          color: '#64748b'
        },
        border: { display: false }
      }
    },
    animation: {
      duration: 1000,
      easing: 'easeOutQuart',
    }
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total Tasks"
          value={totalTasks}
          icon={<ListTodo className="h-6 w-6" />}
          gradient="from-violet-500 to-purple-600"
          textColor="text-violet-700"
          delay={0}
        />
        <StatCard
          title="Pending"
          value={pendingTasks}
          icon={<Clock className="h-6 w-6" />}
          gradient="from-amber-400 to-orange-500"
          textColor="text-amber-700"
          delay={0.1}
        />
        <StatCard
          title="Completed"
          value={completedTasks}
          icon={<CheckCircle2 className="h-6 w-6" />}
          gradient="from-emerald-400 to-teal-500"
          textColor="text-emerald-700"
          delay={0.2}
        />
        <StatCard
          title="Completion Rate"
          value={`${completionRate}%`}
          icon={<TrendingUp className="h-6 w-6" />}
          gradient="from-blue-500 to-indigo-600"
          textColor="text-indigo-700"
          delay={0.3}
        />
      </div>

      {/* Charts Section */}
      {totalTasks > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="grid grid-cols-1 gap-6 lg:grid-cols-2"
        >
          {/* Priority Distribution */}
          <Card className="relative overflow-hidden border-0 bg-white/50 backdrop-blur-xl p-6 shadow-xl ring-1 ring-black/5 dark:bg-neutral-900/50">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-200">Priority Breakdown</h3>
                <p className="text-sm text-neutral-500">Distribution by importance</p>
              </div>
              <div className="rounded-full bg-red-100 p-2 text-red-600 dark:bg-red-900/20 dark:text-red-400">
                <AlertCircle className="h-5 w-5" />
              </div>
            </div>
            <div className="relative h-64 w-full flex items-center justify-center">
              <Doughnut data={priorityChartData} options={chartOptions as any} />
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-3xl font-bold text-neutral-800 dark:text-white">{totalTasks}</span>
                <span className="text-xs font-medium text-neutral-500 uppercase tracking-wider">Tasks</span>
              </div>
            </div>
          </Card>

          {/* Category Distribution */}
          <Card className="relative overflow-hidden border-0 bg-white/50 backdrop-blur-xl p-6 shadow-xl ring-1 ring-black/5 dark:bg-neutral-900/50">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold text-neutral-800 dark:text-neutral-200">Category Analysis</h3>
                <p className="text-sm text-neutral-500">Tasks by category</p>
              </div>
              <div className="rounded-full bg-indigo-100 p-2 text-indigo-600 dark:bg-indigo-900/20 dark:text-indigo-400">
                <Briefcase className="h-5 w-5" />
              </div>
            </div>
            <div className="h-64 w-full">
              <Bar data={categoryChartData} options={barChartOptions as any} />
            </div>
          </Card>
        </motion.div>
      )}
    </div>
  );
}
