// Simple in-memory store for demo purposes (Level 1-2)
export const users = [];

export function addUser(user) {
  users.push(user);
  return user;
}

export function updateUser(id, updates) {
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return null;
  users[idx] = { ...users[idx], ...updates };
  return users[idx];
}

export function deleteUser(id) {
  const idx = users.findIndex((u) => u.id === id);
  if (idx === -1) return false;
  users.splice(idx, 1);
  return true;
}

export function getUser(id) {
  return users.find((u) => u.id === id) || null;
}
