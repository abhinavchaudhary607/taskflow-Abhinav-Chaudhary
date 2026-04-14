import { useState } from 'react';
import { Calendar, CircleAlert as AlertCircle } from 'lucide-react';
import type { Task, TaskStatus } from '@/lib/types';
import { useApp } from '@/contexts/AppContext';
import { cn } from '@/lib/utils';
import { format, isPast, isToday, parseISO } from 'date-fns';

const PRIORITY_CONFIG = {
  low: { label: 'Low', className: 'bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400', dot: 'bg-slate-400' },
  medium: { label: 'Medium', className: 'bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400', dot: 'bg-blue-500' },
  high: { label: 'High', className: 'bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400', dot: 'bg-amber-500' },
  critical: { label: 'Critical', className: 'bg-red-50 text-red-600 dark:bg-red-950 dark:text-red-400', dot: 'bg-red-500' },
};

const STATUS_OPTIONS: { value: TaskStatus; label: string }[] = [
  { value: 'todo', label: 'To Do' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'in-review', label: 'In Review' },
  { value: 'done', label: 'Done' },
];

interface TaskCardProps {
  task: Task;
  projectId: string;
  onClick: () => void;
}

export default function TaskCard({ task, projectId, onClick }: TaskCardProps) {
  const { updateTaskStatus } = useApp();
  const [showStatusMenu, setShowStatusMenu] = useState(false);
  const [optimisticStatus, setOptimisticStatus] = useState<TaskStatus | null>(null);
  const [reverted, setReverted] = useState(false);

  const currentStatus = optimisticStatus ?? task.status;
  const priority = PRIORITY_CONFIG[task.priority];

  const handleStatusChange = async (newStatus: TaskStatus) => {
    const previousStatus = currentStatus;
    setOptimisticStatus(newStatus);
    setShowStatusMenu(false);
    try {
      await new Promise(resolve => setTimeout(resolve, 300));
      updateTaskStatus(projectId, task.id, newStatus);
      setOptimisticStatus(null);
    } catch {
      setOptimisticStatus(previousStatus);
      setReverted(true);
      setTimeout(() => setReverted(false), 2000);
    }
  };

  const isDueToday = task.dueDate && isToday(parseISO(task.dueDate));
  const isOverdue = task.dueDate && isPast(parseISO(task.dueDate)) && !isToday(parseISO(task.dueDate)) && currentStatus !== 'done';

  return (
    <div
      className={cn(
        'group bg-white dark:bg-slate-900 rounded-xl border p-3.5 cursor-pointer hover:shadow-sm transition-all duration-150 select-none',
        reverted
          ? 'border-red-300 dark:border-red-700 bg-red-50/50 dark:bg-red-950/20'
          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
      )}
      onClick={onClick}
    >
      <div className="flex items-start justify-between gap-2 mb-2.5">
        <p className={cn(
          'text-sm font-medium leading-snug text-slate-800 dark:text-slate-200 flex-1',
          currentStatus === 'done' && 'line-through text-slate-400 dark:text-slate-500'
        )}>
          {task.title}
        </p>
        <div
          className="relative shrink-0"
          onClick={e => { e.stopPropagation(); setShowStatusMenu(s => !s); }}
        >
          <button
            className={cn(
              'h-5 w-5 rounded-full border-2 flex items-center justify-center transition-colors',
              currentStatus === 'done'
                ? 'bg-emerald-500 border-emerald-500'
                : 'border-slate-300 dark:border-slate-600 hover:border-blue-400 dark:hover:border-blue-500 bg-white dark:bg-slate-900'
            )}
          >
            {currentStatus === 'done' && (
              <svg className="h-2.5 w-2.5 text-white" fill="none" viewBox="0 0 12 12">
                <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </button>
          {showStatusMenu && (
            <div className="absolute right-0 top-7 z-20 bg-white dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 shadow-lg py-1 w-36">
              {STATUS_OPTIONS.map(opt => (
                <button
                  key={opt.value}
                  onClick={e => { e.stopPropagation(); handleStatusChange(opt.value); }}
                  className={cn(
                    'w-full text-left px-3 py-2 text-xs hover:bg-slate-50 dark:hover:bg-slate-700 transition-colors',
                    opt.value === currentStatus ? 'text-blue-600 dark:text-blue-400 font-medium' : 'text-slate-600 dark:text-slate-300'
                  )}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-xs text-slate-400 dark:text-slate-500 mb-2.5 line-clamp-2 leading-relaxed">
          {task.description}
        </p>
      )}

      {task.tags && task.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-2.5">
          {task.tags.slice(0, 3).map(tag => (
            <span key={tag} className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              {tag}
            </span>
          ))}
          {task.tags.length > 3 && (
            <span className="text-[10px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400">
              +{task.tags.length - 3}
            </span>
          )}
        </div>
      )}

      <div className="flex items-center justify-between gap-2">
        <span className={cn('flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full', priority.className)}>
          <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
          {priority.label}
        </span>

        <div className="flex items-center gap-2">
          {task.dueDate && (
            <div className={cn(
              'flex items-center gap-1 text-[10px]',
              isOverdue ? 'text-red-500' : isDueToday ? 'text-amber-500' : 'text-slate-400 dark:text-slate-500'
            )}>
              {isOverdue && <AlertCircle className="h-3 w-3" />}
              {!isOverdue && <Calendar className="h-3 w-3" />}
              {format(parseISO(task.dueDate), 'MMM d')}
            </div>
          )}

          {task.assignee && (
            <div
              title={task.assignee.name}
              className="h-5 w-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0"
              style={{ backgroundColor: task.assignee.color }}
            >
              {task.assignee.initials.charAt(0)}
            </div>
          )}
        </div>
      </div>

      {reverted && (
        <p className="mt-2 text-[10px] text-red-500 dark:text-red-400">
          Status update failed — reverted
        </p>
      )}
    </div>
  );
}
