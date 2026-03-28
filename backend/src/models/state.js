export const state = {
  servers: new Map(),
  detections: [],
  reports: [],
  actionsQueue: new Map(),
  bans: new Map(),
  staff: [
    {
      id: 1,
      username: 'admin',
      passwordHash: '$2a$10$S1EVSJ9KP79fQl8Jo8M5jO9vN0NfWDByv00nSV6yPabBLjkbw47Qi',
      level: 3,
      role: 'owner'
    }
  ]
};
