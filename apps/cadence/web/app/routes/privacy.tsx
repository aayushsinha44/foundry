import { ContactEmail, LegalPage, LegalSection, PersonalUseNote } from "../components/legal-page";
import { titleOf } from "../lib/app-name";
import { SOURCE_URL } from "../lib/legal";
import type { Route } from "./+types/privacy";

export const meta: Route.MetaFunction = () => titleOf("Privacy policy");

export default function Privacy() {
  return (
    <LegalPage title="Privacy policy">
      <PersonalUseNote />
      <LegalSection title="Who runs Cadence">
        <p>
          Cadence is run by one person, Aayush Sinha, as a personal project. It is made for posting to
          their own YouTube and Instagram accounts. Anyone can create an account, but nothing here is
          offered as a service.
        </p>
      </LegalSection>
      <LegalSection title="What Cadence keeps">
        <ul>
          <li>
            <strong>Your account:</strong> your name and email address, your Google profile picture if
            you sign in with Google, and your password if you set one, stored only as a hash.
          </li>
          <li>
            <strong>Your sessions:</strong> one for each device you sign in on, with its IP address and
            browser, so that you stay signed in and can be signed out.
          </li>
          <li>
            <strong>Your spaces:</strong> their names, who is in them and what each can do, and the invites not used yet. An
            address an invite is emailed to is not kept. Everything below belongs to a space.
          </li>
          <li>
            <strong>What you schedule:</strong> the videos you upload, with their titles, captions, tags
            and times, and the folders and notes you keep them with, which are never posted.
          </li>
          <li>
            <strong>Channels you connect:</strong> the account's id and name on YouTube or Instagram, and
            the tokens that let Cadence post for you. Tokens are stored encrypted.
          </li>
          <li>
            <strong>What happened to each post:</strong> the platform's id for it, or the error it gave.
          </li>
          <li>
            <strong>How each post does:</strong> its totals on YouTube and Instagram, such as views, watch
            time, likes and comments, and how they split by group, such as country, age group, device or search
            words, read when you ask. Never who watched, or what they wrote.
          </li>
          <li>
            <strong>Agents you allow:</strong> the name an AI agent gave itself, where it receives its
            access, and its tokens, stored only as hashes. Its access ends 30 days after you allowed it, or when you disconnect it on the Agents page.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="How it is used">
        <p>
          Only to run Cadence: to sign you in, to publish what you scheduled at the time you chose, to
          show you how it does, and to send you emails about your account, such as the one that confirms your address.
        </p>
        <p>
          There are no ads, no analytics and no tracking. Nothing is sold. The only cookie is the one
          that keeps you signed in, plus short-lived ones that show a message after you save
          something, and that tie your answer to an agent's request to your browser. Your choice of light or dark mode, and the space you opened last, stay in your browser.
        </p>
      </LegalSection>
      <LegalSection title="Who else sees it">
        <ul>
          <li>
            <strong>Cloudflare</strong> hosts Cadence: the app, its database, the videos and its
            emails. Its own privacy policy applies to that.
          </li>
          <li>
            <strong>YouTube and Instagram</strong> receive a post, with its video and text, when it is
            published to them, and only to the accounts you connected.
          </li>
          <li>
            <strong>People in a space</strong> see everything in it: posts, notes, channels and statistics, including
            those from YouTube and Instagram. Only its owners let people in, and they see their email addresses.
          </li>
          <li>
            <strong>The owner of Cadence</strong> can see everything stored, as the person who runs the database.
            If that is not acceptable, run your own copy.
          </li>
        </ul>
      </LegalSection>
      <LegalSection title="YouTube and Google">
        <p>
          Cadence uses YouTube API Services to upload videos to the channel you connect, and to read their
          statistics from YouTube and YouTube Analytics. By connecting a
          channel you agree to the{" "}
          <a href="https://www.youtube.com/t/terms">YouTube Terms of Service</a>, and Google's{" "}
          <a href="https://policies.google.com/privacy">Privacy Policy</a> applies to what YouTube
          does with it.
        </p>
        <p>
          Cadence's use of information received from Google APIs follows the{" "}
          <a href="https://developers.google.com/terms/api-services-user-data-policy">
            Google API Services User Data Policy
          </a>
          , including its Limited Use requirements. It is used only to post what you scheduled and
          to show how it does to you and the people you let into your space, and is never shared with
          anyone else or used for anything else.
        </p>
        <p>
          You can remove Cadence's access at any time in your{" "}
          <a href="https://myaccount.google.com/connections">Google account's connections</a>.
        </p>
      </LegalSection>
      <LegalSection title="Instagram, Facebook and Meta">
        <p>
          Cadence uses the Instagram API, through Meta's sign-in, to publish Reels to the professional
          accounts you share with it, and to read those Reels' statistics. You can remove its access at any time in Facebook, under{" "}
          <strong>Settings & privacy → Settings → Business integrations</strong>, or
          in Instagram, under <strong>Settings → Website permissions → Apps and websites</strong>.
        </p>
      </LegalSection>
      <LegalSection title="How long it is kept, and deleting it">
        <p>
          Your account and what you scheduled are kept until you ask for them to be deleted. A post's
          statistics are deleted with the post, and deleting a space deletes everything in it at once. Unlinking a channel deletes its tokens at once, and keeps its
          name and id only while a post went out to it. A video is
          deleted from storage once it is posted to every channel it was for, and only its thumbnail
          is kept. The owner may delete any
          account or data at any time, as the app is not a service.
        </p>
        <p>
          To have your account and everything in it deleted, email <ContactEmail /> from the address
          you signed up with. Removing Cadence's access in Google or Instagram stops it from posting at once.
        </p>
      </LegalSection>
      <LegalSection title="Keeping it safe">
        <p>
          Everything travels over HTTPS, passwords are hashed and channel tokens are encrypted. Even so,
          this is one person's project, and it cannot promise the security of a company.
        </p>
      </LegalSection>
      <LegalSection title="Running your own copy">
        <p>
          The <a href={SOURCE_URL}>code is public</a>. With your own Cloudflare account, Google project
          and Meta app, nobody but you holds your data.
        </p>
      </LegalSection>
      <LegalSection title="Changes and contact">
        <p>
          This policy may change. The date at the top shows when it last did. For any question about
          it, email <ContactEmail />.
        </p>
      </LegalSection>
    </LegalPage>
  );
}
