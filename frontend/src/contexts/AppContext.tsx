import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import type { Project, Task, TaskStatus } from '@/lib/types';
import { mockApi, MOCK_USERS } from '@/lib/mock-data';
import * as apiService from '@/api/apiService';

interface AppContextValue {
  projects: Project[];
  projectsLoading: boolean;
  projectsError: string | null;
  fetchProjects: () => Promise<void>;
  createProject: (data: { name: string; description: string; color: string }) => void;

  tasks: Record<string, Task[]>;
  tasksLoading: Record<string, boolean>;
  tasksError: Record<string, string | null>;
  fetchTasks: (projectId: string) => Promise<void>;
  createTask: (projectId: string, data: Partial<Task>) => void;
  updateTask: (projectId: string, taskId: string, data: Partial<Task>) => void;
  updateTaskStatus: (projectId: string, taskId: string, status: TaskStatus) => void;
  deleteTask: (projectId: string, taskId: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectsError, setProjectsError] = useState<string | null>(null);

  const [tasks, setTasks] = useState<Record<string, Task[]>>({});
  const [tasksLoading, setTasksLoading] = useState<Record<string, boolean>>({});
  const [tasksError, setTasksError] = useState<Record<string, string | null>>({});

  const fetchProjects = useCallback(async () => {
    setProjectsLoading(true);
    setProjectsError(null);
    try {
      const data = await mockApi.getProjects();
      setProjects(data);
    } catch (e) {
      setProjectsError(e instanceof Error ? e.message : 'Failed to load projects');
    } finally {
      setProjectsLoading(false);
    }
  }, []);

  const createProject = useCallback((data: { name: string; description: string; color: string }) => {
    const newProject: Project = {
      id: `p-${Date.now()}`,
      name: data.name,
      description: data.description,
      status: 'active',
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      members: [MOCK_USERS[0]],
      taskCount: 0,
      completedTaskCount: 0,
      color: data.color,
    };
    setProjects(prev => [newProject, ...prev]);
    setTasks(prev => ({ ...prev, [newProject.id]: [] }));
  }, []);

  const fetchTasks = useCallback(async (projectId: string) => {
    setTasksLoading(prev => ({ ...prev, [projectId]: true }));
    setTasksError(prev => ({ ...prev, [projectId]: null }));
    try {
      const data = await mockApi.getTasks(projectId);
      setTasks(prev => ({ ...prev, [projectId]: data }));
    } catch (e) {
      setTasksError(prev => ({ ...prev, [projectId]: e instanceof Error ? e.message : 'Failed to load tasks' }));
    } finally {
      setTasksLoading(prev => ({ ...prev, [projectId]: false }));
    }
  }, []);

  const createTask = useCallback((projectId: string, data: Partial<Task>) => {
    const newTask: Task = {
      id: `t-${Date.now()}`,
      projectId,
      title: data.title || 'Untitled Task',
      description: data.description,
      status: data.status || 'todo',
      priority: data.priority || 'medium',
      assignee: data.assignee,
      dueDate: data.dueDate,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      tags: data.tags || [],
    };
    setTasks(prev => ({ ...prev, [projectId]: [...(prev[projectId] || []), newTask] }));
    setProjects(prev => prev.map(p =>
      p.id === projectId ? { ...p, taskCount: p.taskCount + 1 } : p
    ));
  }, []);

  const updateTask = useCallback((projectId: string, taskId: string, data: Partial<Task>) => {
    setTasks(prev => ({
      ...prev,
      [projectId]: (prev[projectId] || []).map(t =>
        t.id === taskId ? { ...t, ...data, updatedAt: new Date().toISOString() } : t
      ),
    }));
  }, []);

  const updateTaskStatus = useCallback((projectId: string, taskId: string, status: TaskStatus) => {
    setTasks(prev => {
      const projectTasks = prev[projectId] || [];
      const task = projectTasks.find(t => t.id === taskId);
      if (!task) return prev;

      const wasCompletedBefore = task.status === 'done';
      const isCompletingNow = status === 'done';

      const updated = projectTasks.map(t =>
        t.id === taskId ? { ...t, status, updatedAt: new Date().toISOString() } : t
      );

      if (!wasCompletedBefore && isCompletingNow) {
        setProjects(p => p.map(pr =>
          pr.id === projectId ? { ...pr, completedTaskCount: pr.completedTaskCount + 1 } : pr
        ));
      } else if (wasCompletedBefore && !isCompletingNow) {
        setProjects(p => p.map(pr =>
          pr.id === projectId ? { ...pr, completedTaskCount: Math.max(0, pr.completedTaskCount - 1) } : pr
        ));
      }

      return { ...prev, [projectId]: updated };
    });
  }, []);

  const deleteTask = useCallback((projectId: string, taskId: string) => {
    setTasks(prev => {
      const projectTasks = prev[projectId] || [];
      const task = projectTasks.find(t => t.id === taskId);
      if (!task) return prev;

      setProjects(p => p.map(pr => {
        if (pr.id !== projectId) return pr;
        const taskCountDelta = -1;
        const completedDelta = task.status === 'done' ? -1 : 0;
        return {
          ...pr,
          taskCount: Math.max(0, pr.taskCount + taskCountDelta),
          completedTaskCount: Math.max(0, pr.completedTaskCount + completedDelta),
        };
      }));

      return { ...prev, [projectId]: projectTasks.filter(t => t.id !== taskId) };
    });
  }, []);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  return (
    <AppContext.Provider value={{
      projects, projectsLoading, projectsError, fetchProjects, createProject,
      tasks, tasksLoading, tasksError, fetchTasks,
      createTask, updateTask, updateTaskStatus, deleteTask,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
