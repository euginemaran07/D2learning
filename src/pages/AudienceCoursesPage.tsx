import React from 'react';
import { CoursesPage } from './CoursesPage';
import { TeacherTrainingPage } from './TeacherTrainingPage';

interface AudienceCoursesPageProps {
  audience: 'students' | 'professionals';
}

export const AudienceCoursesPage: React.FC<AudienceCoursesPageProps> = ({ audience }) => {
  if (audience === 'professionals') {
    return <TeacherTrainingPage canonicalPath="/courses/professionals" />;
  }
  return <CoursesPage canonicalPath="/courses/students" />;
};
