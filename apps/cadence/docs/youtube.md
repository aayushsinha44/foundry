# YouTube

Cadence uploads to YouTube with the YouTube Data API. It needs its own Google project, so that Folio's sign-in screen, review and quota stay apart from it.

This is free. Two things are worth knowing first:

- **The sign-in screen needs no approval for personal use.** Google shows "Google hasn't verified this app" when you connect your channel, and you click **Advanced → Go to Cadence**. An unverified app is limited to 100 users.
- **Uploads can be public without an audit.** YouTube used to lock videos from unaudited projects as private. Its [video reference](https://developers.google.com/youtube/v3/docs/videos#status.privacyStatus) now says they are not restricted, as of December 2026. The audit in step 5 is only needed for more quota.

## 1. Create a project

1. Open the [Google Cloud console](https://console.cloud.google.com).
2. In the project picker, choose **New project**. Name it `cadence` and create it. Make sure it is selected.
3. Open [YouTube Data API v3](https://console.cloud.google.com/apis/library/youtube.googleapis.com) and click **Enable**.
4. Open [YouTube Analytics API](https://console.cloud.google.com/apis/library/youtubeanalytics.googleapis.com) and click **Enable**. It gives watch time, shares and subscribers.

## 2. Set up the sign-in screen

1. Open [Google Auth Platform](https://console.cloud.google.com/auth/overview) and click **Get started**.
2. **App information:** app name `Cadence`, and your support email.
3. **Audience:** **External**.
4. **Contact information:** your email. Accept the policy and click **Create**.
5. Open [Data access](https://console.cloud.google.com/auth/scopes), click **Add or remove scopes**, and add these three:

   ```
   https://www.googleapis.com/auth/youtube.upload
   ```

   ```
   https://www.googleapis.com/auth/youtube.readonly
   ```

   ```
   https://www.googleapis.com/auth/yt-analytics.readonly
   ```

   The first uploads videos. The second reads the channel's name, and each video's views, likes and comments. The third reads the rest of its metrics. Click **Save**.

## 3. Create the client

1. Open [Clients](https://console.cloud.google.com/auth/clients) and click **Create client**.
2. Application type: **Web application**. Name: `cadence-web`.
3. Under **Authorized redirect URIs**, add both of these exactly:

   ```
   https://cadence.aayushsinha.me/api/channels/youtube/callback
   ```

   ```
   http://localhost:5174/api/channels/youtube/callback
   ```

4. Click **Create**, and copy the **client ID** and **client secret** to your password manager. Google shows the full secret only once.

## 4. Publish

Open [Audience](https://console.cloud.google.com/auth/audience) and click **Publish app**, then confirm. Google says the app needs verification: do not submit it. The app keeps working, with the warning described at the top.

Do not leave it in **Testing**. Google then ends the connection to your channel after 7 days, and scheduled posts would fail until you connect again.

## 5. Quota, and the audit if you need more

Uploads have their own quota: 100 a day for the project by default, and a custom thumbnail is a separate call. Check the current numbers under [Quotas](https://console.cloud.google.com/apis/api/youtube.googleapis.com/quotas).

For more, fill in the [YouTube API Services audit form](https://support.google.com/youtube/contact/yt_api_form). Describe Cadence as it is: a personal tool that uploads and schedules videos on your own channel, at https://cadence.aayushsinha.me, with its privacy policy at https://cadence.aayushsinha.me/privacy. YouTube may ask for a screen recording of connecting a channel and scheduling a post.

## 6. Verify your channel

YouTube only takes custom thumbnails, and links in descriptions, from a channel that has verified a phone number. Without it, Cadence's posts go out with a frame YouTube picks.

1. Open [YouTube Studio](https://studio.youtube.com) with the channel you will connect.
2. Open **Settings → Channel → Feature eligibility**, and under **Features that require phone verification**, click **Verify phone number**.

## 7. Add them to the secret store

In Cloudflare **Secrets Store**:

| Name | Value |
|---|---|
| `CADENCE_YOUTUBE_CLIENT_ID` | The client ID |
| `CADENCE_YOUTUBE_CLIENT_SECRET` | The client secret |

## Metrics

- **A channel linked before Cadence had metrics** must be linked again on the Channels page, with every permission ticked. Until then, its posts show only views, likes and comments.
- YouTube Analytics is 2 to 3 days behind, so a new video starts with views, likes and comments too.
- Thumbnail impressions and click rate are only in YouTube's bulk reports, and revenue needs the Partner Program and another permission. Cadence reads neither.

## If something goes wrong

- **"YouTube refused its other metrics":** the YouTube Analytics API is not enabled (step 1), or the channel was linked without its permission (step 2, then link again).
- **`redirect_uri_mismatch`:** the address does not match exactly. See step 3.
- **`access_denied` or a blocked app:** the project is still in Testing and your account is not a test user. Publish it, see step 4.
- **A post has no custom thumbnail:** the channel has not verified a phone number, see step 6.
- **Videos are "Private (locked)":** YouTube has gone back to locking videos from unaudited projects. Apply for the audit in step 5.
