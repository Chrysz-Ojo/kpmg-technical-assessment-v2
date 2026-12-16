-- Senior-track schema (extends the Junior baseline in 00_seed.sql with
-- Users, a fuller Tasks table, and TaskAudit — see README "Database").
--
-- Run with:
--   psql "$DATABASE_URL" -f sql/01_schema.sql
-- or: npm --prefix backend run db:migrate

DROP TABLE IF EXISTS TaskAudit;
DROP TABLE IF EXISTS Tasks;
DROP TABLE IF EXISTS Users;

CREATE TABLE Users (
    UserID        SERIAL PRIMARY KEY,
    FullName      VARCHAR(150)  NOT NULL,
    Email         VARCHAR(255)  NOT NULL,
    PasswordHash  VARCHAR(255)  NOT NULL,
    CreatedAt     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_users_email UNIQUE (Email)
);

CREATE TABLE Tasks (
    TaskID        SERIAL PRIMARY KEY,
    Title         VARCHAR(200)  NOT NULL,
    Description   VARCHAR(500),
    Status        VARCHAR(20)   NOT NULL DEFAULT 'pending'
                  CHECK (Status IN ('pending', 'in_progress', 'completed')),
    Priority      VARCHAR(20)   NOT NULL DEFAULT 'medium'
                  CHECK (Priority IN ('low', 'medium', 'high')),
    AssignedTo    INTEGER REFERENCES Users(UserID) ON DELETE SET NULL,
    CreatedBy     INTEGER NOT NULL REFERENCES Users(UserID) ON DELETE RESTRICT,
    CreatedAt     TIMESTAMPTZ   NOT NULL DEFAULT NOW(),
    UpdatedAt     TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);

-- Composite index to support the common "tasks assigned to a user, filtered
-- by status" access pattern used by GET /api/tasks and GET /api/users/:id/tasks.
CREATE INDEX idx_tasks_assignedto_status ON Tasks (AssignedTo, Status);

CREATE TABLE TaskAudit (
    AuditID    SERIAL PRIMARY KEY,
    TaskID     INTEGER NOT NULL REFERENCES Tasks(TaskID) ON DELETE CASCADE,
    ChangedBy  INTEGER NOT NULL REFERENCES Users(UserID) ON DELETE RESTRICT,
    OldStatus  VARCHAR(20),
    NewStatus  VARCHAR(20) NOT NULL,
    ChangedAt  TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_taskaudit_taskid ON TaskAudit (TaskID);
