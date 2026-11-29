import type { LegalDocumentType } from '@prisma/client';
import type { LegalSection } from './legal-document';

/**
 * Version 1.0 of each document, published once on first boot when a type has
 * no version at all (LegalSeedService). After that the admin panel owns the
 * text and this file is never read again — editing it changes nothing in a
 * database that already has a version.
 *
 * Facts (owner's answers, 2026-11-29): operated by Milind Vedi, an individual,
 * from Mohali, Punjab; support milindvedi@gmail.com / +91 9555093302; refunds
 * only when an activated invitation does not work (report within 7 days) or a
 * charge was duplicated/failed; courts at Mohali, Punjab.
 */
const S = (id: string, heading: string, body: string): LegalSection => ({ id, heading, body });

const OPERATOR = 'Milind Vedi';
const EMAIL = '[milindvedi@gmail.com](mailto:milindvedi@gmail.com)';
const PHONE = '[+91 95550 93302](tel:+919555093302)';
const ADDRESS = 'Angad Niwas, House No 125, Sector 118, near TDI Park Street Mall, S.A.S. Nagar, Mohali, Punjab 160055, India';

export const INITIAL_DOCUMENTS: Record<LegalDocumentType, { title: string; sections: LegalSection[] }> = {
  TERMS: {
    title: 'Terms & Conditions',
    sections: [
      S(
        'about',
        'About WelcomeMe',
        `WelcomeMe (welcomeme.in) lets you create a personal invitation website for an occasion — a wedding, engagement, birthday, anniversary, baby shower, housewarming or celebration — and share it with your guests.

WelcomeMe is operated by ${OPERATOR}, ${ADDRESS} ("WelcomeMe", "we", "us"). By creating an account or using WelcomeMe you agree to these Terms. If you do not agree, please do not use the service.`,
      ),
      S(
        'account',
        'Your account',
        `- You must give a real name and an email address you can receive mail at, and keep your password safe. You are responsible for what happens under your account.
- You must be at least 18 years old, or use WelcomeMe with the permission and supervision of a parent or guardian.
- One person, one account. Do not create accounts for others without their permission.`,
      ),
      S(
        'content',
        'Your invitation and its content',
        `You own the words, names, dates and photos you add to your invitation ("your content"). You give us permission to store, process and display your content only so that we can run your invitation and the service.

When you publish an invitation, it is visible to anyone who has its link. Share the link only with people you want to see it.

You confirm that you have the right to use everything you upload, including other people's names and photos, and that your content is lawful. You must not use WelcomeMe for content that is unlawful, hateful, obscene, defamatory, infringes someone else's rights, or is meant to deceive or defraud. We may take down content or suspend an account that breaks these rules, and we will tell you when we do.`,
      ),
      S(
        'guests',
        'Guests and replies',
        `If you turn on replies (RSVP), guests can send you their name, whether they will attend, how many people are coming and a message. You are responsible for using your guests' replies only to organise your event.`,
      ),
      S(
        'preview-activation',
        'Free preview and activation',
        `Creating and editing an invitation is free. When you first publish an invitation it is live for a free preview period, shown in the editor. After the preview ends, guests see a locked page until the invitation is activated.

Activation is a one-time payment per invitation. The price is shown in Indian Rupees (INR) before you pay, and the amount shown is the amount charged. Once the payment is confirmed, that invitation stays live with no recurring charges, for as long as WelcomeMe operates the service. There are no subscriptions and nothing renews automatically.

Payments are processed securely by Razorpay. We never see or store your card, UPI or bank details. Refunds are covered by our [Refund & Cancellation Policy](/refund-policy) and delivery by our [Delivery Policy](/delivery-policy).`,
      ),
      S(
        'service',
        'Availability and changes',
        `We work to keep WelcomeMe and every invitation available, but we cannot promise uninterrupted service: maintenance, network problems or events outside our control can cause interruptions.

We may improve, change or retire features and designs. If we ever stop operating WelcomeMe, we will give account holders at least 30 days' notice by email so they can save their guests' replies.`,
      ),
      S(
        'ip',
        'Our designs and software',
        `The WelcomeMe website, software, invitation designs, illustrations and branding belong to WelcomeMe or its licensors. You may use them only to create and share your own invitations through WelcomeMe. You may not copy, resell or redistribute them.`,
      ),
      S(
        'liability',
        'Limitation of liability',
        `WelcomeMe is provided "as is". To the extent the law allows, we are not liable for indirect or consequential losses, and our total liability to you for any claim about an invitation is limited to the amount you paid to activate that invitation.

Nothing in these Terms limits any right you have under the Consumer Protection Act, 2019 or any other law that cannot be limited by contract.`,
      ),
      S(
        'termination',
        'Closing your account',
        `You can stop using WelcomeMe at any time and ask us to close your account by writing to ${EMAIL}. We may suspend or close an account that breaks these Terms, after telling you why where the law allows.`,
      ),
      S(
        'law',
        'Governing law',
        `These Terms are governed by the laws of India. Any dispute will be subject to the exclusive jurisdiction of the courts at Mohali (S.A.S. Nagar), Punjab.`,
      ),
      S(
        'changes',
        'Changes to these Terms',
        `We may update these Terms. Every version is kept and numbered, and you can read all past versions from this page. For important changes we will tell account holders by email or in the app before they take effect.`,
      ),
      S('contact', 'Contact', `Questions about these Terms: ${EMAIL} or ${PHONE}. See the [Contact page](/contact) for our address.`),
    ],
  },

  PRIVACY: {
    title: 'Privacy Policy',
    sections: [
      S(
        'intro',
        'Who we are',
        `This policy explains what personal data WelcomeMe (welcomeme.in), operated by ${OPERATOR}, collects, why, and the choices you have. It is written to meet the Information Technology Act, 2000 and its rules, and the Digital Personal Data Protection Act, 2023.`,
      ),
      S(
        'collect',
        'What we collect',
        `- Account details: your name, email address and a securely hashed password. If you sign in with Google, your Google name, email and profile picture.
- Your invitations: the text, names, dates, venues, contacts and photos you add.
- Guest replies: if you turn on replies, what guests submit — their name, whether they will attend, how many people are coming and their message.
- Payments: the order and payment reference numbers and amounts from Razorpay. We never receive or store card, UPI or bank details.
- Technical data: IP address, browser type and the time of requests, kept in our logs for security, and a count of visits to each invitation.`,
      ),
      S(
        'use',
        'How we use it',
        `- To run your account and your invitations, and show your published invitation to people who have its link.
- To send emails you need: sign-up and password codes, payment receipts, and notices about your invitation (for example when its free preview ends).
- To keep WelcomeMe secure, prevent fraud and abuse, and meet legal obligations.

We do not sell your data, and we do not use it for advertising.`,
      ),
      S(
        'public',
        'What is public',
        `A published invitation, including its photos, can be seen by anyone who has its link. Guest replies are never public: only the invitation's owner can see them.`,
      ),
      S(
        'share',
        'Who we share it with',
        `Only with the service providers that run WelcomeMe for us, under contract and only for that purpose:

- Google Cloud — hosting, database and photo storage, in Mumbai, India.
- Razorpay — payment processing.
- Resend — sending our emails.
- Google — sign-in, only if you choose "Sign in with Google".

We may also disclose data when the law requires it, for example to a court or government authority.`,
      ),
      S(
        'storage',
        'Storage, retention and deletion',
        `Your data is stored on Google Cloud in India, over encrypted connections.

When you delete an invitation or a photo, it is taken offline immediately and disappears from your dashboard. We keep an archived copy, not publicly reachable, so that it can be restored and so that payment and safety records stay complete. Payment records are kept as long as tax and accounting law requires.

You can ask us to permanently erase your account and its data by writing to ${EMAIL}; we will do so within 30 days, except where the law requires us to keep a record.`,
      ),
      S(
        'rights',
        'Your rights',
        `You can ask to see the personal data we hold about you, correct it, or have it erased, and you can withdraw consent at any time by closing your account. Write to ${EMAIL}. We reply within 30 days.`,
      ),
      S(
        'cookies',
        'Cookies and local storage',
        `We use your browser's storage only to keep you signed in and to remember your progress while creating an invitation. We do not use advertising or tracking cookies.`,
      ),
      S(
        'children',
        'Children',
        `WelcomeMe is meant for adults. A person under 18 may use it only with a parent's or guardian's consent.`,
      ),
      S(
        'grievance',
        'Grievance Officer',
        `If you have a concern about your data or this policy, contact our Grievance Officer:

${OPERATOR}
Email: ${EMAIL}
Phone: ${PHONE}
Address: ${ADDRESS}

We acknowledge complaints within 48 hours and resolve them within 30 days.`,
      ),
      S(
        'changes',
        'Changes to this policy',
        `We may update this policy. Every version is kept and numbered, and past versions can be read from this page. Important changes will be announced to account holders by email or in the app.`,
      ),
    ],
  },

  REFUND: {
    title: 'Refund & Cancellation Policy',
    sections: [
      S(
        'try-first',
        'Try before you pay',
        `Every invitation can be created, edited and published for free, and stays live for a free preview period before any payment. Activation is a one-time payment made only after you have seen your invitation working, so we do not offer refunds if you simply change your mind after activating.`,
      ),
      S(
        'when',
        'When you get a full refund',
        `- Your activated invitation does not work — for example guests cannot open it or it stays locked after payment — you report it to us within 7 days of payment, and we cannot fix it within 3 working days of your report.
- You were charged more than once for the same invitation, or charged an amount different from the price shown.
- Money was taken from your account but the payment failed or the invitation was not activated, and we cannot activate it.`,
      ),
      S(
        'how',
        'How to ask for a refund',
        `Write to ${EMAIL} or call ${PHONE} with the email address of your WelcomeMe account, the invitation's link and the Razorpay payment ID or order number from your receipt. We reply within 2 working days.`,
      ),
      S(
        'processing',
        'How refunds are paid',
        `Approved refunds are paid in full to the original payment method through Razorpay. They are started within 2 working days of approval and usually reach your account within 5–7 working days, depending on your bank. When a refund is completed, the invitation it paid for returns to locked unless another payment covers it.`,
      ),
      S(
        'cancellation',
        'Cancellation',
        `There is no subscription to cancel: activation is a one-time payment and nothing renews. You can unpublish or delete an invitation at any time from your dashboard; this does not by itself make the payment refundable.`,
      ),
    ],
  },

  DELIVERY: {
    title: 'Delivery Policy',
    sections: [
      S(
        'digital',
        'Digital delivery only',
        `WelcomeMe sells a digital service: invitation websites delivered online. Nothing is shipped, and there are no delivery charges.`,
      ),
      S(
        'timing',
        'When you receive it',
        `- Your invitation is live at its own web address as soon as you publish it.
- Activation applies to that invitation immediately after Razorpay confirms your payment — usually within a minute. You see it in your dashboard and receive a receipt by email.`,
      ),
      S(
        'problems',
        'If something goes wrong',
        `If you have paid but your invitation is not activated within 24 hours, write to ${EMAIL} or call ${PHONE} with your account email and the Razorpay payment ID. If we cannot activate it, you get a full refund as described in our [Refund & Cancellation Policy](/refund-policy).`,
      ),
    ],
  },

  CONTACT: {
    title: 'Contact Us',
    sections: [
      S(
        'reach',
        'Get in touch',
        `Email: ${EMAIL}
Phone: ${PHONE}

We answer within 2 working days (Monday to Saturday, 10 am – 6 pm IST). For payment questions, include your account email and the Razorpay payment ID from your receipt.`,
      ),
      S('address', 'Address', ADDRESS),
      S(
        'business',
        'Business details',
        `WelcomeMe (welcomeme.in) is operated by ${OPERATOR}, an individual based in Mohali, Punjab, India.`,
      ),
      S(
        'policies',
        'Policies',
        `- [Terms & Conditions](/terms)
- [Privacy Policy](/privacy)
- [Refund & Cancellation Policy](/refund-policy)
- [Delivery Policy](/delivery-policy)`,
      ),
    ],
  },
};
