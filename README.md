# anveebhutani.com

Anvee Bhutani's website: a searchable archive of published stories, a reporting map, and video and social clips.

Built with Next.js and Payload (the editing screens at `/admin`), with a Postgres database.

## Adding a story

1. Go to `/admin` and choose **Articles**, then **Create New**.
2. Paste the headline, link, a short description, the publication and the date.
3. Choose one or more categories, and a location if it should appear on the map.
4. Add a picture, or paste the address of the publisher's picture.
5. Tick **Feature on the homepage** if it should appear there, then choose **Publish changes**.

Reels go in **Social media** and television or YouTube clips in **TV & video**. The biography, contact details and book section are under **Pages**.

## Running it on a computer

You need Node.js 22 or later and Postgres.

```bash
npm install
cp .env.example .env   # then fill in DATABASE_URL, PAYLOAD_SECRET, ADMIN_EMAIL and ADMIN_PASSWORD
npm run payload migrate
npm run seed
npm run dev
```

- `npm test` runs the tests, and `npm run lint` checks types.
- After changing a collection or global, run `npm run generate` and `npm run payload migrate:create`, and commit the result.

## Going live

The site needs a server and a database, so GitHub Pages can't host it. On Vercel:

1. Import the repository as a project.
2. Connect a Postgres database (such as Neon) and a public Blob store for pictures. These set `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN`.
3. Set `PAYLOAD_SECRET` and `NEXT_PUBLIC_SITE_URL`. See `.env.example`.
4. Put the production `DATABASE_URL` and `PAYLOAD_SECRET` in a local `.env`, then run `npm run payload migrate` and `npm run seed`. This creates the first editor. For safety, the live site refuses to create it.
5. Deploy, check the preview, then point the domain at Vercel. Turn on Web Analytics in the project.

Give preview deployments their own database: building runs database migrations.

The site doesn't send email, so it can't send password resets. Add a second editor under **Editors**; either one can then change the other's password.
