# Email alerts for new suggestions

When someone sends a suggestion, Supabase can email you. Everything here is free.
The email sender is already installed in your Supabase project as the Edge Function
`notify-suggestion` (code: `supabase/functions/notify-suggestion/index.ts`).
It does nothing until you finish the 3 steps below.

## 1. Get a free Resend key (the service that sends the email)

1. Go to https://resend.com and sign up **with ncbalayon@gmail.com**.
   On the free plan, Resend can send from `onboarding@resend.dev` only to the email you signed up with, which is exactly what you need.
2. In Resend, open **API Keys** > **Create API Key**. Name it `cosmic-jigsaw`, permission **Sending access**. Copy the key (starts with `re_`). You only see it once.

## 2. Add two secrets in Supabase

Supabase dashboard > your project > **Edge Functions** > **Secrets** (or Project Settings > Edge Functions) > **Add new secret**:

| Name | Value |
|---|---|
| `RESEND_API_KEY` | the `re_...` key from step 1 |
| `HOOK_SECRET` | any long random password you make up, for example 30 letters and numbers |

Keep both private. Never put them in the website files.

## 3. Create the Database Webhook

Supabase dashboard > **Database** > **Webhooks** > **Enable webhooks** (if asked) > **Create a new hook**:

- Name: `email-new-suggestion`
- Table: `suggestions`
- Events: tick **Insert** only
- Type: **Supabase Edge Functions**, function `notify-suggestion`, method `POST`
- HTTP Headers: add one header
  - Name: `x-hook-secret`
  - Value: the same `HOOK_SECRET` you made in step 2
- Click **Create webhook**.

## Test it

Sign in on the site, send yourself a test suggestion, and check your Gmail (also the Spam folder the first time; mark it "Not spam").
If nothing arrives: Supabase > Edge Functions > `notify-suggestion` > **Logs**.
- `403 Forbidden`: the `x-hook-secret` header does not match `HOOK_SECRET`.
- `RESEND_API_KEY is not set`: step 2 is missing.
- an error from Resend: check the key, and that your Resend account uses ncbalayon@gmail.com.

To stop the emails, delete or disable the webhook.
