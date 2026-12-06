BEGIN;

CREATE TABLE exhibits (
    id text PRIMARY KEY,
    name text NOT NULL,
    country text NOT NULL,
    year integer NOT NULL,
    description text NOT NULL,
    credits integer NOT NULL CHECK (credits > 0),
    artwork text NOT NULL,
    display_order integer NOT NULL UNIQUE
);

INSERT INTO exhibits (id, name, country, year, description, credits, artwork, display_order)
VALUES
    ('little-boy', 'Little Boy', 'United States', 1945,
     'The atomic bomb dropped on Hiroshima. Its devastating toll is commemorated in the city each August.',
     12, 'sun', 1),
    ('fat-man', 'Fat Man', 'United States', 1945,
     'The atomic bomb dropped on Nagasaki, three days after Hiroshima. The bombing caused widespread civilian suffering.',
     14, 'arches', 2),
    ('rds-1', 'RDS-1', 'Soviet Union', 1949,
     'The first Soviet nuclear test took place in what is now Kazakhstan, marking a turning point in the Cold War.',
     16, 'rays', 3),
    ('blue-danube', 'Blue Danube', 'United Kingdom', 1953,
     'Britain’s first operational nuclear weapon entered Royal Air Force service in 1953.',
     11, 'stripes', 4),
    ('gerboise-bleue', 'Gerboise Bleue', 'France', 1960,
     'France’s first nuclear test took place near Reggane in Algeria, then under French colonial rule.',
     13, 'dunes', 5),
    ('tsar-bomba', 'Tsar Bomba', 'Soviet Union', 1961,
     'The Soviet Union tested this weapon during the Cold War, amid international efforts to limit nuclear testing.',
     18, 'eclipse', 6);

COMMIT;
