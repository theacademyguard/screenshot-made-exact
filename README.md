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

## Vercel deployment

This is a server-rendered TanStack Start app. The Nitro Vite plugin packages the server for
Vercel; set the Vercel project root to this repository, use `npm run build`, and leave the output
directory unset so Vercel can use Nitro's generated deployment output.

Configure these variables in the Vercel project for Production and Preview environments:

- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

Redeploy after adding or changing environment variables. Form pages can still be opened without
these settings, but submissions and Supabase-backed features require them.

## Applicant status lookup

Applicants can check an application using their reference number. The public lookup returns only
the current status and is limited to five attempts per IP address every 15 minutes. Apply the
database migration and deploy the Edge Function:

```sh
supabase db push
supabase functions deploy check-application-status
```

## Applicant status email notifications

Status changes are emailed through the `notify-application-status` Supabase Edge Function.
Verify a sender address/domain with Resend, then configure the Edge Function secrets and deploy:

```sh
supabase secrets set RESEND_API_KEY=... STATUS_NOTIFICATION_FROM=...
supabase functions deploy notify-application-status
```

Do not commit provider keys. If email delivery fails, the status remains updated and the admin
dashboard reports that the applicant was not notified.
