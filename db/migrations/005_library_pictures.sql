-- Not tied to the libraries table, because the ones in lib/libraries.ts have pictures too.
CREATE TABLE library_pictures (
  library_id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  -- 1 is the cover.
  part TINYINT UNSIGNED NOT NULL,
  theme ENUM('light', 'dark') NOT NULL,
  -- Where it is in the bucket, without the size and the ending. The name changes when the picture does.
  path VARCHAR(120) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (library_id, part, theme)
);
