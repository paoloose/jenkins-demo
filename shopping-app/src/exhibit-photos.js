const commons = 'https://commons.wikimedia.org/wiki/File:';
const licenses = {
  'CC BY-SA 2.0': 'https://creativecommons.org/licenses/by-sa/2.0/',
  'CC BY-SA 3.0': 'https://creativecommons.org/licenses/by-sa/3.0/',
  'CC BY 4.0': 'https://creativecommons.org/licenses/by/4.0/',
  'CC0 1.0': 'https://creativecommons.org/publicdomain/zero/1.0/',
};

export const exhibitPhotos = new Map([
  ['little-boy', {
    title: 'Little Boy',
    caption: 'Museum replica',
    alt: 'Little Boy replica at the National Museum of the United States Air Force',
    author: 'Roland Turner',
    file: "Replica_%27Little_Boy%27_atom_bomb,_National_Museum_of_the_US_Air_Force,_Dayton,_Ohio,_USA._(42977117850).jpg",
    license: 'CC BY-SA 2.0',
  }],
  ['fat-man', {
    title: 'Fat Man',
    caption: 'Museum replica',
    alt: 'Fat Man replica at the National Museum of the United States Air Force',
    author: 'Roland Turner',
    file: "Replica_%27Fat_Man%27_atom_bomb,_National_Museum_of_the_US_Air_Force,_Dayton,_Ohio,_USA._(43878272235).jpg",
    license: 'CC BY-SA 2.0',
  }],
  ['rds-1', {
    title: 'RDS-1',
    caption: 'Museum mock-up',
    alt: 'RDS-1 mock-up on display at the Polytechnical Museum',
    author: 'Vesailok',
    file: 'A-bomb_(RDS-1).jpg',
    license: 'CC0 1.0',
  }],
  ['blue-danube', {
    title: 'Blue Danube',
    caption: 'Replica display',
    alt: 'Blue Danube replica displayed outdoors',
    author: 'Wiltshireboy',
    file: 'Blue_danube_nuclear_weapons.jpg',
    license: 'CC0 1.0',
  }],
  ['gerboise-bleue', {
    title: 'Gerboise Bleue',
    caption: 'Near Reggane, 1990',
    alt: 'The Tanezrouft road near Reggane, Algeria, in 1990',
    author: 'Albert Backer',
    file: 'TanezrouftReggane1990.jpg',
    license: 'CC BY-SA 3.0',
  }],
  ['tsar-bomba', {
    title: 'Tsar Bomba',
    caption: 'Museum replica',
    alt: 'Tsar Bomba replica suspended in the Atom Pavilion',
    author: 'Maxim Mishin / mos.ru',
    file: 'Opening_of_Atom_Pavilion_on_VDNKh_28.jpg',
    license: 'CC BY 4.0',
  }],
]);

export function photoCredits(photo) {
  return { sourceUrl: commons + photo.file, licenseUrl: licenses[photo.license] };
}
