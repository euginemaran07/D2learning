export interface GalleryPosterItem {
  id: string;
  title: string;
  caption: string;
  tag: string;
  accentHex: string;
  visual: 'abacus' | 'finger-math' | 'rubiks' | 'phonics' | 'summer-camp' | 'teacher-training';
  instagramUrl: string;
}

/**
 * Curated poster showcase linked to @d2_learning_root_academy.
 * Note: No photos of identifiable children are included unless explicit parental consent is confirmed.
 * Owner can add curated poster image URLs in `imageUrl` when ready.
 */
export interface GalleryShowcaseEntry extends GalleryPosterItem {
  imageUrl?: string;
}

export const GALLERY_POSTERS: GalleryShowcaseEntry[] = [
  {
    id: 'poster-abacus',
    title: 'Abacus & Mental Arithmetic',
    caption: 'Learn the easy way. Fear no math. Ages 7–10 & 10–14 tracks.',
    tag: 'Math Mastery',
    accentHex: '#F8B91E',
    visual: 'abacus',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
  },
  {
    id: 'poster-finger-math',
    title: 'Finger Math Online Workshop',
    caption: 'Addition, subtraction, 2-digit numbers & tables · 2 classes/week · ₹500/month.',
    tag: 'Online Workshop',
    accentHex: '#3AA6F0',
    visual: 'finger-math',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
  },
  {
    id: 'poster-rubiks',
    title: "Rubik's Cube & Pyraminx",
    caption: 'Offline workshop · Two cubes provided · Ages 8–14 · 11:00 AM · Certificate.',
    tag: 'Brain Games',
    accentHex: '#6B33D6',
    visual: 'rubiks',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
  },
  {
    id: 'poster-summer-camp',
    title: 'Kids Summer Camp (Ages 6+–15)',
    caption: 'Abacus, Jolly Phonics, Jolly Grammar & Basic Hindi in one cheerful batch.',
    tag: 'Summer Camp',
    accentHex: '#5A9E3B',
    visual: 'summer-camp',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
  },
  {
    id: 'poster-phonics',
    title: 'Jolly Phonics, Tamil & Hindi',
    caption: 'English & Tamil instruction for joyful reading and confident spelling.',
    tag: 'Languages',
    accentHex: '#F26A21',
    visual: 'phonics',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
  },
  {
    id: 'poster-teacher-training',
    title: 'Teacher Training (Adults)',
    caption: 'Online & offline certification for teachers, tutors, parents & graduates.',
    tag: 'Educators',
    accentHex: '#172347',
    visual: 'teacher-training',
    instagramUrl: 'https://www.instagram.com/d2_learning_root_academy',
  },
];
