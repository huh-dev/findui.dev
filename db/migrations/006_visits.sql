-- Only how many there were. Nothing about who.
CREATE TABLE visits (
  -- In UTC.
  day DATE PRIMARY KEY,
  total INT UNSIGNED NOT NULL
);
