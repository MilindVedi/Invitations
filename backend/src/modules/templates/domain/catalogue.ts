import type { Occasion } from '@prisma/client';
import type { InvitationContent, SectionKey } from '../../sites/domain/content';

/**
 * The template catalogue, as seed data. `npm run db:seed` upserts these by
 * `key`, so editing an entry here and re-seeding updates the row in place.
 *
 * Each `key` must have a matching design in web/src/templates/. Until the real
 * designs arrive, the web app renders every key with one placeholder layout.
 *
 * Launch scope (per the product brief): engagement, wedding, birthday. The
 * other occasions exist in the enum and get templates as designs are made.
 */
export interface TemplateSeed {
  key: string;
  occasion: Occasion;
  name: string;
  description: string;
  sections: SectionKey[];
  defaultContent: InvitationContent;
  sortOrder: number;
}

/** A date about two months out, so a fresh draft never shows an event in the past. */
function sampleDate(daysAhead: number, time: string): string {
  const day = new Date(Date.now() + daysAhead * 86_400_000).toISOString().slice(0, 10);
  return `${day}T${time}:00+05:30`;
}

const ALL_SECTIONS: SectionKey[] = ['hero', 'hosts', 'message', 'countdown', 'events', 'story', 'gallery', 'rsvp', 'contacts'];

export function templateCatalogue(): TemplateSeed[] {
  return [
    {
      key: 'engagement-classic',
      occasion: 'ENGAGEMENT',
      name: 'Classic Engagement',
      description: 'An elegant single-page invitation with your story, event details and RSVP.',
      sections: ALL_SECTIONS,
      sortOrder: 10,
      defaultContent: {
        schemaVersion: 1,
        hero: { title: 'Rahul & Priya', subtitle: 'are getting engaged', coverMediaId: null },
        hosts: [
          { name: 'Rahul', role: 'Groom-to-be', photoMediaId: null },
          { name: 'Priya', role: 'Bride-to-be', photoMediaId: null },
        ],
        message:
          'With the blessings of our families, we invite you to celebrate the beginning of our forever.',
        events: [
          {
            id: 'ring-ceremony',
            name: 'Ring Ceremony',
            startsAt: sampleDate(60, '18:30'),
            venueName: 'The Grand Hall',
            address: 'Your venue address',
          },
        ],
        story: [],
        gallery: [],
        rsvp: { enabled: true },
        contacts: [],
        theme: { palette: 'rose' },
        hiddenSections: ['story'],
      },
    },
    {
      key: 'engagement-royal',
      occasion: 'ENGAGEMENT',
      name: 'Jharokha',
      description:
        'A royal invitation that arrives sealed in a velvet envelope — palace-window frames, inlaid florals and a shower of petals when it opens.',
      sections: ALL_SECTIONS,
      sortOrder: 5,
      defaultContent: {
        schemaVersion: 1,
        hero: {
          title: 'Aditya & Meera',
          subtitle: 'are getting engaged',
          invocation: '॥ श्री गणेशाय नमः ॥',
          coverMediaId: null,
        },
        hosts: [
          { name: 'Aditya', role: 'Groom-to-be', photoMediaId: null },
          { name: 'Meera', role: 'Bride-to-be', photoMediaId: null },
          { name: 'Mr Rajesh & Mrs Sunita Malhotra', role: 'Parents of the groom', photoMediaId: null },
          { name: 'Mr Vikram & Mrs Anjali Rathore', role: 'Parents of the bride', photoMediaId: null },
        ],
        message:
          'With the blessings of our elders, our families invite you to the engagement of their children. The day would not be complete without you.',
        events: [
          {
            id: 'ring-ceremony',
            name: 'Ring Ceremony',
            startsAt: sampleDate(60, '17:00'),
            endsAt: sampleDate(60, '19:30'),
            venueName: 'Sheesh Mahal Lawns',
            address: 'Amer Road, Jaipur, Rajasthan',
            dressCode: 'Traditional — jewel tones',
          },
          {
            id: 'dinner',
            name: 'Dinner & Sangeet',
            startsAt: sampleDate(60, '20:00'),
            venueName: 'The Durbar Hall',
            address: 'Amer Road, Jaipur, Rajasthan',
            notes: 'Bring your dancing shoes.',
          },
        ],
        story: [
          { title: 'The first hello', date: 'Diwali, 2019', text: 'A friend’s rooftop party, a plate of kaju katli, and a conversation that did not end.' },
          { title: 'The long way home', date: 'Winter, 2022', text: 'A road trip to Jaisalmer that was meant to take two days. It took five.' },
          { title: 'The question', date: 'Spring, 2026', text: 'At sunset on Lake Pichola, with both families hiding behind a pillar.' },
        ],
        gallery: [],
        rsvp: { enabled: true, note: 'It helps us save a place for everyone.' },
        contacts: [],
        theme: { palette: 'burgundy' },
        hiddenSections: [],
      },
    },
    {
      key: 'wedding-classic',
      occasion: 'WEDDING',
      name: 'Classic Wedding',
      description: 'Every ceremony on one page — haldi to reception — with maps and RSVP.',
      sections: ALL_SECTIONS,
      sortOrder: 20,
      defaultContent: {
        schemaVersion: 1,
        hero: { title: 'Rahul & Priya', subtitle: 'are getting married', coverMediaId: null },
        hosts: [
          { name: 'Rahul', role: 'Groom', photoMediaId: null },
          { name: 'Priya', role: 'Bride', photoMediaId: null },
        ],
        message: 'Together with our families, we request the pleasure of your company at our wedding.',
        events: [
          { id: 'haldi', name: 'Haldi', startsAt: sampleDate(59, '10:00'), venueName: 'Family home' },
          { id: 'sangeet', name: 'Sangeet', startsAt: sampleDate(59, '19:00'), venueName: 'The Grand Hall' },
          { id: 'wedding', name: 'Wedding Ceremony', startsAt: sampleDate(60, '19:30'), venueName: 'The Grand Hall' },
        ],
        story: [],
        gallery: [],
        rsvp: { enabled: true },
        contacts: [],
        theme: { palette: 'maroon' },
        hiddenSections: ['story'],
      },
    },
    {
      key: 'birthday-classic',
      occasion: 'BIRTHDAY',
      name: 'Classic Birthday',
      description: 'A bright, fun party invitation with a countdown and RSVP.',
      sections: ['hero', 'message', 'countdown', 'events', 'gallery', 'rsvp', 'contacts'],
      sortOrder: 30,
      defaultContent: {
        schemaVersion: 1,
        hero: { title: 'Aarav turns 5!', subtitle: 'Join us for a birthday bash', coverMediaId: null },
        hosts: [],
        message: 'Games, cake and lots of fun — we would love for you to be there!',
        events: [
          {
            id: 'party',
            name: 'Birthday Party',
            startsAt: sampleDate(30, '17:00'),
            venueName: 'Party venue',
            address: 'Your venue address',
          },
        ],
        story: [],
        gallery: [],
        rsvp: { enabled: true },
        contacts: [],
        theme: { palette: 'sunshine' },
        hiddenSections: [],
      },
    },
  ];
}
