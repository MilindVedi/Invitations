import type { Occasion } from '@prisma/client';
import type { InvitationContent, SectionKey } from '../../sites/domain/content';

/**
 * The template catalogue, as seed data. `npm run db:seed` upserts these by
 * `key` (and switches off any key no longer listed), so editing an entry here
 * and re-seeding updates the row in place.
 *
 * Each `key` must match a design in web/src/templates/ — its meta.ts carries the
 * same key, occasion, name, description, sections and sortOrder (the template
 * picker reads those from the web side; keep the two in step).
 *
 * defaultContent is only a starting point for a site created through the API
 * without content: the studio (/create) writes the owner's own content as soon
 * as the site exists. So new templates use a simple per-occasion starter; the
 * rich sample each design shows lives in its demo.ts.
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

const ALL_SECTIONS: SectionKey[] = ['hero', 'hosts', 'message', 'countdown', 'events', 'story', 'gallery', 'rsvp', 'contacts', 'compliments'];

/** Starting content for an occasion: a headline, one event and the template's first palette. */
function starter(input: { title: string; subtitle: string; message: string; event: string; time: string; palette: string; days?: number }): InvitationContent {
  return {
    schemaVersion: 1,
    hero: { title: input.title, subtitle: input.subtitle, coverMediaId: null },
    hosts: [],
    message: input.message,
    events: [{ id: 'main', name: input.event, startsAt: sampleDate(input.days ?? 60, input.time), venueName: 'Your venue' }],
    story: [],
    gallery: [],
    rsvp: { enabled: false },
    contacts: [],
    compliments: { names: [] },
    theme: { palette: input.palette },
    hiddenSections: [],
  };
}

const ENGAGEMENT = {
  title: 'Aditya & Meera',
  subtitle: 'are getting engaged',
  message: 'With the blessings of our families, we would love for you to be there as we exchange rings and begin our forever.',
  event: 'Ring Ceremony',
  time: '18:30',
};
const WEDDING = {
  title: 'Karthik & Ananya',
  subtitle: 'are getting married',
  message: 'Together with our families, we request the pleasure of your company as we begin our life together.',
  event: 'Wedding',
  time: '19:00',
};
const BIRTHDAY = {
  title: 'Kiaan turns 5!',
  subtitle: 'Join us to celebrate',
  message: 'Cake, games and plenty of laughter — the day would not be complete without you.',
  event: 'Birthday Party',
  time: '17:00',
  days: 30,
};

export function templateCatalogue(): TemplateSeed[] {
  return [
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
        rsvp: { enabled: false, note: 'It helps us save a place for everyone.' },
        contacts: [],
        compliments: { names: [] },
        theme: { palette: 'burgundy' },
        hiddenSections: [],
      },
    },
    {
      key: 'engagement-mehendi',
      occasion: 'ENGAGEMENT',
      name: 'Mehendi',
      description:
        'Henna linework on warm sandalwood: a palm mandala pipes itself from a henna cone, and guests tap it to find the couple’s initials hidden in the pattern.',
      sections: ALL_SECTIONS,
      sortOrder: 20,
      defaultContent: starter({ ...ENGAGEMENT, palette: 'henna' }),
    },
    {
      key: 'engagement-bandhani',
      occasion: 'ENGAGEMENT',
      name: 'Bandhani',
      description:
        'A Gujarati–Marwari engagement invitation on tie-dyed cloth: tap the knotted white chunri and dye floods out from the centre, leaving a bandhani pattern of tiny dots around the couple’s names.',
      sections: ALL_SECTIONS,
      sortOrder: 40,
      defaultContent: starter({ ...ENGAGEMENT, palette: 'laal-peela' }),
    },
    {
      key: 'engagement-anguthi',
      occasion: 'ENGAGEMENT',
      name: 'Anguthi',
      description:
        'A modern ring-ceremony invitation on calm champagne: two fine rings glide in and interlock, your names are engraved inside the bands and the date is stamped beneath like a hallmark.',
      sections: ALL_SECTIONS,
      sortOrder: 30,
      defaultContent: starter({ ...ENGAGEMENT, palette: 'champagne' }),
    },
    {
      key: 'engagement-instant',
      occasion: 'ENGAGEMENT',
      name: 'Instant',
      description:
        'A playful engagement scrapbook: an instant photo slides out of the camera and develops into the two of you, with your names handwritten in its border.',
      sections: ALL_SECTIONS,
      sortOrder: 50,
      defaultContent: starter({ ...ENGAGEMENT, palette: 'kraft' }),
    },
    {
      key: 'wedding-kolam',
      occasion: 'WEDDING',
      name: 'Kolam',
      description:
        'A South Indian wedding invitation in Kanjeevaram silk — a rice-flour kolam draws itself around your photograph in one continuous line, then jasmine strings and a silk border carry the day’s events.',
      sections: ALL_SECTIONS,
      sortOrder: 20,
      defaultContent: starter({ ...WEDDING, palette: 'kanjeevaram' }),
    },
    {
      key: 'wedding-phulkari',
      occasion: 'WEDDING',
      name: 'Phulkari',
      description:
        'A Punjabi wedding invitation on hand-spun khaddar: a phulkari bagh stitches itself row by row, then the couple’s names are embroidered in silk.',
      sections: ALL_SECTIONS,
      sortOrder: 30,
      defaultContent: starter({ ...WEDDING, palette: 'bagh' }),
    },
    {
      key: 'wedding-kasavu',
      occasion: 'WEDDING',
      name: 'Kasavu',
      description:
        'A quiet, modern wedding invitation on unbleached handloom ivory — a single gold zari border weaves in around your names, then threads down the page as guests scroll.',
      sections: ALL_SECTIONS,
      sortOrder: 60,
      defaultContent: starter({ ...WEDDING, palette: 'kasavu' }),
    },
    {
      key: 'wedding-banarasi',
      occasion: 'WEDDING',
      name: 'Banarasi',
      description:
        'A North Indian wedding invitation on Banarasi silk: gold zari threads weave the brocade, its butis and pallu border, then the couple’s names appear woven in gold.',
      sections: ALL_SECTIONS,
      sortOrder: 40,
      defaultContent: starter({ ...WEDDING, palette: 'lal' }),
    },
    {
      key: 'wedding-noor',
      occasion: 'WEDDING',
      name: 'Noor',
      description:
        'A nikah and walima invitation under a crescent moon: gold girih tilework assembles itself outward from a single star, and the couple’s names appear in the lamplight at its centre.',
      sections: ALL_SECTIONS,
      sortOrder: 50,
      defaultContent: starter({
        ...WEDDING,
        title: 'Ayesha & Zayan',
        subtitle: 'invite you to celebrate their nikah',
        event: 'Nikah',
        palette: 'zumurrud',
      }),
    },
    {
      key: 'birthday-neon',
      occasion: 'BIRTHDAY',
      name: 'Neon Night',
      description:
        'A custom neon sign of the name and the big number on a coloured brick wall that flickers on when the page opens, followed by flyer-style party details and a guest list to sign.',
      sections: ALL_SECTIONS,
      sortOrder: 10,
      defaultContent: starter({ ...BIRTHDAY, title: 'Rhea turns 30', palette: 'hot-pink' }),
    },
    {
      key: 'birthday-balloons',
      occasion: 'BIRTHDAY',
      name: 'Balloon Pop',
      description:
        'A paper-craft pop-up scene for a child’s party — guests pop a bunch of balloons to reveal the date, time and place, and the big one with the age opens the invitation.',
      sections: ALL_SECTIONS,
      sortOrder: 20,
      defaultContent: starter({ ...BIRTHDAY, palette: 'sunshine' }),
    },
    {
      key: 'anniversary-cinema',
      occasion: 'ANNIVERSARY',
      name: 'Silver Screen',
      description:
        'An old single-screen cinema at night: the marquee lights up, velvet curtains part on a vintage title card, and the couple’s years play as film clippings, show timings and a paper ticket to reply with.',
      sections: ALL_SECTIONS,
      sortOrder: 10,
      defaultContent: starter({
        title: 'Suresh & Lata',
        subtitle: 'celebrate 25 years together',
        message: 'Years of love, laughter and each other. Join us for an evening to celebrate the journey.',
        event: 'Anniversary Dinner',
        time: '19:30',
        palette: 'regal',
      }),
    },
    {
      key: 'housewarming-toran',
      occasion: 'HOUSEWARMING',
      name: 'Toran',
      description:
        'A carved front door hung with a marigold toran swings open in 3D, lamplight spills over the rangoli, and guests step inside a home of nameplate, wall calendar, dining table and photo wall.',
      sections: ALL_SECTIONS,
      sortOrder: 10,
      defaultContent: starter({
        title: 'The Sharma family',
        subtitle: 'invite you to our griha pravesh',
        message: 'We have found our new home, and it won’t feel complete until you have walked through its door.',
        event: 'Griha Pravesh Puja',
        time: '09:00',
        palette: 'teak',
      }),
    },
    {
      key: 'babyshower-lullaby',
      occasion: 'BABY_SHOWER',
      name: 'Lullaby',
      description:
        'A nursery at dusk: a hand-sewn felt mobile lowers on its threads, swings when guests flick it, and opens the invitation when they tap the moon.',
      sections: ALL_SECTIONS,
      sortOrder: 10,
      defaultContent: starter({
        title: 'Riya & Karan',
        subtitle: 'are expecting — come bless the little one',
        message: 'A little one is on the way! Join us for a godh bharai full of blessings, laughter and love.',
        event: 'Godh Bharai',
        time: '12:00',
        palette: 'dusk',
      }),
    },
    {
      key: 'other-diya',
      occasion: 'OTHER',
      name: 'Diya',
      description:
        'A dark courtyard with a rangoli and a ring of clay lamps — the guest lights the first diya and the flame passes round, bringing each line of the invitation into the light.',
      sections: ALL_SECTIONS,
      sortOrder: 10,
      defaultContent: starter({
        title: 'Diwali at the Kapoors’',
        subtitle: 'You are warmly invited',
        message: 'Join us for an evening of good food, warm company and celebration.',
        event: 'The Celebration',
        time: '19:00',
        palette: 'amavasya',
      }),
    },
  ];
}
