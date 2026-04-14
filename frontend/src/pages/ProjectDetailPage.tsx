import { useEffect, useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Plus, CircleAlert as AlertCircle, RefreshCw, ArrowLeft, CircleCheck as CheckCircle2, LayoutGrid, List, SlidersHorizontal, X, ClipboardList } from 'lucide-react';
import type { Task, TaskStatus } from '@/lib/types';
import { useApp } from '@/contexts/AppContext';
import { MOCK_USERS } from '@/lib/mock-data';
import Navbar from '@/components/layout/Navbar';
import TaskCard from '@/components/tasks/TaskCard';
import TaskModal from '@/components/tasks/TaskModal';
import { cn } from '@/lib/utils';

const COLUMNS: { id: TaskStatus; label: string; color: string; bg: string }[] = [
  { id: 'todo', label: 'To Do', color: 'text-slate-600 dark:text-slate-400', bg: 'bg-slate-100 dark:bg-slate-800' },
  { id: 'in-progress', label: 'In Progress', color: 'text-blue-600 dark:text-blue-400', bg: 'bg-blue-100 dark:bg-blue-900/40' },
  { id: 'in-review', label: 'In Review', color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-100 dark:bg-amber-900/40' },
  { id: 'done', label: 'Done', color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-100 dark:bg-emerald-900/40' },
];

const PRIORITY_FILTER_OPTIONS = [
  { value: '', label: 'Any priority' },
  { value: 'critical', label: 'Critical' },
  { value: 'high', label: 'High' },
  { value: 'medium', label: 'Medium' },
  { value: 'low', label: 'Low' },
];

type ViewMode = 'board' | 'list';

function KanbanColumn({
  column,
  tasks,
  projectId,
  onAddTask,
  onEditTask,
}: {
  column: typeof COLUMNS[number];
  tasks: Task[];
  projectId: string;
  onAddTask: (status: TaskStatus) => void;
  onEditTask: (task: Task) => void;
}) {
  return (
    <div className="flex-shrink-0 w-72 sm:w-80 flex flex-col gap-3">
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-2">
          <span className={cn('text-xs font-semibold uppercase tracking-wider', column.color)}>
            {column.label}
          </span>
          <span className={cn('h-5 min-w-5 px-1.5 rounded-full text-xs font-bold flex items-center justify-center', column.bg, column.color)}>
            {tasks.length}
          </span>
        </div>
        <button
          onClick={() => onAddTask(column.id)}
          className="h-6 w-6 rounded-md flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors"
          title={`Add task to ${column.label}`}
        >
          <Plus className="h-3.5 w-3.5" />
        </button>
      </div>

      <div className="flex flex-col gap-2 min-h-[120px]">
        {tasks.length === 0 ? (
          <div
            onClick={() => onAddTask(column.id)}
            className="flex flex-col items-center justify-center p-6 rounded-xl border-2 border-dashed border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 cursor-pointer hover:border-blue-300 dark:hover:border-blue-700 hover:text-blue-500 dark:hover:text-blue-400 transition-colors group"
          >
            <Plus className="h-5 w-5 mb-1 group-hover:scale-110 transition-transform" />
            <span className="text-xs">Add task</span>
          </div>
        ) : (
          tasks.map(task => (
            <TaskCard
              key={task.id}
              task={task}
              projectId={projectId}
              onClick={() => onEditTask(task)}
            />
          ))
        )}
      </div>
    </div>
  );
}

function ListView({
  tasks,
  projectId,
  onEditTask,
}: {
  tasks: Task[];
  projectId: string;
  onEditTask: (task: Task) => void;
}) {
  const { updateTaskStatus } = useApp();
  const PRIORITY_DOT = {
    low: 'bg-slate-400',
    medium: 'bg-blue-500',
    high: 'bg-amber-500',
    critical: 'bg-red-500',
  };

  if (tasks.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-16 text-center">
        <ClipboardList className="h-10 w-10 text-slate-300 dark:text-slate-700 mb-3" />
        <p className="text-sm text-slate-400 dark:text-slate-500">No tasks match your filters</p>
      </div>
    );
  }

  return (
    <div className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 overflow-hidden">
      <div className="hidden sm:grid grid-cols-[1fr_100px_90px_100px_120px_36px] gap-3 px-4 py-3 border-b border-slate-100 dark:border-slate-800 text-xs font-medium text-slate-400 dark:text-slate-500 uppercase tracking-wide">
        <span>Task</span>
        <span>Status</span>
        <span>Priority</span>
        <span>Assignee</span>
        <span>Due date</span>
        <span />
      </div>
      <div className="divide-y divide-slate-100 dark:divide-slate-800">
        {tasks.map(task => (
          <div
            key={task.id}
            onClick={() => onEditTask(task)}
            className="grid grid-cols-1 sm:grid-cols-[1fr_100px_90px_100px_120px_36px] gap-2 sm:gap-3 px-4 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 cursor-pointer transition-colors items-center"
          >
            <div className="flex items-start gap-2.5">
              <button
                className={cn(
                  'h-4 w-4 rounded-full border-2 flex-shrink-0 mt-0.5 transition-colors',
                  task.status === 'done'
                    ? 'bg-emerald-500 border-emerald-500'
                    : 'border-slate-300 dark:border-slate-600 hover:border-blue-400'
                )}
                onClick={e => {
                  e.stopPropagation();
                  updateTaskStatus(projectId, task.id, task.status === 'done' ? 'todo' : 'done');
                }}
              >
                {task.status === 'done' && (
                  <svg className="h-2.5 w-2.5 text-white mx-auto" fill="none" viewBox="0 0 12 12">
                    <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
              <span className={cn('text-sm font-medium text-slate-800 dark:text-slate-200', task.status === 'done' && 'line-through text-slate-400 dark:text-slate-500')}>
                {task.title}
              </span>
            </div>

            <div className="flex sm:block">
              <span className="text-xs text-slate-400 sm:hidden mr-1">Status:</span>
              <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">
                {task.status.replace('-', ' ')}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <span className={cn('h-1.5 w-1.5 rounded-full', PRIORITY_DOT[task.priority])} />
              <span className="text-xs text-slate-500 dark:text-slate-400 capitalize">{task.priority}</span>
            </div>

            <div>
              {task.assignee ? (
                <div className="flex items-center gap-1.5">
                  <div className="h-5 w-5 rounded-full flex items-center justify-center text-white text-[9px] font-bold shrink-0" style={{ backgroundColor: task.assignee.color }}>
                    {task.assignee.initials.charAt(0)}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate hidden sm:block">{task.assignee.name.split(' ')[0]}</span>
                </div>
              ) : (
                <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
              )}
            </div>

            <div>
              {task.dueDate ? (
                <span className="text-xs text-slate-500 dark:text-slate-400">{task.dueDate}</span>
              ) : (
                <span className="text-xs text-slate-300 dark:text-slate-600">—</span>
              )}
            </div>

            <button
              onClick={e => { e.stopPropagation(); onEditTask(task); }}
              className="hidden sm:flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <SlidersHorizontal className="h-3.5 w-3.5" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ProjectDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { projects, tasks, tasksLoading, tasksError, fetchTasks } = useApp();

  const project = projects.find(p => p.id === id);
  const projectTasks = tasks[id!] || [];
  const isLoadingTasks = tasksLoading[id!];
  const tasksErrorMsg = tasksError[id!];

  const [viewMode, setViewMode] = useState<ViewMode>('board');
  const [filterStatus, setFilterStatus] = useState<string>('');
  const [filterAssignee, setFilterAssignee] = useState<string>('');
  const [filterPriority, setFilterPriority] = useState<string>('');
  const [showFilters, setShowFilters] = useState(false);
  const [taskModal, setTaskModal] = useState<{ open: boolean; task?: Task; initialStatus?: TaskStatus }>({ open: false });

  useEffect(() => {
    if (id && !tasks[id]) {
      fetchTasks(id);
    }
  }, [id, tasks, fetchTasks]);

  const filteredTasks = useMemo(() => {
    return projectTasks.filter(t => {
      if (filterStatus && t.status !== filterStatus) return false;
      if (filterAssignee && t.assignee?.id !== filterAssignee) return false;
      if (filterPriority && t.priority !== filterPriority) return false;
      return true;
    });
  }, [projectTasks, filterStatus, filterAssignee, filterPriority]);

  const activeFilterCount = [filterStatus, filterAssignee, filterPriority].filter(Boolean).length;

  const clearFilters = () => {
    setFilterStatus('');
    setFilterAssignee('');
    setFilterPriority('');
  };

  if (!project && !isLoadingTasks) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
        <Navbar />
        <div className="flex flex-col items-center justify-center py-32 text-center px-4">
          <AlertCircle className="h-12 w-12 text-slate-300 dark:text-slate-700 mb-4" />
          <h2 className="text-xl font-semibold text-slate-700 dark:text-slate-300 mb-2">Project not found</h2>
          <p className="text-sm text-slate-400 mb-6">This project may have been deleted or you don't have access.</p>
          <Link to="/projects" className="flex items-center gap-2 text-sm text-blue-600 dark:text-blue-400 hover:underline">
            <ArrowLeft className="h-4 w-4" />
            Back to projects
          </Link>
        </div>
      </div>
    );
  }

  const progress = project ? (project.taskCount > 0
    ? Math.round((project.completedTaskCount / project.taskCount) * 100)
    : 0) : 0;

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col">
      <Navbar />

      <div className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 py-5 sm:py-6">
          {project ? (
            <>
              <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-5">
                <div className="flex items-center gap-4">
                  <div className="h-12 w-12 rounded-xl flex items-center justify-center text-white font-bold text-lg shrink-0"
                    style={{ backgroundColor: project.color }}>
                    {project.name.charAt(0)}
                  </div>
                  <div>
                    <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-slate-100">{project.name}</h1>
                    <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 max-w-xl line-clamp-1">{project.description}</p>
                  </div>
                </div>
                <button
                  onClick={() => setTaskModal({ open: true })}
                  className="flex items-center gap-2 h-9 pl-3 pr-4 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shrink-0 shadow-sm"
                >
                  <Plus className="h-4 w-4" />
                  Add task
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-4 sm:gap-6">
                <div className="flex items-center gap-2">
                  <div className="flex -space-x-2">
                    {project.members.slice(0, 5).map(m => (
                      <div key={m.id} title={m.name}
                        className="h-6 w-6 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-white text-[9px] font-bold shrink-0"
                        style={{ backgroundColor: m.color }}>
                        {m.initials.charAt(0)}
                      </div>
                    ))}
                  </div>
                  <span className="text-xs text-slate-500 dark:text-slate-400">{project.members.length} member{project.members.length !== 1 ? 's' : ''}</span>
                </div>
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <CheckCircle2 className="h-4 w-4 text-emerald-500" />
                  {project.completedTaskCount} / {project.taskCount} tasks completed
                </div>
                <div className="flex items-center gap-2 flex-1 max-w-48 sm:max-w-64">
                  <div className="flex-1 h-1.5 rounded-full bg-slate-100 dark:bg-slate-800">
                    <div className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${progress}%`, backgroundColor: progress === 100 ? '#10B981' : project.color }} />
                  </div>
                  <span className="text-xs font-semibold text-slate-600 dark:text-slate-300 w-8 text-right">{progress}%</span>
                </div>
              </div>
            </>
          ) : (
            <div className="space-y-3">
              <div className="h-7 w-64 rounded-lg bg-slate-200 dark:bg-slate-800 animate-pulse" />
              <div className="h-4 w-96 rounded bg-slate-100 dark:bg-slate-700/50 animate-pulse" />
            </div>
          )}
        </div>
      </div>

      <div className="sticky top-16 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-screen-xl mx-auto px-4 sm:px-6 h-12 flex items-center gap-3">
          <div className="flex items-center rounded-lg border border-slate-200 dark:border-slate-800 p-0.5 bg-white dark:bg-slate-900">
            <button
              onClick={() => setViewMode('board')}
              className={cn('h-7 px-3 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors',
                viewMode === 'board' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200')}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Board
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={cn('h-7 px-3 rounded-md flex items-center gap-1.5 text-xs font-medium transition-colors',
                viewMode === 'list' ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900' : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200')}
            >
              <List className="h-3.5 w-3.5" />
              List
            </button>
          </div>

          <button
            onClick={() => setShowFilters(s => !s)}
            className={cn(
              'flex items-center gap-1.5 h-8 px-3 rounded-lg text-xs font-medium border transition-colors',
              activeFilterCount > 0
                ? 'border-blue-300 dark:border-blue-700 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400'
                : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
            )}
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
            {activeFilterCount > 0 && (
              <span className="h-4 w-4 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center font-bold">
                {activeFilterCount}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button onClick={clearFilters} className="flex items-center gap-1 text-xs text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors">
              <X className="h-3 w-3" />
              Clear
            </button>
          )}

          <div className="ml-auto flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
            <span>{filteredTasks.length} task{filteredTasks.length !== 1 ? 's' : ''}</span>
            {activeFilterCount > 0 && <span className="text-slate-300 dark:text-slate-600">filtered</span>}
          </div>
        </div>

        {showFilters && (
          <div className="border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 px-4 sm:px-6 py-3 flex flex-wrap gap-3">
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-medium">Status</label>
              <select
                value={filterStatus}
                onChange={e => setFilterStatus(e.target.value)}
                className="h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 px-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">All statuses</option>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="in-review">In Review</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-medium">Assignee</label>
              <select
                value={filterAssignee}
                onChange={e => setFilterAssignee(e.target.value)}
                className="h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 px-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                <option value="">Anyone</option>
                {MOCK_USERS.map(u => (
                  <option key={u.id} value={u.id}>{u.name}</option>
                ))}
              </select>
            </div>
            <div className="flex items-center gap-2">
              <label className="text-xs text-slate-500 dark:text-slate-400 font-medium">Priority</label>
              <select
                value={filterPriority}
                onChange={e => setFilterPriority(e.target.value)}
                className="h-7 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-xs text-slate-700 dark:text-slate-200 px-2 focus:outline-none focus:ring-1 focus:ring-blue-500"
              >
                {PRIORITY_FILTER_OPTIONS.map(o => (
                  <option key={o.value} value={o.value}>{o.label}</option>
                ))}
              </select>
            </div>
          </div>
        )}
      </div>

      <main className="flex-1 max-w-screen-xl mx-auto w-full px-4 sm:px-6 py-6">
        {tasksErrorMsg && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 mb-6">
            <AlertCircle className="h-5 w-5 text-red-600 shrink-0" />
            <p className="text-sm text-red-700 dark:text-red-300 flex-1">{tasksErrorMsg}</p>
            <button onClick={() => id && fetchTasks(id)} className="flex items-center gap-1.5 text-xs text-red-600 hover:underline">
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {isLoadingTasks ? (
          <div className="flex gap-4 overflow-x-auto pb-4">
            {COLUMNS.map(col => (
              <div key={col.id} className="flex-shrink-0 w-72 sm:w-80 space-y-3">
                <div className="h-5 w-24 rounded bg-slate-200 dark:bg-slate-800 animate-pulse" />
                {Array.from({ length: 3 }).map((_, i) => (
                  <div key={i} className="h-24 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                ))}
              </div>
            ))}
          </div>
        ) : viewMode === 'board' ? (
          <div className="flex gap-4 overflow-x-auto pb-6 -mx-4 sm:-mx-0 px-4 sm:px-0">
            {COLUMNS.map(col => (
              <KanbanColumn
                key={col.id}
                column={col}
                tasks={filteredTasks.filter(t => t.status === col.id)}
                projectId={id!}
                onAddTask={status => setTaskModal({ open: true, initialStatus: status })}
                onEditTask={task => setTaskModal({ open: true, task })}
              />
            ))}
          </div>
        ) : (
          <ListView
            tasks={filteredTasks}
            projectId={id!}
            onEditTask={task => setTaskModal({ open: true, task })}
          />
        )}
      </main>

      {taskModal.open && (
        <TaskModal
          projectId={id!}
          task={taskModal.task}
          initialStatus={taskModal.initialStatus}
          onClose={() => setTaskModal({ open: false })}
        />
      )}
    </div>
  );
}
