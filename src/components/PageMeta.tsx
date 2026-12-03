import { useEffect } from 'react';

interface PageMetaProps {
  title: string;
  description: string;
  noIndex?: boolean;
}

export function PageMeta({ title, description, noIndex = false }: PageMetaProps) {
  useEffect(() => {
    const fullTitle = title.includes('D2 Learning')
      ? title
      : `${title} | D2 Learning Root Academy`;
    document.title = fullTitle;

    const descTag = document.querySelector('meta[name="description"]');
    if (descTag) descTag.setAttribute('content', description);

    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', fullTitle);

    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);
  }, [title, description]);

  useEffect(() => {
    if (!noIndex) return undefined;

    let robotsTag = document.querySelector<HTMLMetaElement>('meta[name="robots"]');
    let created = false;
    const prevContent = robotsTag?.getAttribute('content') ?? null;

    if (!robotsTag) {
      robotsTag = document.createElement('meta');
      robotsTag.setAttribute('name', 'robots');
      document.head.appendChild(robotsTag);
      created = true;
    }
    robotsTag.setAttribute('content', 'noindex');

    return () => {
      if (!robotsTag) return;
      if (created) {
        robotsTag.remove();
      } else if (prevContent !== null) {
        robotsTag.setAttribute('content', prevContent);
      } else {
        robotsTag.removeAttribute('content');
      }
    };
  }, [noIndex]);

  return null;
}
