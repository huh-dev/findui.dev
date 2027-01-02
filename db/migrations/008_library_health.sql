-- What the weekly check found. Apart from the libraries table, so sending db/catalog.json never changes it, and the ones in lib/libraries.ts have it too.
CREATE TABLE library_health (
  library_id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  -- As owner/name on GitHub.
  repo VARCHAR(140) NULL,
  version VARCHAR(80) NULL,
  last_release DATE NULL,
  -- How many releases each month had, such as {"2026-11": 4}. NULL when that is not known.
  months JSON NULL,
  -- old-repo: the package points at an archived repo, and the library may have moved.
  problem ENUM('gone', 'deprecated', 'archived', 'old-repo') NULL,
  -- The first check that found this problem.
  problem_since DATE NULL,
  checked_on DATE NOT NULL
);
