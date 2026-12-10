# Pastor's Kid Registration App

## Local development

1. Install dependencies with `npm install`.
2. Create `pk-registration-app/.env` with:

   ```env
   VITE_SUPABASE_URL=https://your-project.supabase.co
   VITE_SUPABASE_ANON_KEY=your-publishable-key
   ```

3. Start the app with `npm run dev`.

The Supabase publishable key is intended for browser use. Never put a Supabase `service_role` or secret key in a `VITE_` variable.

## Secure Supabase setup

Run `supabase/registration-security.sql` in the Supabase SQL Editor. It enables row-level security, replaces existing policies on `registrations` and `admin_users`, allows anonymous registration inserts, and limits reading, updating, and deleting registrations to listed admins. It preserves registration rows but removes any previous policies on those two tables.

Create the admin account without enabling public Auth sign-ups:

1. In Supabase, create an email/password user under **Authentication → Users**.
2. Copy that user's UUID and add it to the allowlist in the SQL Editor:

   ```sql
   insert into public.admin_users (user_id)
   values ('replace-with-the-admin-user-uuid');
   ```

Only users listed in `admin_users` can access the dashboard data. The dashboard signs in through Supabase Auth; a client-side password is not used as authorization.

## Vercel deployment

- Set the Vercel **Root Directory** to `pk-registration-app`.
- Use `npm run build` as the build command and `dist` as the output directory.
- Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` as Vercel environment variables for the deployments you use.
- Keep `.env` out of Git. Do not configure or deploy a service-role key.
- `vercel.json` rewrites client-side routes such as `/register` to the app entry point.
- Production QR codes always point to `https://pk-s-reg-app.vercel.app/register`; update the production URL in `src/components/Home.jsx` if the domain changes.
- After running the Supabase security SQL and creating an admin, disable Vercel deployment protection for Production only if the registration page should be public. The dashboard remains protected by Supabase Auth and row-level security. Preview deployments can stay protected.

## Checks

Run `npm run lint` and `npm run build` from this directory.
