export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: string;
  initials: string;
  color: string;
}

export type ProjectStatus = 'active' | 'on-hold' | 'completed';

export interface Project {
  id: string;
  name: string;
  description: string;
  status: ProjectStatus;
  createdAt: string;
  updatedAt: string;
  members: User[];
  taskCount: number;
  completedTaskCount: number;
  color: string;
}

export type TaskStatus = 'todo' | 'in-progress' | 'in-review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'critical';

export interface Task {
  id: string;
  projectId: string;
  title: string;
  description?: string;
  status: TaskStatus;
  priority: TaskPriority;
  assignee?: User;
  dueDate?: string;
  createdAt: string;
  updatedAt: string;
  tags?: string[];
}

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  token: string;
  initials?: string;
  color?: string;
}
