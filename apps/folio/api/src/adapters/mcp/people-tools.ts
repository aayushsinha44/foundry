import { emailChoicesSchema, inviteEmailSchema, newPersonSchema } from "@folio/shared";
import { AppError, checkEmailLimit } from "@foundry/api";
import { answer } from "@foundry/mcp";
import { z } from "zod";
import type { Container } from "../../container";
import { inBook, memberBook, type Tools, userOf } from "./context";

const personId = { personId: z.string().describe("The person's id, from get_book.") };

/** The person's link to join, as the app shows it. */
const linkTo = (appUrl: string, token: string) => `${appUrl}/join/${token}`;

/** Only someone who has not joined can be invited, as in the app. */
async function invitable(container: Container, bookId: string, id: string) {
  const person = (await container.people.list(bookId)).find((one) => one.id === id);
  if (!person || person.access === "joined") throw new AppError("not_found", "This person cannot be invited.");
  return person;
}

/** People in a book, invites to join it, and each person's own email choices. */
export function peopleTools({ server, env, userId, app }: Tools) {
  server.registerTool(
    "add_person",
    {
      description: "Adds someone who can be paid for, without access to the book. Gives the book's people.",
      inputSchema: z.object({ ...inBook, ...newPersonSchema.shape }),
    },
    ({ bookId, name }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await container.people.add(bookId, [name]);
        return container.people.list(bookId);
      }),
  );

  server.registerTool(
    "remove_person",
    {
      description: "Removes someone who has not joined. Not possible while they have expenses.",
      inputSchema: z.object({ ...inBook, ...personId }),
      annotations: { destructiveHint: true },
    },
    ({ bookId, personId }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await container.removePerson.execute(bookId, personId);
      }),
  );

  server.registerTool(
    "create_invite",
    {
      description:
        "Makes a link that lets someone join the book as themselves, and returns it. Any earlier link stops working. Share the link with the person; an agent cannot send it. The link works once.",
      inputSchema: z.object({ ...inBook, ...personId }),
    },
    ({ bookId, personId }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await invitable(container, bookId, personId);
        const token = crypto.randomUUID();
        await container.people.setInvite(bookId, personId, token);
        return { link: linkTo(env.APP_URL, token) };
      }),
  );

  server.registerTool(
    "turn_off_invite",
    {
      description: "Turns off a person's invite link, so it no longer works.",
      inputSchema: z.object({ ...inBook, ...personId }),
      annotations: { idempotentHint: true },
    },
    ({ bookId, personId }) =>
      answer(async () => {
        const container = await app();
        await memberBook(container, userId, bookId);
        await container.people.setInvite(bookId, personId, null);
      }),
  );

  server.registerTool(
    "email_invite",
    {
      description:
        "Emails the invite link to someone, from Folio, and turns the link on if needed. Needs the person to have confirmed their own email. Limited to 5 a minute.",
      inputSchema: z.object({ ...inBook, ...personId, ...inviteEmailSchema.shape }),
    },
    ({ bookId, personId, email }) =>
      answer(async () => {
        const container = await app();
        const book = await memberBook(container, userId, bookId);
        await checkEmailLimit(env.EMAIL_LIMIT, userId);
        await container.emailInvite.execute(await userOf(container, userId), book, personId, email);
      }),
  );

  server.registerTool(
    "set_budget_alerts",
    {
      description: "Turns the person's own budget alert emails for this book on or off.",
      inputSchema: z.object({ ...inBook, ...emailChoicesSchema.shape }),
      annotations: { idempotentHint: true },
    },
    ({ bookId, budgetAlerts }) =>
      answer(async () => {
        const container = await app();
        const book = await memberBook(container, userId, bookId);
        await container.people.setEmailChoices(book.personId, { budgetAlerts });
      }),
  );

  server.registerTool(
    "join_book",
    {
      description: "Joins a book with the token from its invite link (the part after /join/). Expenses already added for the invited person become the person's own.",
      inputSchema: z.object({ token: z.string().min(1).describe("The invite link's last part.") }),
    },
    ({ token }) =>
      answer(async () => {
        const container = await app();
        await container.joinBook.execute(token, await userOf(container, userId));
      }),
  );
}
