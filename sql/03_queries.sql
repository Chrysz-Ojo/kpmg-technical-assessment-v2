-- Senior-track reference queries (S3). Run against the database created
-- from sql/01_schema.sql + sql/02_seed.sql.

-- ----------------------------------------------------------------------------
-- 1. Every user with their assigned-task count, including users with zero
--    assigned tasks (LEFT JOIN so unmatched users still appear with count 0).
-- ----------------------------------------------------------------------------
SELECT
    u.UserID,
    u.FullName,
    u.Email,
    COUNT(t.TaskID) AS AssignedTaskCount
FROM Users u
LEFT JOIN Tasks t ON t.AssignedTo = u.UserID
GROUP BY u.UserID, u.FullName, u.Email
ORDER BY u.UserID;

-- ----------------------------------------------------------------------------
-- 2. Users with more than five pending tasks assigned to them.
-- ----------------------------------------------------------------------------
SELECT
    u.UserID,
    u.FullName,
    u.Email,
    COUNT(t.TaskID) AS PendingTaskCount
FROM Users u
JOIN Tasks t ON t.AssignedTo = u.UserID
WHERE t.Status = 'pending'
GROUP BY u.UserID, u.FullName, u.Email
HAVING COUNT(t.TaskID) > 5
ORDER BY PendingTaskCount DESC, u.UserID;

-- ----------------------------------------------------------------------------
-- Supporting queries (useful for manual verification / demo, not required
-- by the S3 checklist but kept here for convenience).
-- ----------------------------------------------------------------------------

-- All pending tasks, newest first, with a deterministic tie-breaker on TaskID.
SELECT TaskID, Title, Status, Priority, AssignedTo, CreatedAt
FROM Tasks
WHERE Status = 'pending'
ORDER BY CreatedAt DESC, TaskID DESC;

-- Task counts grouped by status.
SELECT Status, COUNT(*) AS TaskCount
FROM Tasks
GROUP BY Status
ORDER BY Status;

-- Full audit trail for a single task (replace the literal with a real TaskID).
SELECT a.AuditID, a.TaskID, u.FullName AS ChangedBy, a.OldStatus, a.NewStatus, a.ChangedAt
FROM TaskAudit a
JOIN Users u ON u.UserID = a.ChangedBy
WHERE a.TaskID = 2
ORDER BY a.ChangedAt ASC, a.AuditID ASC;
