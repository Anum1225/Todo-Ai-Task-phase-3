'use client';

/**
 * Sidebar Component
 * Feature: 007-dashboard-ui (User Story 8)
 *
 * Collapsible sidebar with navigation links and user profile:
 * - Navigation links for Dashboard/Tasks/Profile
 * - User profile display with avatar
 * - Logout button
 * - Collapse/expand toggle (desktop)
 * - Mobile drawer with hamburger menu
 * - Active section highlighting
 * - Smooth width transition animations
 * - Premium Glassmorphism UI
 */

import { usePathname } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  ListTodo,
  User as UserIcon,
  LogOut,
  ChevronLeft,
  ChevronRight,
  Menu,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';
import type { User } from '@/types/entities';

// Navigation items configuration
const navItems = [
  {
    label: 'Dashboard',
    href: '/dashboard',
    icon: LayoutDashboard,
    section: 'dashboard' as const,
  },
  {
    label: 'Tasks',
    href: '/dashboard/tasks',
    icon: ListTodo,
    section: 'tasks' as const,
  },
  {
    label: 'Profile',
    href: '/dashboard/profile',
    icon: UserIcon,
    section: 'profile' as const,
  },
];

type SectionType = 'dashboard' | 'tasks' | 'profile';

interface SidebarProps {
  collapsed: boolean;
  onToggleCollapse: () => void;
  user: User | null;
  onLogout: () => void;
}

/**
 * Get user initials from name
 */
function getInitials(name: string | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(' ');
  if (parts.length === 1) return parts[0].charAt(0).toUpperCase();
  return (parts[0].charAt(0) + parts[parts.length - 1].charAt(0)).toUpperCase();
}

/**
 * Determine active section based on pathname
 */
function getActiveSection(pathname: string): SectionType {
  if (pathname === '/dashboard') return 'dashboard';
  if (pathname.startsWith('/dashboard/tasks')) return 'tasks';
  if (pathname.startsWith('/dashboard/profile')) return 'profile';
  return 'dashboard';
}

/**
 * Navigation Link Component
 */
interface NavLinkProps {
  item: (typeof navItems)[0];
  isActive: boolean;
  collapsed: boolean;
  onClick?: () => void;
}

function NavLink({ item, isActive, collapsed, onClick }: NavLinkProps) {
  const Icon = item.icon;

  const linkContent = (
    <Link
      href={item.href}
      onClick={onClick}
      className={cn(
        'relative flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition-all duration-300 group overflow-hidden',
        isActive
          ? 'text-white shadow-lg shadow-indigo-500/20'
          : 'text-neutral-500 hover:text-neutral-900 hover:bg-neutral-50',
        collapsed && 'justify-center px-2'
      )}
      aria-current={isActive ? 'page' : undefined}
    >
      {isActive && (
        <motion.div
          layoutId="activeNavIndicator"
          className="absolute inset-0 bg-gradient-to-r from-violet-600 to-indigo-600 rounded-xl z-0"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ type: "spring", stiffness: 400, damping: 30 }}
        />
      )}

      <Icon className={cn('h-5 w-5 shrink-0 z-10 transition-colors duration-200', isActive ? 'text-white' : 'group-hover:text-indigo-600')} />

      <AnimatePresence mode="wait">
        {!collapsed && (
          <motion.span
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -10 }}
            transition={{ duration: 0.2 }}
            className={cn("truncate z-10", isActive ? "text-white" : "")}
          >
            {item.label}
          </motion.span>
        )}
      </AnimatePresence>
    </Link>
  );

  // When collapsed, wrap in tooltip
  if (collapsed) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>{linkContent}</TooltipTrigger>
        <TooltipContent side="right" sideOffset={10} className="bg-neutral-900 text-white border-0">
          {item.label}
        </TooltipContent>
      </Tooltip>
    );
  }

  return linkContent;
}

/**
 * Sidebar Navigation Content (shared between desktop and mobile)
 */
interface SidebarContentProps {
  user: User | null;
  activeSection: SectionType;
  collapsed: boolean;
  onLogout: () => void;
  onNavClick?: () => void;
}

function SidebarContent({
  user,
  activeSection,
  collapsed,
  onLogout,
  onNavClick,
}: SidebarContentProps) {
  return (
    <div className="flex h-full flex-col bg-white/50 backdrop-blur-xl">
      {/* Logo/Brand */}
      <div className={cn('h-6', collapsed ? 'hidden' : 'block')} /> {/* Spacer instead of logo */}

      {/* Navigation */}
      <nav
        className="flex-1 space-y-2 p-4"
        role="navigation"
        aria-label="Main navigation"
      >
        <TooltipProvider delayDuration={0}>
          {navItems.map((item) => (
            <NavLink
              key={item.href}
              item={item}
              isActive={activeSection === item.section}
              collapsed={collapsed}
              onClick={onNavClick}
            />
          ))}
        </TooltipProvider>
      </nav>

      {/* User Profile & Logout */}
      <div className={cn('p-4 mt-auto mb-2', collapsed && 'px-2')}>
        <div className={cn(
          "rounded-2xl bg-gradient-to-br from-neutral-50 to-white border border-neutral-100 p-3 shadow-sm",
          collapsed ? "p-2 bg-transparent border-0 shadow-none" : ""
        )}>
          {/* User Info */}
          <div
            className={cn(
              'flex items-center gap-3 mb-3',
              collapsed && 'justify-center mb-0'
            )}
          >
            <Avatar className="h-10 w-10 shrink-0 ring-2 ring-white shadow-md">
              <AvatarFallback className="bg-gradient-to-br from-violet-100 to-indigo-100 text-indigo-600 font-bold">
                {getInitials(user?.name)}
              </AvatarFallback>
            </Avatar>
            <AnimatePresence mode="wait">
              {!collapsed && (
                <motion.div
                  initial={{ opacity: 0, width: 0 }}
                  animate={{ opacity: 1, width: 'auto' }}
                  exit={{ opacity: 0, width: 0 }}
                  transition={{ duration: 0.2 }}
                  className="flex-1 overflow-hidden"
                >
                  <p className="truncate text-sm font-bold text-neutral-900">
                    {user?.name || 'User'}
                  </p>
                  <p className="truncate text-xs text-neutral-500 font-medium">
                    {user?.email || ''}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Logout Button */}
          {!collapsed && <div className="h-px bg-neutral-200/50 my-2" />}

          <TooltipProvider delayDuration={0}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  onClick={onLogout}
                  className={cn(
                    'w-full justify-start gap-2 text-neutral-500 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors h-9',
                    collapsed && 'justify-center px-0 h-10 w-10 mt-2'
                  )}
                >
                  <LogOut className="h-4 w-4 shrink-0" />
                  <AnimatePresence mode="wait">
                    {!collapsed && (
                      <motion.span
                        initial={{ opacity: 0, width: 0 }}
                        animate={{ opacity: 1, width: 'auto' }}
                        exit={{ opacity: 0, width: 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-xs font-medium"
                      >
                        Sign Out
                      </motion.span>
                    )}
                  </AnimatePresence>
                </Button>
              </TooltipTrigger>
              {collapsed && (
                <TooltipContent side="right" sideOffset={10} className="bg-neutral-900 text-white">
                  Logout
                </TooltipContent>
              )}
            </Tooltip>
          </TooltipProvider>
        </div>
      </div>
    </div>
  );
}

/**
 * Desktop Sidebar
 */
function DesktopSidebar({
  collapsed,
  onToggleCollapse,
  user,
  onLogout,
  activeSection,
}: SidebarProps & { activeSection: SectionType }) {
  return (
    <motion.aside
      initial={false}
      animate={{ width: collapsed ? 80 : 280 }}
      transition={{ duration: 0.4, type: "spring", stiffness: 300, damping: 30 }}
      className="relative hidden h-screen flex-shrink-0 border-r border-neutral-200/60 bg-white/80 backdrop-blur-2xl md:flex md:flex-col shadow-[4px_0_24px_-12px_rgba(0,0,0,0.05)] z-40"
      aria-expanded={!collapsed}
    >
      <SidebarContent
        user={user}
        activeSection={activeSection}
        collapsed={collapsed}
        onLogout={onLogout}
      />

      {/* Collapse Toggle Button */}
      <Button
        variant="ghost"
        size="icon"
        onClick={onToggleCollapse}
        className="absolute -right-3 top-24 z-50 h-7 w-7 rounded-full border border-neutral-200 bg-white text-neutral-500 shadow-md hover:bg-neutral-50 hover:text-indigo-600 transition-all active:scale-95"
        aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      >
        {collapsed ? (
          <ChevronRight className="h-3 w-3" />
        ) : (
          <ChevronLeft className="h-3 w-3" />
        )}
      </Button>
    </motion.aside>
  );
}

/**
 * Mobile Sidebar (Sheet/Drawer)
 */
interface MobileSidebarProps {
  user: User | null;
  onLogout: () => void;
  activeSection: SectionType;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function MobileSidebar({
  user,
  onLogout,
  activeSection,
  open,
  onOpenChange,
}: MobileSidebarProps) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="left" className="w-[300px] p-0 border-r-0 bg-white/95 backdrop-blur-xl">
        <SheetHeader className="sr-only">
          <SheetTitle>Navigation Menu</SheetTitle>
        </SheetHeader>
        <SidebarContent
          user={user}
          activeSection={activeSection}
          collapsed={false}
          onLogout={() => {
            onLogout();
            onOpenChange(false);
          }}
          onNavClick={() => onOpenChange(false)}
        />
      </SheetContent>
    </Sheet>
  );
}

/**
 * Mobile Header with Hamburger Menu
 */
interface MobileHeaderProps {
  onMenuClick: () => void;
}

export function MobileHeader({ onMenuClick }: MobileHeaderProps) {
  return (
    <header className="flex h-16 items-center border-b border-neutral-200/60 bg-white/80 backdrop-blur-md px-4 md:hidden sticky top-0 z-30">
      <Button
        variant="ghost"
        size="icon"
        onClick={onMenuClick}
        className="mr-3 text-neutral-600"
        aria-label="Open navigation menu"
      >
        <Menu className="h-6 w-6" />
      </Button>
      <Link href="/dashboard" className="flex items-center gap-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 text-white font-bold text-sm shadow-md">
          T
        </div>
        <span className="font-bold text-lg text-neutral-900">TodoApp</span>
      </Link>
    </header>
  );
}

/**
 * Main Sidebar Component
 * Renders desktop sidebar and provides mobile drawer functionality
 */
export function Sidebar({
  collapsed,
  onToggleCollapse,
  user,
  onLogout,
}: SidebarProps) {
  const pathname = usePathname();
  const activeSection = getActiveSection(pathname);

  return (
    <DesktopSidebar
      collapsed={collapsed}
      onToggleCollapse={onToggleCollapse}
      user={user}
      onLogout={onLogout}
      activeSection={activeSection}
    />
  );
}

/**
 * Mobile Sidebar Wrapper
 * To be used with MobileHeader in the layout
 */
export function MobileSidebarWrapper({
  user,
  onLogout,
  open,
  onOpenChange,
}: Omit<MobileSidebarProps, 'activeSection'>) {
  const pathname = usePathname();
  const activeSection = getActiveSection(pathname);

  return (
    <MobileSidebar
      user={user}
      onLogout={onLogout}
      activeSection={activeSection}
      open={open}
      onOpenChange={onOpenChange}
    />
  );
}

export default Sidebar;
