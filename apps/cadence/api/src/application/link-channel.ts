import type { PlatformId } from "@cadence/shared";
import type { ChannelProvider } from "./ports/channel-provider";
import type { ChannelRepository } from "./ports/channel-repository";
import type { TokenCipher } from "./ports/token-cipher";

/** Saves the accounts a platform returned the user with, their tokens encrypted. Linking one again refreshes it. */
export class LinkChannel {
  constructor(
    private providers: Record<PlatformId, ChannelProvider>,
    private channels: ChannelRepository,
    private cipher: TokenCipher,
  ) {}

  async execute(spaceId: string, platform: PlatformId, code: string, redirectUri: string) {
    const accounts = await this.providers[platform].link(code, redirectUri);
    return Promise.all(
      accounts.map(async (account) => {
        const [accessToken, refreshToken] = await Promise.all([
          this.cipher.encrypt(account.accessToken),
          account.refreshToken ? this.cipher.encrypt(account.refreshToken) : null,
        ]);
        return this.channels.save(spaceId, platform, { ...account, accessToken, refreshToken });
      }),
    );
  }
}
