import React from 'react';
import { ACADEMY_CONFIG } from '../config/academy';

export const OrganizationSchema: React.FC = () => {
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'EducationalOrganization',
    name: ACADEMY_CONFIG.names.primary,
    alternateName: [ACADEMY_CONFIG.names.legacyPoster, ACADEMY_CONFIG.names.instagramDisplay],
    description:
      'Math-forward skill academy offering Abacus, Vedic Maths, Finger Math, Rubik’s Cube, US Curriculum Math, Jolly Phonics, Jolly Grammar, Tamil Phonics, Hindi Phonics, and Adult Teacher Training.',
    telephone: '+919486092626',
    sameAs: [ACADEMY_CONFIG.contact.instagramUrl].concat(
      ACADEMY_CONFIG.contact.facebookUrl ? [ACADEMY_CONFIG.contact.facebookUrl] : []
    ),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
};
