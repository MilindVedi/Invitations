import { escapeHtml, renderEmail, type EmailContent } from './layout';

export function signupCodeEmail(input: { code: string; name?: string; expiresInMinutes: number }): EmailContent {
  const greeting = input.name ? `Hi ${input.name},` : 'Hi,';
  const footnote = `This code expires in ${input.expiresInMinutes} minutes. If you did not try to sign up, you can ignore this email.`;
  return renderEmail({
    subject: `${input.code} is your WelcomeMe verification code`,
    paragraphsHtml: [escapeHtml(greeting), 'Use this code to finish creating your WelcomeMe account:'],
    code: input.code,
    footnote,
    text: `${greeting}\n\nYour WelcomeMe verification code is ${input.code}.\n\n${footnote}`,
  });
}

export function passwordResetCodeEmail(input: {
  code: string;
  expiresInMinutes: number;
  /** An account that has only used Google is setting its first password. */
  firstPassword: boolean;
}): EmailContent {
  const action = input.firstPassword ? 'set a password for' : 'reset the password of';
  const footnote = `This code expires in ${input.expiresInMinutes} minutes. If you did not ask for it, you can ignore this email — your password has not changed.`;
  return renderEmail({
    subject: `${input.code} is your WelcomeMe password code`,
    paragraphsHtml: [`Use this code to ${action} your WelcomeMe account:`],
    code: input.code,
    footnote,
    text: `Your WelcomeMe code to ${action} your account is ${input.code}.\n\n${footnote}`,
  });
}
