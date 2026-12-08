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
      key: 'birthday-crayon',
      occasion: 'BIRTHDAY',
      name: 'Crayon',
      description:
        'A child’s birthday invitation in a school drawing book: lift the cover and a wax-crayon picture draws itself — the sun, the cake, the birthday child and their name in wobbly capitals.',
      sections: ALL_SECTIONS,
      sortOrder: 50,
      defaultContent: starter({ ...BIRTHDAY, palette: 'classic' }),
    },
    {
      key: 'birthday-milestone',
      occasion: 'BIRTHDAY',
      name: 'Milestone',
      description:
        'For a parent’s or grandparent’s big birthday: a brass year-counter rolls from the year they were born to this one, the age settles large above their name, and their life is told decade by decade.',
      sections: ALL_SECTIONS,
      sortOrder: 40,
      defaultContent: starter({
        title: 'Amma turns 60',
        subtitle: 'Please join us for a puja and lunch',
        message: 'With gratitude for sixty years of love, our family invites you to celebrate with us and bless the day.',
        event: 'Puja & Lunch',
        time: '11:00',
        palette: 'van',
      }),
    },
    {
      key: 'birthday-scratch',
      occasion: 'BIRTHDAY',
      name: 'Scratch Card',
      description:
        'A lucky scratch card for a grown-up birthday: guests scratch off the foil to win an evening with the birthday person, then read how to claim it in the small print.',
      sections: ALL_SECTIONS,
      sortOrder: 30,
      defaultContent: starter({ ...BIRTHDAY, title: 'Rhea turns 30', palette: 'pista' }),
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
      key: 'anniversary-gramophone',
      occasion: 'ANNIVERSARY',
      name: 'Gramophone',
      description:
        'Your song on an old Hindi film LP: the record slides out of its sleeve, the needle drops and the label with your names and years spins, then the page reads like the album — track list, liner notes and a request slip to reply with.',
      sections: ALL_SECTIONS,
      sortOrder: 20,
      defaultContent: starter({
        title: 'Alok & Nandini',
        subtitle: 'celebrate twenty-five years of their song',
        message: 'Twenty-five years of the same song and the same argument. Come and spend an evening with the people who sang along.',
        event: 'Anniversary Dinner',
        time: '19:30',
        palette: 'lal',
      }),
    },
    {
      key: 'anniversary-taare',
      occasion: 'ANNIVERSARY',
      name: 'Taare',
      description:
        'A printed star chart of the night sky over your city: lines join the stars into your two initials, the place and date are set like an atlas plate, and your years together wax like the moon.',
      sections: ALL_SECTIONS,
      sortOrder: 40,
      defaultContent: starter({
        title: 'Meher & Kabir',
        subtitle: 'five years under the same sky',
        message: 'Five years ago we said yes under this sky. Come and spend an evening under it with us.',
        event: 'Anniversary Dinner',
        time: '20:00',
        palette: 'midnight',
      }),
    },
    {
      key: 'anniversary-banyan',
      occasion: 'ANNIVERSARY',
      name: 'Banyan',
      description:
        'A marriage as a tree that grew: on the cut face of a trunk, one growth ring appears for every year around the couple’s carved initials, then the day unfolds in pressed leaves and hanging roots.',
      sections: ALL_SECTIONS,
      sortOrder: 30,
      defaultContent: starter({
        title: 'Prakash & Shobha',
        subtitle: 'celebrate 40 years of marriage',
        message: 'Forty years, and the tree is still growing. Come and spend an afternoon with us in its shade.',
        event: 'Anniversary Lunch',
        time: '12:30',
        palette: 'teak',
      }),
    },
    {
      key: 'anniversary-varmala',
      occasion: 'ANNIVERSARY',
      name: 'Varmala',
      description:
        'Renewing the vows for a silver or golden jubilee: two fresh flower garlands swing in from either side and settle around the couple’s names, with the children’s compliments, the day’s programme and photos from then and now.',
      sections: ALL_SECTIONS,
      sortOrder: 50,
      defaultContent: starter({
        title: 'Harshad & Kusum',
        subtitle: 'celebrate fifty years of marriage',
        message: 'Fifty years ago they exchanged garlands. This year they will do it again, and we would love you to be there to bless them.',
        event: 'Varmala & Dinner',
        time: '18:30',
        palette: 'suvarna',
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
      key: 'housewarming-chaabi',
      occasion: 'HOUSEWARMING',
      name: 'Chaabi',
      description:
        'The keys to the new home: a brass key slides into an old Indian padlock, turns with two firm clicks, the shackle springs open and the key-tag swings round to show your names.',
      sections: ALL_SECTIONS,
      sortOrder: 12,
      defaultContent: starter({
        title: 'Nandini & Arjun',
        subtitle: 'have the keys to their new home',
        message: 'The key is finally ours. Come and see the place, and help us make it a home.',
        event: 'Housewarming',
        time: '11:00',
        palette: 'peetal',
      }),
    },
    {
      key: 'housewarming-nameplate',
      occasion: 'HOUSEWARMING',
      name: 'Naam',
      description:
        'The nameplate on the new home’s gate pillar: a signwriter’s brush paints the house name letter by letter over its chalk guide, adds a kalash and the address, and the invitation reads on beneath.',
      sections: ALL_SECTIONS,
      sortOrder: 14,
      defaultContent: starter({
        title: 'Ananda Nilayam',
        subtitle: 'The Iyer family invites you to the griha pravesham of our new home',
        message: 'Our home has a name now, painted by hand on the gate. Come see it, eat with us, and bless it before we move in.',
        event: 'Griha Pravesham',
        time: '07:00',
        palette: 'neela',
      }),
    },
    {
      key: 'housewarming-ubaal',
      occasion: 'HOUSEWARMING',
      name: 'Ubaal',
      description:
        "The first milk boils in the new kitchen: a brass patila on the flame rises, foams and spills over its rim for prosperity, and your family's name appears as the milk settles.",
      sections: ALL_SECTIONS,
      sortOrder: 11,
      defaultContent: starter({
        title: 'The Kulkarni family',
        subtitle: 'invite you to the griha pravesh of our new home',
        message: 'We have a kitchen of our own at last. Come and watch the first milk boil over, and bless the house with us.',
        event: 'Griha Pravesh',
        time: '09:30',
        palette: 'pital',
      }),
    },
    {
      key: 'housewarming-naksha',
      occasion: 'HOUSEWARMING',
      name: 'Naksha',
      description:
        'Your home’s floor plan draws itself on drafting paper — walls, door swings, a vastu compass — then the rooms fill with colour, a diya lights in the pooja room and your names are lettered into the title block.',
      sections: ALL_SECTIONS,
      sortOrder: 13,
      defaultContent: starter({
        title: 'The Reddy family',
        subtitle: 'invite you to the griha pravesh of our new home',
        message: 'For years it was a drawing on paper. Now the walls are up and the paint is dry, and we want you to be the first to walk through its rooms.',
        event: 'Griha Pravesh',
        time: '09:00',
        palette: 'blueprint',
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
      key: 'babyshower-clothesline',
      occasion: 'BABY_SHOWER',
      name: 'Aangan',
      description:
        'A sunlit terrace clothesline: tiny baby clothes are pegged up one by one — a jhabla, a little kurta, a langot, a cap and booties — with the parents’ names block-printed across them.',
      sections: ALL_SECTIONS,
      sortOrder: 14,
      defaultContent: starter({
        title: 'Meher & Kabir',
        subtitle: 'are expecting their first little one',
        message: 'The tiny clothes are washed and drying in the sun. All that’s missing is your blessing.',
        event: 'Godh Bharai',
        time: '11:00',
        palette: 'chuna',
      }),
    },
    {
      key: 'babyshower-godh',
      occasion: 'BABY_SHOWER',
      name: 'Godh',
      description:
        'A godh bharai invitation on a silk sari: blessings drop one by one into the pallu — a coconut, fruit, mithai, marigolds and a silver rattle — then her name is woven into the border.',
      sections: ALL_SECTIONS,
      sortOrder: 12,
      defaultContent: starter({
        title: 'Gauri & Aniket',
        subtitle: 'are expecting their first little one',
        message: 'Before the little one arrives, come and fill Gauri’s lap with blessings, and stay for lunch.',
        event: 'Godh Bharai',
        time: '11:00',
        palette: 'haldi',
      }),
    },
    {
      key: 'babyshower-knit',
      occasion: 'BABY_SHOWER',
      name: 'Sweater',
      description:
        'Nani’s knitting: a tiny woollen sweater grows row by row on the needles, with the parents’ initials worked into its chest in a second wool.',
      sections: ALL_SECTIONS,
      sortOrder: 13,
      defaultContent: starter({
        title: 'Ananya & Rohan',
        subtitle: 'are expecting their first little one',
        message: 'A little one is on the way, and Nani is already knitting. Join us for a godh bharai full of blessings, laughter and love.',
        event: 'Godh Bharai',
        time: '12:00',
        palette: 'sarson',
      }),
    },
    {
      key: 'babyshower-valaikappu',
      occasion: 'BABY_SHOWER',
      name: 'Valaikappu',
      description:
        'A bangle ceremony for the mother-to-be: red, green and gold glass bangles slide one by one onto a velvet roll, each landing with a glint, until her name appears.',
      sections: ALL_SECTIONS,
      sortOrder: 11,
      defaultContent: starter({
        title: 'Meenakshi',
        subtitle: 'is expecting — come bless the mother-to-be',
        message: 'Before the little one arrives, we would love to fill her arms with bangles and her lap with blessings. Please come and bless her.',
        event: 'Valaikappu',
        time: '10:00',
        palette: 'haldi',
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
    {
      key: 'other-ticket',
      occasion: 'OTHER',
      name: 'Ticket',
      description:
        'An old cardboard railway ticket for any get-together — it slides out of the booking window’s dating press, the date thunks into it and the TC clips it: from your home, to the party.',
      sections: ALL_SECTIONS,
      sortOrder: 12,
      defaultContent: starter({
        title: 'Ramesh Iyer retires',
        subtitle: 'Come and wave him off',
        message: 'Join us for an evening of good food, warm company and a few speeches.',
        event: 'The send-off',
        time: '18:00',
        palette: 'second',
      }),
    },
    {
      key: 'other-radio',
      occasion: 'OTHER',
      name: 'Akashvani',
      description:
        'The family’s old valve radio — the guest switches it on, the dial lamp warms up, the needle sweeps past the stations and settles on yours, and an important announcement comes through.',
      sections: ALL_SECTIONS,
      sortOrder: 13,
      defaultContent: starter({
        title: 'A get-together at the Raos’',
        subtitle: 'You are warmly invited',
        message: 'Join us for an afternoon of good food, old songs and warm company.',
        event: 'The get-together',
        time: '12:30',
        palette: 'teak',
      }),
    },
    {
      key: 'other-patang',
      occasion: 'OTHER',
      name: 'Patang',
      description:
        'A rooftop kite afternoon — a tissue-paper patang lifts off the parapet on its manja, tugs and climbs in gusts, and settles high in a wide sky above your invitation.',
      sections: ALL_SECTIONS,
      sortOrder: 14,
      defaultContent: starter({
        title: 'Uttarayan at the Desais’',
        subtitle: 'Come fly a kite with us',
        message: 'Join us on the terrace for kites, good food and a sky full of colour.',
        event: 'Kites on the terrace',
        time: '10:00',
        palette: 'uttarayan',
      }),
    },
    {
      key: 'other-chitthi',
      occasion: 'OTHER',
      name: 'Chitthi',
      description:
        'A pale-blue inland letter arrives folded — a postmark thumps the date onto its stamp, then it opens along its folds to a handwritten invitation, signed by the hosts.',
      sections: ALL_SECTIONS,
      sortOrder: 11,
      defaultContent: starter({
        title: 'A family get-together',
        subtitle: 'We would love you to be there',
        message: 'It has been too long. Come for the day, stay for the food, and bring all the news.',
        event: 'The get-together',
        time: '11:00',
        palette: 'inland',
      }),
    },
  ];
}
