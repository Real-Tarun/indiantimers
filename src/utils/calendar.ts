import type { ExamRecord } from '../types/exam';

/**
 * Formats date as YYYYMMDDTHHmmssZ for ICS
 */
function toICSDateTime(dateStr: string, timeStr?: string): string {
  const instant = new Date(`${dateStr}T${timeStr || '09:00'}:00+05:30`);
  return instant.toISOString().slice(0, 19).replace(/[-:]/g, '') + 'Z';
}

// Save a reminder for the first sitting, never a continuous multi-day booking.
function calendarEntry(exam: ExamRecord) {
  const confirmed = exam.dateStatus === 'official';
  const title = `${exam.shortName} Examination${confirmed ? '' : ' (tentative)'}`;
  if (!exam.dates.examDate) throw new Error('Date pending');
  if (!exam.startTime) {
    const start = exam.dates.examDate.replace(/-/g, '');
    const tomorrow = new Date(Date.parse(exam.dates.examDate) + 86400000);
    const end = tomorrow.toISOString().slice(0, 10).replace(/-/g, '');
    return { title, start, end, confirmed };
  }
  const start = toICSDateTime(exam.dates.examDate, exam.startTime);
  const end = toICSDateTime(exam.dates.examDate, exam.endTime || '17:00');
  return { title, start, end: end > start ? end : undefined, confirmed };
}

/**
 * Generates an RFC 5545 compliant .ics file content
 */
export function generateICS(exam: ExamRecord, siteUrl: string): string {
  const entry = calendarEntry(exam);
  const dtStamp = new Date().toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
  const url = `${siteUrl}/exams/${exam.slug}/`;

  const description = [
    `Examination: ${exam.name}`,
    `Conducting Body: ${exam.conductingAuthority}`,
    `Date Status: ${exam.dateStatus.toUpperCase()}`,
    `Authority link: ${exam.officialSourceUrl}`,
    `Countdown: ${url}`,
  ].join('\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//IndianTimers//Indian Examination Schedules//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:indiantimers-${exam.id}@indiantimers.com`,
    `DTSTAMP:${dtStamp}`,
    `DTSTART${exam.startTime ? '' : ';VALUE=DATE'}:${entry.start}`,
    ...(entry.end ? [`DTEND${exam.startTime ? '' : ';VALUE=DATE'}:${entry.end}`] : []),
    `SUMMARY:${entry.title}`,
    `DESCRIPTION:${description}`,
    `URL:${url}`,
    entry.confirmed ? 'STATUS:CONFIRMED' : 'STATUS:TENTATIVE',
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}

/**
 * Triggers browser download of .ics file
 */
export function downloadICS(exam: ExamRecord, siteUrl: string) {
  if (typeof window === 'undefined') return;
  const icsContent = generateICS(exam, siteUrl);
  const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
  const link = document.createElement('a');
  link.href = window.URL.createObjectURL(blob);
  link.setAttribute('download', `${exam.slug}-indiantimers.ics`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

/**
 * Builds Google Calendar web intent URL
 */
export function getGoogleCalendarUrl(exam: ExamRecord, siteUrl: string): string {
  const entry = calendarEntry(exam);
  const title = encodeURIComponent(entry.title);
  const details = encodeURIComponent(
    `Examination: ${exam.name}\nStatus: ${exam.dateStatus}\nOfficial Portal: ${exam.officialWebsite}\nIndianTimers: ${siteUrl}/exams/${exam.slug}/`
  );
  const datesParam = `${entry.start}/${entry.end ?? entry.start}`;

  return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${datesParam}&details=${details}&location=India`;
}
