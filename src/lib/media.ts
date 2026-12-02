export interface MediaVariant {
  src: string;
  srcSet: string;
  width: number;
  height: number;
}

const KNOWN_DIMS: Record<string, { w: number; h: number }> = {
  '/media/campus_mentorship_hub': { w: 1024, h: 765 },
  '/media/career_workshop_seminar': { w: 1024, h: 572 },
  '/media/course_embedded_iot': { w: 1024, h: 572 },
  '/media/course_fullstack_ai': { w: 1024, h: 572 },
  '/media/hero_academy_workspace': { w: 1024, h: 572 },
  '/media/resources_study_desk': { w: 1024, h: 572 },
};

export function resolveMediaVariant(imageUrl: string): MediaVariant {
  const base = imageUrl.replace(/-(640w|1024w)\.webp$/, '');
  const dims = KNOWN_DIMS[base];
  if (dims) {
    return {
      src: `${base}-1024w.webp`,
      srcSet: `${base}-640w.webp 640w, ${base}-1024w.webp 1024w`,
      width: dims.w,
      height: dims.h,
    };
  }
  return {
    src: imageUrl,
    srcSet: '',
    width: 1024,
    height: 576,
  };
}
