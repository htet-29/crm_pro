import { type RouteConfig, index, layout, route } from '@react-router/dev/routes';

export default [
  layout('./routes/layouts/home.tsx', [
    index('routes/home/index.tsx'),
    route('contacts', 'routes/contacts/index.tsx'),
    route('contacts/new', 'routes/contacts/new.tsx'),   // H-1: must be before :id
    route('contacts/:id', 'routes/contacts/detail.tsx'), // H-2
    route('tasks', 'routes/tasks/index.tsx'),
    route('reports', 'routes/reports/index.tsx'),
    route('settings', 'routes/settings/index.tsx'),
  ]),
] satisfies RouteConfig;
