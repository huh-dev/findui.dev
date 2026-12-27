-- Only the widely used frameworks stay. What is left out is in db/catalog-parked.json.
-- Blade and Livewire libraries go under one framework, laravel, which db/catalog.json brings.
CREATE TEMPORARY TABLE kept (id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY);
INSERT INTO kept VALUES
  ('html'), ('react'), ('nextjs'), ('react-router'), ('tanstack-start'), ('vue'), ('nuxt'), ('angular'), ('svelte'), ('sveltekit'), ('astro'),
  ('blazor'), ('laravel'), ('django'), ('rails-hotwire'), ('react-native'), ('expo'), ('flutter'), ('swiftui'), ('jetpack-compose');
DELETE FROM library_frameworks WHERE framework_id NOT IN (SELECT id FROM kept);
DELETE FROM libraries WHERE id NOT IN (SELECT library_id FROM library_frameworks);
UPDATE frameworks SET based_on = NULL WHERE id NOT IN (SELECT id FROM kept);
DELETE FROM frameworks WHERE id NOT IN (SELECT id FROM kept);
DROP TEMPORARY TABLE kept;
UPDATE frameworks SET name = 'Ruby on Rails', site = 'rubyonrails.org' WHERE id = 'rails-hotwire';
