-- What an agent matches with the design people want. See lib/catalog/design.ts.
ALTER TABLE libraries
  ADD COLUMN role VARCHAR(20) NOT NULL,
  ADD COLUMN style VARCHAR(140) NOT NULL,
  ADD COLUMN looks JSON NOT NULL,
  ADD COLUMN finish VARCHAR(20) NOT NULL,
  ADD COLUMN restyle VARCHAR(20) NOT NULL,
  ADD COLUMN motion VARCHAR(20) NOT NULL,
  ADD COLUMN covers JSON NOT NULL;
