import { AppError } from "./app-error";

type Limiter = { limit: (options: { key: string }) => Promise<{ success: boolean }> };

/** Keeps anyone from using an app to send emails to many strangers, through the UI or an agent. */
export async function checkEmailLimit(limiter: Limiter, userId: string) {
  const { success } = await limiter.limit({ key: userId });
  if (!success) throw new AppError("too_many", "You sent many invites. Wait a minute and try again.");
}
