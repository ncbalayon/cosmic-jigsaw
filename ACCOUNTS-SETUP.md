# Setting up sign-in for The Cosmic Jigsaw

Sign-in, synced progress and suggestions use **Supabase** (free plan). Until you finish these steps the site works exactly as before, with no Sign in button.

You will need: about an hour, and accounts on Supabase, Google Cloud, Meta for Developers, Discord and GitHub. You can set up only some providers and add the rest later.

Your site address: `https://ncbalayon.github.io/cosmic-jigsaw/`

---

## 1. Create the Supabase project

1. Go to https://supabase.com, sign up (you can use GitHub) and create a **New project**. Pick a region close to your visitors (e.g. Singapore) and save the database password somewhere safe.
2. When it is ready, open **SQL Editor → New query**, paste the whole of `supabase/setup.sql`, and press **Run**. This creates the `progress` and `suggestions` tables and their security rules.
3. Open **Project Settings → API** (or **Data API**) and copy:
   - the **Project URL** (looks like `https://abcdefgh.supabase.co`)
   - the **anon public** key
4. Open **Authentication → URL Configuration**:
   - **Site URL**: `https://ncbalayon.github.io/cosmic-jigsaw/`
   - **Redirect URLs**: add `https://ncbalayon.github.io/cosmic-jigsaw/` (and `http://localhost:8000/` if you test locally)

Your **callback URL** for every provider below is:
`https://YOUR-PROJECT-REF.supabase.co/auth/v1/callback`
(Supabase also shows it on each provider's settings page.)

## 2. Google

1. Go to https://console.cloud.google.com, create a project (e.g. "Cosmic Jigsaw").
2. **APIs & Services → OAuth consent screen**: choose **External**, fill in the app name, your email, and the privacy page `https://ncbalayon.github.io/cosmic-jigsaw/privacy.html`. Publish the app.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID** → **Web application**.
   - Authorized JavaScript origins: `https://ncbalayon.github.io`
   - Authorized redirect URIs: your Supabase callback URL
4. Copy the **Client ID** and **Client secret**.
5. In Supabase: **Authentication → Providers → Google**, turn it on, paste both, Save.

## 3. Facebook

1. Go to https://developers.facebook.com → **My Apps → Create App** → choose the option for Facebook Login / authenticating users.
2. In the app's **Facebook Login → Settings**, add your Supabase callback URL to **Valid OAuth Redirect URIs**.
3. In **App settings → Basic**, set the **Privacy Policy URL** and **User data deletion** instructions URL to `https://ncbalayon.github.io/cosmic-jigsaw/privacy.html`. Copy the **App ID** and **App Secret**.
4. Switch the app to **Live** mode (otherwise only you can sign in).
5. In Supabase: **Authentication → Providers → Facebook**, turn it on, paste App ID as Client ID and App Secret as Client Secret, Save.

## 4. Discord

1. Go to https://discord.com/developers/applications → **New Application**.
2. **OAuth2 → Redirects**: add your Supabase callback URL. Save.
3. Copy the **Client ID**, then **Reset Secret** to get the **Client Secret**.
4. In Supabase: **Authentication → Providers → Discord**, turn it on, paste both, Save.

## 5. GitHub

1. On GitHub: **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Homepage URL: `https://ncbalayon.github.io/cosmic-jigsaw/`
   - Authorization callback URL: your Supabase callback URL
2. Copy the **Client ID**, then **Generate a new client secret**.
3. In Supabase: **Authentication → Providers → GitHub**, turn it on, paste both, Save.

## 6. Switch it on in the site

Open `js/board/config.js` and fill in:

```js
supabaseUrl:'https://YOUR-PROJECT-REF.supabase.co',
supabaseAnonKey:'your anon public key',
providers:['google','facebook','discord','github']
```

Remove any provider from `providers` that you have not set up yet. The anon key is meant to be public; the rules in `setup.sql` stop anyone reading or changing other people's data. **Never** put the `service_role` key in the site.

Commit and push, then open the site: a **Sign in** button appears in the top bar.

## 7. Reading and answering suggestions

In Supabase, open **Table Editor → suggestions**. Each row shows who sent it, the type, title, details and related case. To answer:

- change **status** to `reading`, `planned`, `added` or `declined`
- optionally type a **reply**

The sender sees the new status and your reply in their account menu.

## Good to know about the free plan

- Up to 50,000 monthly active users and 500 MB of database, far more than this site needs.
- A free project **pauses after a week with no activity**. Visitors signing in or syncing count as activity. If it does pause, Supabase emails you and you can resume it with one click; the site keeps working without accounts in the meantime.
