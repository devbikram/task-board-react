export const en = {
  app: {
    skipToBoard: 'Skip to board',
    header: {
      title: 'Task Board',
      subtitle: 'Real-Time Collaborative Task Management',
      newTask: 'New Task',
    },
    darkMode: {
      switchToLight: 'Switch to light mode',
      switchToDark: 'Switch to dark mode',
    },
    loading: {
      ariaLabel: 'Loading tasks',
      srText: 'Loading tasks…',
    },
    nav: {
      taskFilters: 'Task filters',
    },
  },
  filters: {
    roleLabel: 'Filter tasks',
    search: {
      placeholder: 'Search title or description…',
      ariaLabel: 'Search tasks by title or description',
      clear: 'Clear search',
    },
    priority: {
      ariaLabel: 'Filter by priority',
      all: 'All Priorities',
      high: 'High',
      medium: 'Medium',
      low: 'Low',
    },
    assignee: {
      ariaLabel: 'Filter by assignee',
      all: 'All Assignees',
    },
    sort: {
      ariaLabel: 'Sort by',
      newestFirst: 'Newest First',
      priority: 'Priority',
      titleAZ: 'Title A–Z',
    },
    clearAll: {
      label: 'Clear',
      ariaLabel: 'Clear {count} active filter{suffix}',
    },
    summary: {
      tasks: '{count} tasks',
      breakdown: '({todo} todo · {active} active · {done} done)',
    },
  },
  taskForm: {
    labels: {
      title: 'Title',
      description: 'Description',
      status: 'Status',
      priority: 'Priority',
      assignee: 'Assignee',
      tags: 'Tags',
      requiredMark: '*',
    },
    placeholders: {
      title: 'Enter task title',
      description: 'Add a description…',
      assignee: 'Select assignee…',
    },
    actions: {
      delete: 'Delete',
      cancel: 'Cancel',
      saveChanges: 'Save Changes',
      createTask: 'Create Task',
    },
    aria: {
      selectTags: 'Select tags',
    },
    priority: {
      low: 'Low',
      medium: 'Medium',
      high: 'High',
    },
  },
  taskModal: {
    title: {
      edit: 'Edit Task',
      create: 'Create Task',
    },
    confirmDelete: 'Delete this task permanently?',
  },
  validation: {
    title: {
      required: 'Title is required',
      maxLength: 'Title must be {max} characters or fewer',
    },
    description: {
      required: 'Description is required',
      maxLength: 'Description must be {max} characters or fewer',
    },
    assignee: {
      required: 'Assignee is required',
    },
  },
  footer: {
    copyright: '© {year} Task Board. All rights reserved.',
    tagline: 'Real-Time Collaborative Task Management',
    version: 'v1.0.0',
  },
} as const;

export type TranslationDictionary = typeof en;
