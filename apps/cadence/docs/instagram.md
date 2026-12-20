# Instagram

Cadence posts Reels with the **Instagram API with Unified Login**, which Meta gives new apps in place of Instagram Login. You sign in through Meta, choose your Instagram professional account, and Cadence gets a token that posts to it. No Facebook Page is needed, and no App Review, because the app stays in development mode, where it works for Instagram accounts added to it as testers.

Meta renames these screens often, so a label may differ a little. Meta's own guide is [Instagram API with Unified Login](https://developers.facebook.com/documentation/instagram-platform/instagram-api-with-unified-login).

## 1. Make your Instagram account professional

In the Instagram app, open **Settings and activity → Account type and tools → Switch to professional account**, and choose **Creator** or **Business**. It is free, and you can switch back.

## 2. Create the app

1. Open [Meta for Developers](https://developers.facebook.com), log in, and confirm your email and phone number under **Get started**.
2. Open [My Apps](https://developers.facebook.com/apps) and click **Create App**. Choose the **Manage messaging & content on Instagram** use case, or app type **Business**.
3. Meta asks for a **business portfolio** to own the app: the **API setup with Unified login** page only appears for apps that have one. A new Facebook account may not be allowed to create one for a few days.

## 3. Set up the login configuration

1. Open **Instagram → API setup with Unified login**, then **1. Configure your app**.
2. Use a configuration labelled **Instagram Login Compatible**, or create one. It needs at least `instagram_basic`, `instagram_content_publish` and `instagram_manage_insights` (for metrics), and **Instagram account** as the business asset. The default one also asks for messages, comments and ad accounts: you can remove those with **Edit**.
3. Choose **Use this configuration**, and under **Redirect URL** add exactly, then **Save**:

   ```
   https://cadence.aayushsinha.me/api/channels/instagram/callback
   ```

   Meta only accepts `https` addresses, so linking works on the live site, not on `localhost`.

4. Copy the **Configuration ID** into `INSTAGRAM_CONFIG_ID` under `vars` in `api/wrangler.jsonc`, if it differs from the one there. It is not secret: it is part of the sign-in address.

## 4. Add your account as a tester

1. Under **Generate access tokens**, add your Instagram account as an **Instagram Tester**.
2. In Instagram, open **Settings and activity → Website permissions → Apps and websites → Tester invites** and accept it.

Leave the app in **Development** mode. Going live needs App Review, which is only for posting to other people's accounts.

## 5. Add the app's ID and secret to the secret store

Open **App settings → Basic** and copy the **App ID** and **App secret**. In Cloudflare **Secrets Store**:

| Name | Value |
|---|---|
| `CADENCE_INSTAGRAM_APP_ID` | The App ID |
| `CADENCE_INSTAGRAM_APP_SECRET` | The App secret |

## 6. Link it in Cadence

Open **Channels → Link Instagram**, sign in, and choose your Instagram account. Every Instagram account you share is linked.

## Good to know

- The token is a system user's, which does not expire with an "Expiration: Never" configuration. It stops working if the app is removed from the business portfolio, or the Instagram account moves to another one: link again then.
- Instagram downloads each video from a short-lived address that Cadence signs when it is posted, then takes a few minutes to process it.
- An account can publish 100 posts through the API in any 24 hours. Cadence shows the error if a post goes over it.
- Reels must be MP4 or MOV (H.264 or HEVC), from 3 seconds to 15 minutes, and 300 MB at most. Vertical (9:16) works best. Cadence turns Instagram off for a video outside these limits.
- The cover is the post's thumbnail, sent as a JPEG of 8 MB at most. Without one, Instagram uses the first frame.
- "Made or changed with AI" is sent as Instagram's AI label (`is_ai_generated`). Instagram has no setting for content made for kids.

## Metrics

If the configuration did not have `instagram_manage_insights`, add it with **Edit** (step 3), check that the redirect URL and the Configuration ID are still the same, then link the account again on Cadence's Channels page. Instagram's numbers can be up to 48 hours behind.

## If something goes wrong

- **"Instagram refused the metrics":** the configuration is missing `instagram_manage_insights`, or the account was linked before it was added. See Metrics above.
- **"Invalid platform app" or "Sorry, this page isn't available":** Cadence is not using Unified Login, or the App ID in the secret store is not this app's. Check step 5.
- **The redirect URL resets on save:** press Enter after pasting it so it becomes a tag, then save. It belongs in the configuration (step 3), not under Facebook Login settings or App settings.
- **"URL blocked" or a redirect error:** the Redirect URL in step 3 is missing or different. Check there is no trailing `/`.
- **"No Instagram account was shared":** choose your Instagram account during sign-in. If it is not offered, check that it is professional (step 1) and an accepted tester (step 4).
