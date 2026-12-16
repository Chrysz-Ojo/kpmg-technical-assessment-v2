import test from 'node:test';
import assert from 'node:assert/strict';
import { summarizeTasksByUser } from '../../src/utils/summarizeTasksByUser.js';

const sample = [
  { id: 1, assignedTo: 101, status: 'completed', estimatedHours: 5 },
  { id: 2, assignedTo: 101, status: 'pending', estimatedHours: 3 },
  { id: 3, assignedTo: 102, status: 'completed', estimatedHours: 8 },
  { id: 4, assignedTo: 101, status: 'completed', estimatedHours: 2 },
];

test('summarizeTasksByUser matches the spec example for both users', () => {
  const result = summarizeTasksByUser(sample);
  assert.deepEqual(result[101], { totalTasks: 3, completedTasks: 2, totalEstimatedHours: 10 });
  assert.deepEqual(result[102], { totalTasks: 1, completedTasks: 1, totalEstimatedHours: 8 });
});

test('summarizeTasksByUser returns an empty object for an empty list', () => {
  assert.deepEqual(summarizeTasksByUser([]), {});
});

test('summarizeTasksByUser treats missing or invalid estimatedHours as zero', () => {
  const tasks = [
    { id: 1, assignedTo: 201, status: 'pending' },
    { id: 2, assignedTo: 201, status: 'pending', estimatedHours: 'not-a-number' },
    { id: 3, assignedTo: 201, status: 'pending', estimatedHours: -4 },
    { id: 4, assignedTo: 201, status: 'completed', estimatedHours: 6 },
  ];

  assert.deepEqual(summarizeTasksByUser(tasks), {
    201: { totalTasks: 4, completedTasks: 1, totalEstimatedHours: 6 },
  });
});

test('summarizeTasksByUser skips tasks with no assignedTo', () => {
  const tasks = [
    { id: 1, assignedTo: null, status: 'pending', estimatedHours: 5 },
    { id: 2, status: 'pending', estimatedHours: 5 },
  ];

  assert.deepEqual(summarizeTasksByUser(tasks), {});
});

test('summarizeTasksByUser does not mutate the input array or its task objects', () => {
  const original = JSON.parse(JSON.stringify(sample));
  summarizeTasksByUser(sample);
  assert.deepEqual(sample, original);
});
