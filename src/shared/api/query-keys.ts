export const queryKeys = {
  auth: {
    me: ["auth", "me"] as const,
  },

  dashboard: {
    all: ["dashboard"] as const,
  },

  tasks: {
    all: ["tasks"] as const,

    list: (filters: object = {}) =>
      ["tasks", "list", filters] as const,

    detail: (id: string) =>
      ["tasks", "detail", id] as const,

    comments: (id: string) =>
      ["tasks", "comments", id] as const,

    documents: (id: string) =>
      ["tasks", "documents", id] as const,
  },

  users: {
    all: ["users"] as const,

    list: (filters: object = {}) =>
      ["users", "list", filters] as const,

    detail: (id: string) =>
      ["users", "detail", id] as const,
  },

  directions: {
    all: ["directions"] as const,

    list: (filters: object = {}) =>
      ["directions", filters] as const,
  },

  mahallas: {
    all: ["mahallas"] as const,

    list: (filters: object = {}) =>
      ["mahallas", filters] as const,
  },

  groups: {
    all: ["groups"] as const,

    list: (filters: object = {}) =>
      ["groups", filters] as const,
  },

  delegations: {
    all: ["delegations"] as const,
  },

  registration: {
    all: ["registration"] as const,
  },

  extensions: {
    all: ["extensions"] as const,
  },

  inbox: {
    all: ["inbox"] as const,
  },

  audit: {
    all: ["audit"] as const,
  },

  settings: {
    all: ["settings"] as const,
    roles: ["settings", "roles"] as const,
  },

  system: {
    health: ["system", "health"] as const,
  },
};
