# Happy Faced Guy's Server Wiki

Express, EJS, and TypeScript site for the Minecraft server, with MongoDB Atlas
storage for server information, wiki articles, and admin sessions.

## Setup

1. Create a MongoDB Atlas database user and allow this app's host in Atlas
   Network Access.
2. Merge the values in `.env.example` into your local `.env`, then set
   `MONGODB_URI`, `MONGODB_DB`, `ADMIN_PASSWORD`, and a unique `SESSION_SECRET`
   of at least 32 characters. Keep `.env` private. URL-encode special
   characters in the Atlas username or password.
3. Install dependencies with `npm install`.
4. Start the development server with `npm run dev`.

The app creates the `articles` and `server_info` collections when first used;
the session collection is created when a session is stored. Initial server
details are seeded from the `SERVER_*` environment variables; after that, edit
them in the admin panel.

## Pages

- `/` — public home page
- `/serverinfo` — editable connection details
- `/wiki` and `/wiki/:slug` — article list and article pages
- `/admin/login` — password sign-in
- `/admin/panel` — article and server-info management
- `/api/serverinfo` — server details as JSON

Article text is stored as plain text and HTML-escaped when displayed.
