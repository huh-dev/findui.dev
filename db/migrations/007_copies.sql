-- Only how many there were. Nothing about who.
CREATE TABLE copies (
  -- In UTC.
  day DATE NOT NULL,
  -- One of COPIES in lib/skill.ts.
  what VARCHAR(16) NOT NULL,
  total INT UNSIGNED NOT NULL,
  PRIMARY KEY (day, what)
);
