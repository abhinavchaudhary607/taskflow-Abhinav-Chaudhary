import { useState } from 'react';
import { Plus, FolderOpen, RefreshCw, CircleAlert as AlertCircle } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useApp } from '@/contexts/AppContext';
import ProjectCard from '@/components/projects/ProjectCard';
import CreateProjectModal from '@/components/projects/CreateProjectModal';
import Navbar from '@/components/layout/Navbar';

const FILTER_OPTIONS = [
  { value: 'all', label: 'All projects' },
  { value: 'active', label: 'Active' },
  { value: 'on-hold', label: 'On hold' },
  { value: 'completed', label: 'Completed' },
];

export default function ProjectsPage() {
  const { user } = useAuth();
  const { projects, projectsLoading, projectsError, fetchProjects } = useApp();
  const [showCreate, setShowCreate] = useState(false);
  const [filter, setFilter] = useState('all');

  const firstName = user?.name.split(' ')[0] || 'there';
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';

  const filtered = filter === 'all'
    ? projects
    : projects.filter(p => p.status === filter);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <Navbar />

      <main className="max-w-screen-xl mx-auto px-4 sm:px-6 py-8 sm:py-10">
        <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 dark:text-slate-100">
              {greeting}, {firstName}
            </h1>
            <p className="mt-1 text-slate-500 dark:text-slate-400 text-sm">
              {projectsLoading ? 'Loading your projects...' : `${projects.length} project${projects.length !== 1 ? 's' : ''} in your workspace`}
            </p>
          </div>
          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 h-10 pl-4 pr-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors shadow-sm shrink-0"
          >
            <Plus className="h-4 w-4" />
            New project
          </button>
        </div>

        <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
          {FILTER_OPTIONS.map(opt => (
            <button
              key={opt.value}
              onClick={() => setFilter(opt.value)}
              className={`shrink-0 h-8 px-3.5 rounded-full text-xs font-medium transition-colors ${
                filter === opt.value
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
              }`}
            >
              {opt.label}
            </button>
          ))}
          {filter !== 'all' && (
            <span className="text-xs text-slate-400 ml-1">
              {filtered.length} result{filtered.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>

        {projectsError && (
          <div className="flex items-center gap-3 p-4 rounded-xl bg-red-50 dark:bg-red-950 border border-red-200 dark:border-red-800 mb-6">
            <AlertCircle className="h-5 w-5 text-red-600 dark:text-red-400 shrink-0" />
            <div className="flex-1">
              <p className="text-sm font-medium text-red-700 dark:text-red-300">{projectsError}</p>
            </div>
            <button
              onClick={fetchProjects}
              className="flex items-center gap-1.5 text-xs text-red-600 dark:text-red-400 hover:underline"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}

        {projectsLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 p-5 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="h-10 w-10 rounded-xl bg-slate-200 dark:bg-slate-800 animate-pulse" />
                  <div className="flex-1 space-y-2">
                    <div className="h-4 rounded bg-slate-200 dark:bg-slate-800 animate-pulse w-3/4" />
                    <div className="h-3 rounded bg-slate-100 dark:bg-slate-800/50 animate-pulse w-1/2" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-3 rounded bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
                  <div className="h-3 rounded bg-slate-100 dark:bg-slate-800/50 animate-pulse w-4/5" />
                </div>
                <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 animate-pulse" />
                <div className="flex justify-between">
                  <div className="flex -space-x-2">
                    {[0,1,2].map(j => (
                      <div key={j} className="h-7 w-7 rounded-full bg-slate-200 dark:bg-slate-800 animate-pulse border-2 border-white dark:border-slate-900" />
                    ))}
                  </div>
                  <div className="h-4 w-20 rounded bg-slate-100 dark:bg-slate-800/50 animate-pulse" />
                </div>
              </div>
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <div className="h-20 w-20 rounded-2xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center mb-5">
              <FolderOpen className="h-10 w-10 text-slate-400" />
            </div>
            <h3 className="text-lg font-semibold text-slate-700 dark:text-slate-300 mb-2">
              {filter === 'all' ? 'No projects yet' : `No ${filter} projects`}
            </h3>
            <p className="text-sm text-slate-400 dark:text-slate-500 max-w-xs mb-6">
              {filter === 'all'
                ? 'Create your first project to start organizing tasks and collaborating with your team.'
                : `You don't have any ${filter} projects at the moment.`}
            </p>
            {filter === 'all' && (
              <button
                onClick={() => setShowCreate(true)}
                className="flex items-center gap-2 h-10 pl-4 pr-5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition-colors"
              >
                <Plus className="h-4 w-4" />
                Create your first project
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered.map(project => (
              <ProjectCard key={project.id} project={project} />
            ))}
          </div>
        )}
      </main>

      {showCreate && <CreateProjectModal onClose={() => setShowCreate(false)} />}
    </div>
  );
}
