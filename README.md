# Screenshot Made Exact

Implement exactly the screenshot and nothing else

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```

## Applicant status email notifications

Status changes are emailed through the `notify-application-status` Supabase Edge Function.
Verify a sender address/domain with Resend, then configure the Edge Function secrets and deploy:

```sh
supabase secrets set RESEND_API_KEY=... STATUS_NOTIFICATION_FROM=...
supabase functions deploy notify-application-status
```

Apply database migrations with `supabase db push`. Do not commit provider keys. If email delivery
fails, the status remains updated and the admin dashboard reports that the applicant was not
notified.
