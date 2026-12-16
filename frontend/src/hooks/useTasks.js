import { useCallback, useEffect, useState } from 'react';
import { api } from '../api/client.js';

const DEFAULT_LIMIT = 5;

export function useTasks(token) {
  const [tasks, setTasks] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, limit: DEFAULT_LIMIT, total: 0 });
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchTasks = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await api.getTasks({ token, status: statusFilter || undefined, page, limit: DEFAULT_LIMIT });
      setTasks(result.data);
      setPagination(result.pagination);
    } catch (err) {
      setError(err.message);
    } finally {
      setIsLoading(false);
    }
  }, [token, statusFilter, page]);

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  const createTask = useCallback(
    async (input) => {
      await api.createTask(token, input);
      setPage(1);
      await fetchTasks();
    },
    [token, fetchTasks]
  );

  // Bonus: optimistic status update — the row updates immediately, and is
  // rolled back to its previous value if the API call fails.
  const updateStatus = useCallback(
    async (taskId, newStatus) => {
      const previous = tasks;
      setTasks((current) => current.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t)));
      setError(null);
      try {
        await api.updateTask(token, taskId, { status: newStatus });
      } catch (err) {
        setTasks(previous);
        setError(`Could not update status: ${err.message}`);
        throw err;
      }
    },
    [tasks, token]
  );

  const deleteTask = useCallback(
    async (taskId) => {
      await api.deleteTask(token, taskId);
      await fetchTasks();
    },
    [token, fetchTasks]
  );

  const totalPages = Math.max(1, Math.ceil(pagination.total / pagination.limit));

  return {
    tasks,
    pagination,
    totalPages,
    page,
    setPage,
    statusFilter,
    setStatusFilter: (next) => {
      setStatusFilter(next);
      setPage(1);
    },
    isLoading,
    error,
    createTask,
    updateStatus,
    deleteTask,
    refetch: fetchTasks,
  };
}
