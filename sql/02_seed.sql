-- Senior-track seed data. Run after 01_schema.sql.
--
-- Every seeded user shares the password:  Password123!
-- (bcrypt hash below was generated with bcryptjs, cost factor 10 — see
-- README "Seed accounts" for the full list of emails.)
--
-- Run with:
--   psql "$DATABASE_URL" -f sql/02_seed.sql
-- or: npm --prefix backend run db:seed

TRUNCATE TaskAudit, Tasks, Users RESTART IDENTITY CASCADE;

INSERT INTO Users (FullName, Email, PasswordHash) VALUES
    ('Alice Johnson', 'alice@kpmg-demo.com',  '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Bob Martinez',  'bob@kpmg-demo.com',    '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Carol Singh',   'carol@kpmg-demo.com',  '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('David Okafor',  'david@kpmg-demo.com',  '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Evelyn Zhao',   'evelyn@kpmg-demo.com', '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Frank Nwosu',   'frank@kpmg-demo.com',  '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Grace Kim',     'grace@kpmg-demo.com',  '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Henry Osei',    'henry@kpmg-demo.com',  '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Isla Thompson', 'isla@kpmg-demo.com',   '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC'),
    ('Jack Oliveira', 'jack@kpmg-demo.com',   '$2a$10$3XFJxzEB6wKbJxPvQEHkM.P1IiiuKBWe3KDwFVccCdp7urLrrbEVC');
-- UserIDs: 1=Alice, 2=Bob, 3=Carol, 4=David, 5=Evelyn, 6=Frank, 7=Grace,
--          8=Henry, 9=Isla, 10=Jack
-- Henry and Isla are deliberately left with zero assigned tasks below, to
-- demonstrate the LEFT JOIN "...including zero" case in sql/03_queries.sql.

INSERT INTO Tasks (Title, Description, Status, Priority, AssignedTo, CreatedBy) VALUES
    ('Set up CI pipeline',         'Add GitHub Actions for lint/test/build.',   'pending',     'high',   2, 1),
    ('Design task schema',         'Finalize Tasks/Users/TaskAudit DDL.',       'completed',   'high',   1, 1),
    ('Write onboarding docs',      'Doc for new engineers joining the team.',   'pending',     'low',    3, 1),
    ('Fix pagination bug',         'Off-by-one on the last page of results.',   'in_progress', 'medium', 2, 2),
    ('Audit login flow',           'Review JWT expiry and refresh handling.',   'completed',   'high',   4, 1),
    ('Refactor task service',      'Extract validation into a shared helper.',  'pending',     'medium', 1, 2),
    ('Add rate limiting',          'Protect /api/auth/login from brute force.', 'pending',     'high',   5, 1),
    ('Update dependency versions', 'Bump express, pg, jsonwebtoken.',           'completed',   'low',    3, 3),
    ('Investigate flaky test',     'tasks.test.js pagination test is flaky.',   'in_progress', 'medium', 4, 4),
    ('Prepare demo environment',   'Seed a staging DB for the client demo.',    'pending',     'medium', 2, 5),
    ('Triage support backlog',     'Weekly pass over open support tickets.',    'pending',     'medium', 2, 1),
    ('Review PR #42',              'Security review of the auth middleware.',  'pending',     'low',    2, 1),
    ('Write API docs',             'Document all /api/tasks endpoints.',        'pending',     'low',    2, 1),
    ('Plan Q1 roadmap',            'Draft roadmap for next quarter.',           'pending',     'medium', 2, 1),
    ('Localize UI strings',        'Externalize copy for i18n.',                'pending',     'medium', 6, 1),
    ('Set up error tracking',      'Wire up Sentry for the API.',               'pending',     'high',   6, 6),
    ('Write load tests',           'k6 script against /api/tasks.',             'in_progress', 'medium', 7, 1),
    ('Clean up unused endpoints',  'Remove dead routes found in the audit.',    'pending',     'low',    10, 1);
-- Bob (UserID 2) is intentionally assigned 6 pending tasks above, so
-- sql/03_queries.sql's "users with more than five pending tasks" query
-- returns a non-empty result out of the box.

-- A little audit history for the tasks that were already seeded as completed,
-- illustrating what PUT /api/tasks/:id writes when status changes.
INSERT INTO TaskAudit (TaskID, ChangedBy, OldStatus, NewStatus, ChangedAt) VALUES
    (2, 1, 'pending',     'in_progress', NOW() - INTERVAL '3 days'),
    (2, 1, 'in_progress', 'completed',   NOW() - INTERVAL '1 day'),
    (5, 4, 'pending',     'completed',   NOW() - INTERVAL '2 days'),
    (8, 3, 'pending',     'completed',   NOW() - INTERVAL '12 hours');
