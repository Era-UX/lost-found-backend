CREATE TABLE categories (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE items (
  id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title VARCHAR(100) NOT NULL CHECK (TRIM(title) <> ''),
  found_at VARCHAR(100) NOT NULL CHECK (TRIM(found_at) <> ''),
  date_found DATE NOT NULL,
  claimed BOOLEAN NOT NULL DEFAULT FALSE,
  category_id INTEGER NOT NULL REFERENCES categories(id) ON DELETE RESTRICT,
  -- the same found item cannot be reported twice
  UNIQUE (title, found_at, date_found)
);
