import { INVITE_DAYS, type InviteInput, type Space } from "@cadence/shared";
import { AppError } from "@foundry/api";
import type { PeopleRepository } from "./ports/people-repository";

export type Inviter = { id: string; name: string; emailVerified: boolean };
export type InviteContent = { inviter: string; spaceName: string; name: string; role: InviteInput["role"]; token: string };

/** Makes a link into a space, and emails it when there is an address. */
export class InvitePerson {
  constructor(
    private people: PeopleRepository,
    private sendInvite: (address: string, content: InviteContent) => Promise<void>,
  ) {}

  async execute(inviter: Inviter, space: Space, { name, role, email }: InviteInput) {
    // An address someone never confirmed may not be theirs, and the email names them.
    if (email && !inviter.emailVerified) {
      throw new AppError("forbidden", "Confirm your own email first. Until then, leave the address out and share the link yourself.");
    }

    const token = crypto.randomUUID();
    const expiresAt = new Date(Date.now() + INVITE_DAYS * 86_400_000);
    await this.people.addInvite({ token, spaceId: space.id, inviterId: inviter.id, name, role, expiresAt });
    if (email) {
      await this.sendInvite(email, { inviter: inviter.name, spaceName: space.name, name, role, token }).catch((failure) => {
        console.error(failure);
        throw new AppError("unavailable", "The invite is made, but the email could not be sent. Copy its link and share it yourself.");
      });
    }
    return { token };
  }
}
