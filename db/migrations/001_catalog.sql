CREATE TABLE frameworks (
  id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  platforms JSON NOT NULL,
  -- Libraries for this other framework also work here.
  based_on VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NULL,
  site VARCHAR(200) NOT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (based_on) REFERENCES frameworks (id)
);

CREATE TABLE libraries (
  id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin PRIMARY KEY,
  name VARCHAR(40) NOT NULL,
  fit VARCHAR(60) NOT NULL,
  needs JSON NOT NULL,
  price VARCHAR(60) NOT NULL,
  install VARCHAR(200) NOT NULL,
  skip_for VARCHAR(60) NOT NULL,
  works_when VARCHAR(80) NOT NULL,
  site VARCHAR(200) NOT NULL,
  package VARCHAR(120) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

CREATE TABLE library_frameworks (
  library_id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  framework_id VARCHAR(40) CHARACTER SET ascii COLLATE ascii_bin NOT NULL,
  PRIMARY KEY (library_id, framework_id),
  FOREIGN KEY (library_id) REFERENCES libraries (id) ON DELETE CASCADE,
  FOREIGN KEY (framework_id) REFERENCES frameworks (id)
);
