SELECT
    u.UserID,
    u.FullName,
    u.Email,
    COUNT(t.TaskID) AS AssignedTaskCount
FROM Users u
LEFT JOIN Tasks t ON t.AssignedTo = u.UserID
GROUP BY u.UserID, u.FullName, u.Email
ORDER BY u.UserID;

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

SELECT TaskID, Title, Status, Priority, AssignedTo, CreatedAt
FROM Tasks
WHERE Status = 'pending'
ORDER BY CreatedAt DESC, TaskID DESC;

SELECT Status, COUNT(*) AS TaskCount
FROM Tasks
GROUP BY Status
ORDER BY Status;

SELECT a.AuditID, a.TaskID, u.FullName AS ChangedBy, a.OldStatus, a.NewStatus, a.ChangedAt
FROM TaskAudit a
JOIN Users u ON u.UserID = a.ChangedBy
WHERE a.TaskID = 2
ORDER BY a.ChangedAt ASC, a.AuditID ASC;
