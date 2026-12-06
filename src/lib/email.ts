// Email-only contact journeys (requirements Section 9.2).
// The template text is fixed by the requirements and deliberately not editable in
// the CMS: acceptance testing (Section 15) checks that the body arrives intact.

export interface Journey {
  id: 'existing' | 'new';
  heading: string;
  text: string;
  button: string;
  subject: string;
  body: string;
}

const EXISTING_BODY = `Hello,

I would like to request an appointment.

Name:
Preferred date:
Preferred time:
Time zone:

Please let me know your availability and confirm the next steps.

Thank you.`;

const NEW_BODY = `Hello,

I am reaching out to enquire about counselling sessions with Kohum.

Name:

A little about me and what brings me here:
[Delete this line and write a few sentences about what you are experiencing, what you would like support with or what you hope to explore. Share only what you feel comfortable sending by email.]

Preferred days or times:
Time zone:
Country:

I look forward to hearing from you.

Thank you.`;

export const journeys: Journey[] = [
  {
    id: 'new',
    heading: 'Taking the first step?',
    text: 'If you are reaching out to Kohum for the first time, you are invited to send a short email introducing yourself and sharing what has brought you here. You do not need to explain everything. A few sentences about what you are experiencing, what you would like support with or what you hope to explore are enough. You will hear back with information about the next steps.',
    button: 'Email Your First Enquiry',
    subject: 'New Client Enquiry',
    body: NEW_BODY,
  },
  {
    id: 'existing',
    heading: 'Already working with Kohum?',
    text: 'To request your next session, send an email with your preferred date, time and time zone. You will receive a reply confirming availability and session details.',
    button: 'Email to Request an Appointment',
    subject: 'Appointment Request',
    body: EXISTING_BODY,
  },
];

/** RFC 6068 mailto: link. Line breaks are sent as CRLF and everything is
 *  percent-encoded so punctuation and brackets survive every mail app. */
export function mailto(address: string, subject: string, body: string): string {
  const enc = (s: string) => encodeURIComponent(s).replace(/'/g, '%27');
  return `mailto:${address}?subject=${enc(subject)}&body=${enc(body.replace(/\r?\n/g, '\r\n'))}`;
}

/** Plain-text version for the "Copy message text" button. */
export function plainMessage(address: string, subject: string, body: string): string {
  return `To: ${address}\nSubject: ${subject}\n\n${body}`;
}
