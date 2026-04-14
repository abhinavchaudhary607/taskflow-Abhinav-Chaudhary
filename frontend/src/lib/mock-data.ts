import type { User, Project, Task } from './types';

export const MOCK_USERS: User[] = [
  { id: 'u1', name: 'Alice Johnson', email: 'alice@example.com', role: 'Frontend Developer', initials: 'AJ', color: '#3B82F6' },
  { id: 'u2', name: 'Bob Smith', email: 'bob@example.com', role: 'Backend Developer', initials: 'BS', color: '#10B981' },
  { id: 'u3', name: 'Carol White', email: 'carol@example.com', role: 'Designer', initials: 'CW', color: '#F59E0B' },
  { id: 'u4', name: 'David Brown', email: 'david@example.com', role: 'QA Engineer', initials: 'DB', color: '#EF4444' },
  { id: 'u5', name: 'Emma Davis', email: 'emma@example.com', role: 'Product Manager', initials: 'ED', color: '#8B5CF6' },
];

export const MOCK_PROJECTS: Project[] = [
  {
    id: 'p1',
    name: 'E-Commerce Platform',
    description: 'Rebuild the online store with improved UX, faster checkout, and mobile-first design.',
    status: 'active',
    createdAt: '2024-01-10T10:00:00Z',
    updatedAt: '2024-04-08T14:30:00Z',
    members: [MOCK_USERS[0], MOCK_USERS[1], MOCK_USERS[2], MOCK_USERS[3]],
    taskCount: 12,
    completedTaskCount: 5,
    color: '#3B82F6',
  },
  {
    id: 'p2',
    name: 'Mobile App v2.0',
    description: 'Native iOS & Android app with offline support, push notifications, and improved performance.',
    status: 'active',
    createdAt: '2024-02-01T09:00:00Z',
    updatedAt: '2024-04-09T11:00:00Z',
    members: [MOCK_USERS[0], MOCK_USERS[1], MOCK_USERS[4]],
    taskCount: 9,
    completedTaskCount: 3,
    color: '#10B981',
  },
  {
    id: 'p3',
    name: 'Marketing Website',
    description: 'New landing pages, blog, and case studies to drive lead generation and brand awareness.',
    status: 'on-hold',
    createdAt: '2024-03-15T08:00:00Z',
    updatedAt: '2024-03-28T16:00:00Z',
    members: [MOCK_USERS[2], MOCK_USERS[4]],
    taskCount: 6,
    completedTaskCount: 6,
    color: '#F59E0B',
  },
  {
    id: 'p4',
    name: 'API Integration Hub',
    description: 'Centralized integration layer for third-party services: payment, shipping, analytics, and CRM.',
    status: 'active',
    createdAt: '2024-04-01T10:00:00Z',
    updatedAt: '2024-04-10T09:15:00Z',
    members: [MOCK_USERS[1], MOCK_USERS[3], MOCK_USERS[4]],
    taskCount: 8,
    completedTaskCount: 1,
    color: '#EF4444',
  },
];

export const MOCK_TASKS: Task[] = [
  // E-Commerce Platform
  { id: 't1', projectId: 'p1', title: 'Design new checkout flow wireframes', description: 'Create high-fidelity wireframes for the updated checkout process, including guest checkout and saved payment methods.', status: 'done', priority: 'high', assignee: MOCK_USERS[2], dueDate: '2024-03-20', createdAt: '2024-01-15T10:00:00Z', updatedAt: '2024-03-20T14:00:00Z', tags: ['design', 'ux'] },
  { id: 't2', projectId: 'p1', title: 'Implement product search with filters', description: 'Build full-text search with category, price range, rating, and availability filters.', status: 'done', priority: 'high', assignee: MOCK_USERS[0], dueDate: '2024-03-25', createdAt: '2024-01-20T10:00:00Z', updatedAt: '2024-03-24T16:00:00Z', tags: ['frontend', 'search'] },
  { id: 't3', projectId: 'p1', title: 'Cart persistence across sessions', description: 'Store cart items in backend tied to user account, sync on login.', status: 'done', priority: 'medium', assignee: MOCK_USERS[1], dueDate: '2024-04-01', createdAt: '2024-02-01T10:00:00Z', updatedAt: '2024-04-01T11:00:00Z', tags: ['backend', 'auth'] },
  { id: 't4', projectId: 'p1', title: 'Payment gateway integration', description: 'Integrate Stripe payment processing with 3D Secure support.', status: 'in-review', priority: 'critical', assignee: MOCK_USERS[1], dueDate: '2024-04-15', createdAt: '2024-02-10T10:00:00Z', updatedAt: '2024-04-08T10:00:00Z', tags: ['backend', 'payments'] },
  { id: 't5', projectId: 'p1', title: 'Mobile responsive product pages', description: 'Ensure all product detail pages render correctly on devices from 375px wide.', status: 'in-progress', priority: 'high', assignee: MOCK_USERS[0], dueDate: '2024-04-18', createdAt: '2024-02-15T10:00:00Z', updatedAt: '2024-04-07T14:00:00Z', tags: ['frontend', 'responsive'] },
  { id: 't6', projectId: 'p1', title: 'Write E2E tests for checkout', description: 'Playwright tests covering add-to-cart, checkout, and order confirmation.', status: 'in-progress', priority: 'medium', assignee: MOCK_USERS[3], dueDate: '2024-04-20', createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-04-06T12:00:00Z', tags: ['testing', 'e2e'] },
  { id: 't7', projectId: 'p1', title: 'Order tracking page', description: 'Build order history and real-time tracking UI for customers.', status: 'todo', priority: 'medium', assignee: MOCK_USERS[0], dueDate: '2024-04-28', createdAt: '2024-03-10T10:00:00Z', updatedAt: '2024-03-10T10:00:00Z', tags: ['frontend'] },
  { id: 't8', projectId: 'p1', title: 'Performance audit and optimizations', description: 'Identify and fix Core Web Vitals issues, lazy loading, and bundle size.', status: 'todo', priority: 'high', assignee: undefined, dueDate: '2024-05-01', createdAt: '2024-03-15T10:00:00Z', updatedAt: '2024-03-15T10:00:00Z', tags: ['performance'] },
  { id: 't9', projectId: 'p1', title: 'Admin dashboard for orders', description: 'Internal dashboard for managing orders, refunds, and customer communications.', status: 'todo', priority: 'low', assignee: MOCK_USERS[1], dueDate: '2024-05-10', createdAt: '2024-03-20T10:00:00Z', updatedAt: '2024-03-20T10:00:00Z', tags: ['admin'] },
  { id: 't10', projectId: 'p1', title: 'Email notification templates', description: 'Design and implement transactional email templates for order confirmations and shipping updates.', status: 'in-review', priority: 'medium', assignee: MOCK_USERS[2], dueDate: '2024-04-12', createdAt: '2024-03-25T10:00:00Z', updatedAt: '2024-04-05T09:00:00Z', tags: ['email', 'design'] },
  { id: 't11', projectId: 'p1', title: 'SEO meta tags and structured data', description: 'Add Open Graph, Twitter cards, and schema.org markup to product pages.', status: 'todo', priority: 'medium', assignee: MOCK_USERS[0], dueDate: '2024-05-05', createdAt: '2024-04-01T10:00:00Z', updatedAt: '2024-04-01T10:00:00Z', tags: ['seo', 'frontend'] },
  { id: 't12', projectId: 'p1', title: 'QA regression testing pass', description: 'Full regression test run before go-live. Cover all critical user flows.', status: 'todo', priority: 'critical', assignee: MOCK_USERS[3], dueDate: '2024-05-15', createdAt: '2024-04-05T10:00:00Z', updatedAt: '2024-04-05T10:00:00Z', tags: ['testing', 'qa'] },

  // Mobile App v2.0
  { id: 't13', projectId: 'p2', title: 'Offline mode with data sync', description: 'Implement local SQLite storage and background sync when connectivity is restored.', status: 'in-progress', priority: 'critical', assignee: MOCK_USERS[1], dueDate: '2024-04-20', createdAt: '2024-02-05T10:00:00Z', updatedAt: '2024-04-08T16:00:00Z', tags: ['mobile', 'offline'] },
  { id: 't14', projectId: 'p2', title: 'Push notification system', description: 'Integrate FCM and APNs for rich push notifications with deep linking.', status: 'done', priority: 'high', assignee: MOCK_USERS[1], dueDate: '2024-03-30', createdAt: '2024-02-10T10:00:00Z', updatedAt: '2024-03-29T14:00:00Z', tags: ['mobile', 'notifications'] },
  { id: 't15', projectId: 'p2', title: 'Redesign home screen', description: 'New personalized home screen with widgets and quick actions based on user behavior.', status: 'done', priority: 'high', assignee: MOCK_USERS[2], dueDate: '2024-03-25', createdAt: '2024-02-15T10:00:00Z', updatedAt: '2024-03-24T11:00:00Z', tags: ['design', 'mobile'] },
  { id: 't16', projectId: 'p2', title: 'Biometric authentication', description: 'Face ID and fingerprint login support for iOS and Android.', status: 'in-review', priority: 'high', assignee: MOCK_USERS[0], dueDate: '2024-04-16', createdAt: '2024-03-01T10:00:00Z', updatedAt: '2024-04-07T15:00:00Z', tags: ['auth', 'security'] },
  { id: 't17', projectId: 'p2', title: 'App performance profiling', description: 'Profile startup time, memory usage, and frame rate. Hit 60fps target throughout.', status: 'todo', priority: 'medium', assignee: MOCK_USERS[1], dueDate: '2024-04-25', createdAt: '2024-03-10T10:00:00Z', updatedAt: '2024-03-10T10:00:00Z', tags: ['performance'] },
  { id: 't18', projectId: 'p2', title: 'App Store submission preparation', description: 'Screenshots, descriptions, review guidelines compliance check.', status: 'todo', priority: 'medium', assignee: MOCK_USERS[4], dueDate: '2024-05-01', createdAt: '2024-03-15T10:00:00Z', updatedAt: '2024-03-15T10:00:00Z', tags: ['release'] },
  { id: 't19', projectId: 'p2', title: 'Analytics integration', description: 'Integrate Mixpanel for user behavior tracking and funnel analysis.', status: 'todo', priority: 'low', assignee: MOCK_USERS[4], dueDate: '2024-04-30', createdAt: '2024-03-20T10:00:00Z', updatedAt: '2024-03-20T10:00:00Z', tags: ['analytics'] },
  { id: 't20', projectId: 'p2', title: 'Dark mode support', description: 'Full dark mode for all screens respecting system preference.', status: 'in-progress', priority: 'medium', assignee: MOCK_USERS[0], dueDate: '2024-04-22', createdAt: '2024-03-25T10:00:00Z', updatedAt: '2024-04-06T13:00:00Z', tags: ['design', 'accessibility'] },
  { id: 't21', projectId: 'p2', title: 'Beta testing program setup', description: 'Configure TestFlight and Google Play internal testing tracks. Recruit 50 beta users.', status: 'todo', priority: 'high', assignee: MOCK_USERS[4], dueDate: '2024-04-28', createdAt: '2024-04-01T10:00:00Z', updatedAt: '2024-04-01T10:00:00Z', tags: ['testing', 'release'] },

  // Marketing Website
  { id: 't22', projectId: 'p3', title: 'Landing page hero section', description: 'Animated hero with value proposition, CTA, and social proof elements.', status: 'done', priority: 'high', assignee: MOCK_USERS[2], dueDate: '2024-03-20', createdAt: '2024-03-15T10:00:00Z', updatedAt: '2024-03-19T16:00:00Z', tags: ['design', 'frontend'] },
  { id: 't23', projectId: 'p3', title: 'Blog CMS setup', description: 'Configure headless CMS with editorial workflow and publishing pipeline.', status: 'done', priority: 'medium', assignee: MOCK_USERS[4], dueDate: '2024-03-22', createdAt: '2024-03-15T10:00:00Z', updatedAt: '2024-03-21T14:00:00Z', tags: ['cms', 'content'] },
  { id: 't24', projectId: 'p3', title: 'Case study template pages', description: 'Design and build reusable case study template with metrics, quotes, and media.', status: 'done', priority: 'medium', assignee: MOCK_USERS[2], dueDate: '2024-03-25', createdAt: '2024-03-16T10:00:00Z', updatedAt: '2024-03-24T11:00:00Z', tags: ['design', 'content'] },
  { id: 't25', projectId: 'p3', title: 'Contact and lead forms', description: 'Multi-step contact form with HubSpot CRM integration and Slack notifications.', status: 'done', priority: 'high', assignee: MOCK_USERS[4], dueDate: '2024-03-26', createdAt: '2024-03-16T10:00:00Z', updatedAt: '2024-03-25T15:00:00Z', tags: ['forms', 'crm'] },
  { id: 't26', projectId: 'p3', title: 'SEO and analytics setup', description: 'Google Analytics 4, Search Console, sitemap, and robots.txt configuration.', status: 'done', priority: 'high', assignee: MOCK_USERS[4], dueDate: '2024-03-27', createdAt: '2024-03-17T10:00:00Z', updatedAt: '2024-03-26T16:00:00Z', tags: ['seo', 'analytics'] },
  { id: 't27', projectId: 'p3', title: 'Cross-browser testing and QA', description: 'Test on Chrome, Firefox, Safari, Edge on desktop and mobile.', status: 'done', priority: 'medium', assignee: MOCK_USERS[2], dueDate: '2024-03-28', createdAt: '2024-03-18T10:00:00Z', updatedAt: '2024-03-27T14:00:00Z', tags: ['testing', 'qa'] },

  // API Integration Hub
  { id: 't28', projectId: 'p4', title: 'API gateway architecture design', description: 'Design the overall architecture for the integration hub including routing, auth, and rate limiting.', status: 'done', priority: 'critical', assignee: MOCK_USERS[1], dueDate: '2024-04-05', createdAt: '2024-04-01T10:00:00Z', updatedAt: '2024-04-04T16:00:00Z', tags: ['architecture', 'backend'] },
  { id: 't29', projectId: 'p4', title: 'Stripe payment webhook handler', description: 'Process payment.succeeded, payment.failed, and subscription events reliably.', status: 'in-progress', priority: 'critical', assignee: MOCK_USERS[1], dueDate: '2024-04-17', createdAt: '2024-04-02T10:00:00Z', updatedAt: '2024-04-08T14:00:00Z', tags: ['payments', 'webhooks'] },
  { id: 't30', projectId: 'p4', title: 'Shipping provider integrations', description: 'Integrate FedEx and UPS APIs for rate calculation and label generation.', status: 'todo', priority: 'high', assignee: MOCK_USERS[1], dueDate: '2024-04-22', createdAt: '2024-04-03T10:00:00Z', updatedAt: '2024-04-03T10:00:00Z', tags: ['shipping', 'backend'] },
  { id: 't31', projectId: 'p4', title: 'CRM sync service', description: 'Bidirectional sync between internal DB and Salesforce CRM.', status: 'todo', priority: 'high', assignee: MOCK_USERS[3], dueDate: '2024-04-25', createdAt: '2024-04-04T10:00:00Z', updatedAt: '2024-04-04T10:00:00Z', tags: ['crm', 'sync'] },
  { id: 't32', projectId: 'p4', title: 'Integration monitoring dashboard', description: 'Real-time dashboard showing integration health, error rates, and request volumes.', status: 'in-review', priority: 'medium', assignee: MOCK_USERS[4], dueDate: '2024-04-19', createdAt: '2024-04-05T10:00:00Z', updatedAt: '2024-04-09T10:00:00Z', tags: ['monitoring', 'dashboard'] },
  { id: 't33', projectId: 'p4', title: 'API documentation portal', description: 'Auto-generate OpenAPI docs and build a developer-facing documentation site.', status: 'todo', priority: 'medium', assignee: MOCK_USERS[4], dueDate: '2024-05-01', createdAt: '2024-04-06T10:00:00Z', updatedAt: '2024-04-06T10:00:00Z', tags: ['docs', 'developer'] },
  { id: 't34', projectId: 'p4', title: 'Rate limiting and quota management', description: 'Implement per-client rate limits with configurable quotas and circuit breakers.', status: 'todo', priority: 'high', assignee: MOCK_USERS[1], dueDate: '2024-04-28', createdAt: '2024-04-07T10:00:00Z', updatedAt: '2024-04-07T10:00:00Z', tags: ['security', 'backend'] },
  { id: 't35', projectId: 'p4', title: 'Integration test suite', description: 'Automated tests for all integration endpoints with mock external services.', status: 'todo', priority: 'medium', assignee: MOCK_USERS[3], dueDate: '2024-05-05', createdAt: '2024-04-08T10:00:00Z', updatedAt: '2024-04-08T10:00:00Z', tags: ['testing', 'backend'] },
];

export const delay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

export const mockApi = {
  login: async (email: string, password: string) => {
    await delay(800);
    const user = MOCK_USERS.find(u => u.email === email);
    if (user && password.length >= 6) {
      return {
        id: user.id,
        name: user.name,
        email: user.email,
        initials: user.initials,
        color: user.color,
        token: `mock-jwt-token-${user.id}-${Date.now()}`,
      };
    }
    throw new Error('Invalid email or password');
  },

  register: async (name: string, email: string, _password: string) => {
    await delay(900);
    const exists = MOCK_USERS.some(u => u.email === email);
    if (exists) throw new Error('An account with this email already exists');
    const initials = name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
    return {
      id: `u-${Date.now()}`,
      name,
      email,
      initials,
      color: '#3B82F6',
      token: `mock-jwt-token-new-${Date.now()}`,
    };
  },

  getProjects: async () => {
    await delay(500);
    return [...MOCK_PROJECTS];
  },

  getProject: async (id: string) => {
    await delay(300);
    const project = MOCK_PROJECTS.find(p => p.id === id);
    if (!project) throw new Error('Project not found');
    return { ...project };
  },

  getTasks: async (projectId: string) => {
    await delay(400);
    return MOCK_TASKS.filter(t => t.projectId === projectId).map(t => ({ ...t }));
  },
};
