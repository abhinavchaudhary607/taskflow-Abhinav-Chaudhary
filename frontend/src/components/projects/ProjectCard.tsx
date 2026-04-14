import { useNavigate } from 'react-router-dom';
import { CircleCheck as CheckCircle2, Circle, Clock, Users } from 'lucide-react';
import type { Project } from '@/lib/types';
import { cn } from '@/lib/utils';
import { formatDistanceToNow } from 'date-fns';

const STATUS_CONFIG = {
  active: { label: 'Active', className: 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800' },
  'on-hold': { label: 'On Hold', className: 'bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-400 border-amber-200 dark:border-amber-800' },
  completed: { label: 'Completed', className: 'bg-blue-50 text-blue-700 dark:bg-blue-950 dark:text-blue-400 border-blue-200 dark:border-blue-800' },
};

interface ProjectCardProps {
  project: Project;
}

export default function ProjectCard({ project }: ProjectCardProps) {
  const navigate = useNavigate();
  const progress = project.taskCount > 0
    ? Math.round((project.completedTaskCount / project.taskCount) * 100)
    : 0;
  const statusConfig = STATUS_CONFIG[project.status];
  const remaining = project.taskCount - project.completedTaskCount;

  return (
    <div
      onClick={() => navigate(`/projects/${project.id}`)}
      className="group bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 cursor-pointer hover:shadow-md hover:border-slate-300 dark:hover:border-slate-700 transition-all duration-200 flex flex-col gap-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="h-10 w-10 rounded-xl flex items-center justify-center shrink-0 text-white font-bold text-sm"
            style={{ backgroundColor: project.color }}
          >
            {project.name.charAt(0).toUpperCase()}
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors truncate text-[15px]">
              {project.name}
            </h3>
            <div className="flex items-center gap-1.5 mt-0.5">
              <Clock className="h-3 w-3 text-slate-400" />
              <span className="text-xs text-slate-400">
                {formatDistanceToNow(new Date(project.updatedAt), { addSuffix: true })}
              </span>
            </div>
          </div>
        </div>
        <span className={cn(
          'shrink-0 text-xs font-medium px-2.5 py-1 rounded-full border',
          statusConfig.className
        )}>
          {statusConfig.label}
        </span>
      </div>

      <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed line-clamp-2 flex-1">
        {project.description}
      </p>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
              {project.completedTaskCount} done
            </div>
            {remaining > 0 && (
              <div className="flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                <Circle className="h-3.5 w-3.5 text-slate-400" />
                {remaining} left
              </div>
            )}
          </div>
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-300">{progress}%</span>
        </div>
        <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${progress}%`,
              backgroundColor: progress === 100 ? '#10B981' : project.color,
            }}
          />
        </div>
      </div>

      <div className="flex items-center justify-between pt-1 border-t border-slate-100 dark:border-slate-800">
        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-2">
            {project.members.slice(0, 4).map(member => (
              <div
                key={member.id}
                title={member.name}
                className="h-7 w-7 rounded-full border-2 border-white dark:border-slate-900 flex items-center justify-center text-white text-xs font-semibold shrink-0"
                style={{ backgroundColor: member.color }}
              >
                {member.initials.charAt(0)}
              </div>
            ))}
          </div>
          {project.members.length > 4 && (
            <span className="text-xs text-slate-400">+{project.members.length - 4}</span>
          )}
        </div>
        <div className="flex items-center gap-1 text-xs text-slate-400">
          <Users className="h-3.5 w-3.5" />
          {project.members.length} member{project.members.length !== 1 ? 's' : ''}
        </div>
      </div>
    </div>
  );
}
