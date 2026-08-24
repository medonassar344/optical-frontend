// src/utils/eventBus.js
// Simple pub/sub utility for cross‑component events within the frontend.
// Usage: import { on, off, emit } from '../utils/eventBus';
const listeners = {};

export const on = (event, callback) => {
  if (!listeners[event]) listeners[event] = [];
  listeners[event].push(callback);
};

export const off = (event, callback) => {
  if (!listeners[event]) return;
  listeners[event] = listeners[event].filter(fn => fn !== callback);
};

export const emit = (event, data) => {
  if (!listeners[event]) return;
  listeners[event].forEach(fn => fn(data));
};
