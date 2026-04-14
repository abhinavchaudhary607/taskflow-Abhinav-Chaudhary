import api from './api';
import { AuthUser, Project, Task } from '../lib/types';
// ================= AUTH =================
const COLORS = [
  '#3B82F6', // blue
  '#10B981', // green
  '#F59E0B', // yellow
  '#EF4444', // red
  '#8B5CF6', // purple
  '#EC4899', // pink
  '#14B8A6', // teal
];
const getRandomColor = () => {
  return COLORS[Math.floor(Math.random() * COLORS.length)];
};

export const login = async (email: string, password: string) => {
  const res = await api.post('/auth/login', {
    email,
    password,
  });

  const data = res.data;

    const initials = data.name
    .split(' ')
    .map((n: string) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return {
    id: data.userId,
    name: data.name,
    email: data.email,
    token: data.accessToken,
    initials,
    color: getRandomColor(),
  };
};

export const register = async (name : string, email : string, password : string) => {
  const res = await api.post('/auth/register', {
    name,
    email,
    password
  });

  const data = res.data;

  localStorage.setItem('token', data.token);

  return data;
};

export const logout = () => {
  localStorage.removeItem('token');
};

// ================= PROJECTS =================

export const getProjects = async () => {
  const res = await api.get('/projects');
  return res.data;
};

export const getProject = async (id : string) => {
  const res = await api.get(`/projects/${id}`);
  return res.data;
};

export const createProject = async (project : Project) => {
  const res = await api.post('/projects', project);
  return res.data;
};

export const updateProject = async (id : string, project : Project) => {
  const res = await api.put(`/projects/${id}`, project);
  return res.data;
};

export const deleteProject = async (id : string) => {
  const res = await api.delete(`/projects/${id}`);
  return res.data;
};

// ================= TASKS =================

export const getTasks = async (projectId : string) => {
  const res = await api.get(`/projects/${projectId}/tasks`);
  return res.data;
};

export const createTask = async (projectId : string, task : Task) => {
  const res = await api.post(`/projects/${projectId}/tasks`, task);
  return res.data;
};

export const updateTask = async (taskId : string, task : Task) => {
  const res = await api.put(`/tasks/${taskId}`, task);
  return res.data;
};

export const deleteTask = async (taskId : string) => {
  const res = await api.delete(`/tasks/${taskId}`);
  return res.data;
};