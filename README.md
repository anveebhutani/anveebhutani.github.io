# anveebhutani.com

Anvee Bhutani's website: a searchable archive of published stories, a reporting map, and video and social clips.

It's a set of plain files built with Next.js and hosted on GitHub Pages. There's no server or database: every story, video and page text is a small file in the `content` folder.

## Editing the site

1. Sign in at [app.pagescms.org](https://app.pagescms.org) with GitHub and open this repository. The first time, the repository's owner has to install the Pages CMS app on it.
2. To add a story, choose **Stories**, then **Add a story**. Fill in the form and save.
3. The change is live a few minutes later.

- Every Monday, the **Find new stories** workflow searches Google News for Anvee's name and saves likely matches as hidden stories. In **Stories**, open the ones where **published** is off. If the story is Anvee's, paste the original link, choose a subject and turn on **Show on the site**. Leave the rest hidden: a deleted one can come back the next week.
- A story's publication, subjects and places come from **Lists used by stories**. Add a new one there first.
- Turn off **Show on the site** to hide a story. This repository is public, so hidden stories can still be read on GitHub.
- Reels go in **Social media**, and television or YouTube clips in **TV & video**.
- If a change doesn't appear, open the **Actions** tab on GitHub. A failed run names the file and what's wrong with it. The live site stays as it was until it's fixed.

You can also edit the files in `content` directly on GitHub.

## Seeing it on your computer

You need [Node.js](https://nodejs.org) 22 or later. In this folder, run:

```bash
npm install
```

```bash
npm run dev
```

Then open http://localhost:3000. Press Ctrl+C in the terminal to stop.

`npm test` checks the content and code, `npm run lint` checks types, and `npm run build` makes the finished site in the `out` folder.

## Going live

1. In the repository's **Settings → Pages**, change **Source** to **GitHub Actions**. Do this before merging, and check that the custom domain is still `anveebhutani.com`.
2. Merge into `main`. The **Publish site** workflow builds the site and puts it online. The same happens after every later change. **Find new stories** also starts working once it's on `main`; to run it straight away, open it in the **Actions** tab and choose **Run workflow**. GitHub switches off weekly workflows in a repository that has had no activity for 60 days, and emails its owner. The same tab turns it back on.
