import type { ExamRecord } from '../types/exam';

// An exam countdown is an information page. The registry has no ticket prices,
// booked venues or per-candidate shifts to support an Event or Offer.
export function getExamJsonLd(exam: ExamRecord, siteUrl: string) {
  const status = exam.dateStatus === 'official' ? 'Published date' : 'Unconfirmed planning estimate';
  return {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: exam.name,
    description: `${exam.shortName} — ${status} for ${exam.dates.examDate}. ${exam.shortDescription ?? ''}`.trim(),
    url: `${siteUrl}/exams/${exam.slug}/`,
    about: { '@type': 'Thing', name: exam.name },
    relatedLink: exam.officialSourceUrl,
    publisher: { '@type': 'Organization', name: 'IndianTimers', url: siteUrl },
  };
}
