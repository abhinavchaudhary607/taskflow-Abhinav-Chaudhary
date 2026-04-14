import { useState } from 'react';
import { X, Pencil, Plus, TriangleAlert as AlertTriangle, ChevronDown } from 'lucide-react';
import type { Task, TaskStatus, TaskPriority, User } from '@/lib/types';
import { useApp } from '@/contexts/AppContext';
import { MOCK_USERS } from '@/lib/mock-data';
import { cn } from '@/lib/utils';

const STATUS_OPTIONS: { value: TaskStatus; label: string; color: string }[] = [
  { value: 'todo', label: 'To Do', color: '#94A3B8' },
  { value: 'in-progress', label: 'In Progress', color: '#3B82F6' },
  { value: 'in-review', label: 'In Review', color: '#F59E0B' },
  { value: 'done', label: 'Done', color: '#10B981' },
];

const PRIORITY_OPTIONS: { value: TaskPriority; label: string; color: string; bg: string }[] = [
  { value: 'low', label: 'Low', color: '#64748B', bg: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400' },
  { value: 'medium', label: 'Medium', color: '#3B82F6', bg: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400' },
  { value: 'high', label: 'High', color: '#F59E0B', bg: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400' },
  { value: 'critical', label: 'Critical', color: '#EF4444', bg: 'bg-red-50 text-red-700 dark:bg-red-950 dark:text-red-400' },
];

interface TaskModalProps {
  projectId: string;
  task?: Task;
  initialStatus?: TaskStatus;
  onClose: () => void;
}

export default function TaskModal({ projectId, task, initialStatus, onClose }: TaskModalProps) {
  const { createTask, updateTask } = useApp();
  const isEditing = !!task;

  const [title, setTitle] = useState(task?.title || '');
  const [description, setDescription] = useState(task?.description || '');
  const [status, setStatus] = useState<TaskStatus>(task?.status || initialStatus || 'todo');
  const [priority, setPriority] = useState<TaskPriority>(task?.priority || 'medium');
  const [assignee, setAssignee] = useState<User | undefined>(task?.assignee);
  const [dueDate, setDueDate] = useState(task?.dueDate || '');
  const [errors, setErrors] = useState<{ title?: string }>({});
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const { deleteTask } = useApp();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) { setErrors({ title: 'Task title is required' }); return; }
    const data: Partial<Task> = {
      title: title.trim(),
      description: description.trim() || undefined,
      status,
      priority,
      assignee,
      dueDate: dueDate || undefined,
    };
    if (isEditing && task) {
      updateTask(projectId, task.id, data);
    } else {
      createTask(projectId, data);
    }
    onClose();
  };

  const handleDelete = () => {
    if (task) {
      deleteTask(projectId, task.id);
      onClose();
    }
  };

  const selectedStatus = STATUS_OPTIONS.find(s => s.value === status)!;
  const selectedPriority = PRIORITY_OPTIONS.find(p => p.value === priority)!;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
      onClick={e => e.target === e.currentTarget && onClose()}
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 dark:border-slate-800 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-8 w-8 rounded-lg bg-blue-50 dark:bg-blue-950 flex items-center justify-center">
              {isEditing ? <Pencil className="h-4 w-4 text-blue-600 dark:text-blue-400" /> : <Plus className="h-4 w-4 text-blue-600 dark:text-blue-400" />}
            </div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              {isEditing ? 'Edit task' : 'New task'}
            </h2>
          </div>
          <button
            onClick={onClose}
            className="h-8 w-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="overflow-y-auto">
          <div className="px-6 py-5 space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Title <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                value={title}
                onChange={e => { setTitle(e.target.value); if (errors.title) setErrors({}); }}
                placeholder="What needs to be done?"
                autoFocus
                className={cn(
                  'w-full h-10 rounded-lg border bg-white dark:bg-slate-800 px-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent',
                  errors.title ? 'border-red-400' : 'border-slate-300 dark:border-slate-700'
                )}
              />
              {errors.title && <p className="mt-1 text-xs text-red-600">{errors.title}</p>}
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Description
              </label>
              <textarea
                value={description}
                onChange={e => setDescription(e.target.value)}
                placeholder="Add more context or acceptance criteria..."
                rows={3}
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Status</label>
                <div className="relative">
                  <select
                    value={status}
                    onChange={e => setStatus(e.target.value as TaskStatus)}
                    className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-3 pr-8 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
                  >
                    {STATUS_OPTIONS.map(s => (
                      <option key={s.value} value={s.value}>{s.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
                <div className="flex items-center gap-1.5 mt-1.5">
                  <span className="h-2 w-2 rounded-full" style={{ backgroundColor: selectedStatus.color }} />
                  <span className="text-xs text-slate-500">{selectedStatus.label}</span>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Priority</label>
                <div className="relative">
                  <select
                    value={priority}
                    onChange={e => setPriority(e.target.value as TaskPriority)}
                    className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-3 pr-8 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
                  >
                    {PRIORITY_OPTIONS.map(p => (
                      <option key={p.value} value={p.value}>{p.label}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
                <div className="mt-1.5">
                  <span className={cn('text-xs font-medium px-2 py-0.5 rounded-full', selectedPriority.bg)}>
                    {selectedPriority.label}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Assignee</label>
                <div className="relative">
                  <select
                    value={assignee?.id || ''}
                    onChange={e => setAssignee(MOCK_USERS.find(u => u.id === e.target.value))}
                    className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 pl-3 pr-8 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none cursor-pointer"
                  >
                    <option value="">Unassigned</option>
                    {MOCK_USERS.map(u => (
                      <option key={u.id} value={u.id}>{u.name}</option>
                    ))}
                  </select>
                  <ChevronDown className="absolute right-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-slate-400 pointer-events-none" />
                </div>
                {assignee && (
                  <div className="flex items-center gap-1.5 mt-1.5">
                    <div className="h-4 w-4 rounded-full flex items-center justify-center text-white text-[9px] font-bold"
                      style={{ backgroundColor: assignee.color }}>
                      {assignee.initials.charAt(0)}
                    </div>
                    <span className="text-xs text-slate-500 truncate">{assignee.name}</span>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-1.5">Due date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={e => setDueDate(e.target.value)}
                  className="w-full h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
          </div>

          {showDeleteConfirm ? (
            <div className="mx-6 mb-5 p-4 rounded-xl border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-950">
              <div className="flex items-start gap-3">
                <AlertTriangle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-medium text-red-700 dark:text-red-300 mb-3">
                    Delete this task permanently?
                  </p>
                  <div className="flex gap-2">
                    <button type="button" onClick={handleDelete}
                      className="h-8 px-4 rounded-lg bg-red-600 hover:bg-red-700 text-white text-xs font-semibold transition-colors">
                      Yes, delete
                    </button>
                    <button type="button" onClick={() => setShowDeleteConfirm(false)}
                      className="h-8 px-4 rounded-lg border border-red-200 dark:border-red-700 text-red-600 dark:text-red-400 text-xs font-medium hover:bg-red-100 dark:hover:bg-red-900 transition-colors">
                      Cancel
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          <div className="flex items-center gap-3 px-6 py-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/50 shrink-0">
            {isEditing && !showDeleteConfirm && (
              <button
                type="button"
                onClick={() => setShowDeleteConfirm(true)}
                className="h-9 px-3 rounded-lg text-xs font-medium text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950 border border-red-200 dark:border-red-800 transition-colors"
              >
                Delete
              </button>
            )}
            <div className="flex gap-2 ml-auto">
              <button
                type="button"
                onClick={onClose}
                className="h-9 px-4 rounded-lg border border-slate-300 dark:border-slate-700 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                {isEditing ? 'Save changes' : 'Create task'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
