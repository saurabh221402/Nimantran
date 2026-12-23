CREATE TABLE cards (
  slug TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL,
  state TEXT NOT NULL,
  photos TEXT NOT NULL DEFAULT '[]',
  created INTEGER NOT NULL,
  updated INTEGER NOT NULL
);
CREATE TABLE photos (
  slug TEXT NOT NULL,
  id TEXT NOT NULL,
  body BLOB NOT NULL,
  PRIMARY KEY (slug, id)
);
CREATE TABLE guests (
  slug TEXT NOT NULL,
  code TEXT NOT NULL,
  name TEXT NOT NULL,
  seats INTEGER NOT NULL,
  created INTEGER NOT NULL,
  PRIMARY KEY (slug, code)
);
-- who is a guest's code, or a random key kept in the browser of someone using the general link
CREATE TABLE replies (
  slug TEXT NOT NULL,
  who TEXT NOT NULL,
  name TEXT NOT NULL,
  coming INTEGER NOT NULL,
  people INTEGER NOT NULL,
  note TEXT NOT NULL,
  at INTEGER NOT NULL,
  PRIMARY KEY (slug, who)
);
