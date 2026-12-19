# Dr. Megbar Wondie Birhan — Academic Portfolio

A responsive academic profile and certificate-management website built with React, Vite and Supabase.

## 1. Local setup

```bash
npm install
cp .env.example .env
```

Set the Supabase URL and **publishable/anon key** in `.env`, then run:

```bash
npm run dev
```

## 2. Supabase requirements

This project expects these existing tables (the public site reads available rows):
- `education`
- `experience`
- `research_projects`
- `publications`
- `certificates`
- `grants`
- `awards`
- `admin_users` with a `user_id` UUID column

Certificate columns used by the administration form:
- `id` (bigint, generated)
- `title` (text)
- `issuing_organization` (text)
- `issue_date` (date, nullable)
- `certificate_file` (text, URL)
- `description` (text)
- `is_public` (boolean)

Create a Supabase Storage bucket named `certificates`. For public certificate viewing, set the bucket to public. Restrict uploads and deletes to authenticated administrators using Storage policies. Do not expose a service-role key in browser code.

The app checks that a signed-in user exists in `admin_users` before displaying certificate administration. Enable Row Level Security and create appropriate policies for all tables. Public visitors should have SELECT access only to public records. Only trusted administrators should be allowed to INSERT, UPDATE or DELETE.

## 3. Deploy to Vercel

1. Push this project to the existing GitHub repository.
2. In Vercel, open the project and go to **Settings → Environment Variables**.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`.
4. Redeploy the project.

Vercel Hobby is suitable for a personal, non-commercial portfolio. Review current plan terms before using it for commercial activity.

## 4. Important content notes

The profile copy includes a starter biography and research themes. Add or correct detailed records through the Supabase tables before publishing. Replace the hero initials block with an approved professional portrait when available. Add a downloadable CV URL to `profile.cv` and a confirmed contact email to `profile.email` in `src/App.jsx`.

## 5. Security

Never commit `.env` to GitHub. Never use the Supabase service-role key in frontend code. Confirm RLS policies and Storage policies before enabling public access.
