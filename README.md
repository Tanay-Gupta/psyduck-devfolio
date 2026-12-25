# Manga devfolio

A portfolio template that looks like a manga magazine. Your name is the masthead, your projects are comic panels, your jobs are volumes on a shelf, and a rubber duck in a headband watches your cursor.

You fill it in through a visual editor. No code needed unless you want to.

![The cover](docs/cover.webp)

| Projects | Studio | Phone |
| --- | --- | --- |
| ![Project panels](docs/work.webp) | ![The Studio editor](docs/studio.webp) | ![On a phone](docs/phone.webp) |

> Reva Kulkarni isn't real. Neither are her jobs, her apps or her numbers. She's there so you can see the template with something in it.

## Contents

- [Start here](#start-here)
- [Make it yours](#make-it-yours)
- [Put it online](#put-it-online)
- [The content file](#the-content-file)
- [Pictures](#pictures)
- [Contact form](#contact-form)
- [Colours and the mascot](#colours-and-the-mascot)
- [What gets made for you](#what-gets-made-for-you)
- [Changing the code](#changing-the-code)
- [Questions](#questions)

## Start here

You need [Node.js](https://nodejs.org) 20.19 or newer.

```bash
git clone https://github.com/Tanay-Gupta/psyduck-devfolio.git my-portfolio
cd my-portfolio
npm install
npm run studio
```

Your browser opens the Studio. Change the name, watch the cover change, press **Save**.

## Make it yours

### With the Studio

`npm run studio` opens the editor at `http://localhost:5173/studio`. Fields are on the left, your real site is on the right.

- **Save** (or Ctrl/Cmd + S) writes to `content/site.json`. That file is your whole site, so commit it.
- Drop a picture on any picture field and it's copied into `public/images/uploads`.
- Projects, jobs, skills and links can be added, reordered and deleted.
- Undo works. If you close the tab by accident, your unsaved changes are still there when you come back.
- Switch between computer, tablet and phone above the preview.

The Studio only runs on your own computer. It isn't part of the site you publish.

### By hand

Open `content/site.json` in your code editor. VS Code will autocomplete it and explain each field, because of `content/schema.json`.

Run `npm run check` whenever you like. It tells you what's missing in plain words:

```
Fix this  work.projects[1].cover
  Can't find public/images/projects/halt.webp.
```

### Before you publish

- [ ] Your name, role, email and one line on the cover
- [ ] Your picture, or remove the About section
- [ ] At least two projects, each with a screenshot
- [ ] Your links (the samples go to the GitHub and LinkedIn front pages)
- [ ] Search title and description, under **Search and sharing**
- [ ] A form address, if you want messages without the visitor's email app opening

## Put it online

Push your copy to GitHub, then pick one.

**Vercel.** Import the repository and press Deploy. Everything is detected, including your web address.

**Netlify or Cloudflare Pages.** Build command `npm run build`, output folder `dist`.

**GitHub Pages or anywhere else.** Run `npm run build` and upload the `dist` folder. Set your address first, in the Studio or as a `SITE_URL` variable, so the sitemap and share links are right. The site expects to live at the root of a domain, not in a subfolder.

Once it's live, add your address in [Google Search Console](https://search.google.com/search-console) and submit `/sitemap.xml`.

## The content file

| Section | What's in it |
| --- | --- |
| `person` | Name, role, email, picture, links, résumé PDF |
| `hero` | The line on the cover and the two buttons |
| `mascot` | The duck's name and what it says when pressed |
| `work` | Your projects and the story behind each one |
| `about` | A few paragraphs and some small facts |
| `experience` | Jobs, newest first, and education |
| `toolbox` | Skills, grouped by how often you use them |
| `contact` | Heading, text and where the form sends to |
| `theme` | Colours, sound, Japanese sound effects |
| `site` | Web address, search title and description, AI crawlers |
| `footer` | Last words, and the credit line |

A project looks like this:

```json
{
  "slug": "halt",
  "title": "Halt",
  "summary": "Tells you when the train will really arrive.",
  "year": "2023",
  "role": "Side project",
  "stack": ["Flutter", "Go"],
  "cover": "/images/projects/halt.webp",
  "coverAlt": "Halt showing a train four minutes away",
  "frame": "phone",
  "color": "#1FA8F2",
  "sfx": "ガタンゴトン",
  "link": "https://halt.example.com",
  "repo": "",
  "story": [{ "heading": "The problem", "text": "First paragraph.\n\nSecond one.", "image": "", "imageAlt": "" }],
  "results": ["About 2,000 people use it"]
}
```

- `slug` becomes the address: `/work/halt/`.
- `frame` is `phone`, `browser` or `plain`.
- `color` fills the panel. Text on it turns black or white, whichever is easier to read.
- `sfx` is the katakana sound effect. The Studio lists the ones that are included. Leave it empty for none.

**A tip on writing.** Say what was annoying, what you tried first and what changed. Two honest paragraphs beat ten bullet points.

## Pictures

Put them in `public/images`, or drop them into the Studio. Use the biggest version you have. Smaller copies are made for phones when the site is built.

**Your portrait** can be turned into manga. Choose **Ink it** as the picture style, and your photo is redrawn with brush lines, screentone and solid blacks. It works best with light from one side and a plain background. You can also leave the photo as it is.

**Screenshots** look best at 390 × 844 for phones and around 16:10 for browsers. Don't add a device frame, the template draws one.

## Contact form

Out of the box, the form opens the visitor's email app with the message filled in. To get messages directly:

1. Make a form at [Formspree](https://formspree.io) or a similar service that accepts normal form posts.
2. Paste its address into **Contact → Form address**.

The fields sent are `name`, `email` and `message`. A hidden field catches simple bots.

## Colours and the mascot

There are six colour sets: Yuzu, Ramune, Sakura, Matcha, Akabeni and Sumi. To add your own, copy one in `src/lib/presets.js`, and it appears in the Studio.

**Tofu**, the duck, is an original character made for this template, so you're free to publish it. Developers have explained bugs to rubber ducks for years. This one asks questions back.

You can rename it, rewrite its lines, hide it, or replace it with a picture of your own (**Mascot → Use your own art**). Please only use art you have the rights to. The first version of this site used Pokémon artwork, and that isn't something a template can hand out.

## What gets made for you

`npm run build` creates all of this from your content, so it never goes out of date:

| File | What it's for |
| --- | --- |
| Every page as plain HTML | Search engines and slow phones get the text without running JavaScript |
| `/work/…/` | A page for each project |
| `/resume/` | A résumé that prints cleanly or saves as a PDF. Add your own PDF to replace the button |
| `/sitemap.xml`, `/robots.txt` | For search engines |
| `/llms.txt`, `/llms-full.txt` | Your site as plain text, for AI assistants |
| `/og.png`, `/og/….png` | The picture shown when someone shares a link, one per project |
| `/favicon.svg` and icons | In your colours |
| `/contact.vcf` | "Save contact" in the footer |
| `/manifest.webmanifest`, `/humans.txt`, `/.well-known/security.txt` | The small files browsers and people look for |
| Structured data | Tells Google who you are and what you've made |
| `404.html` | The duck looked everywhere |

If you'd rather AI companies didn't read your site, turn off **Let AI assistants read the site**. That removes the `llms` files and asks their crawlers to stay away. Polite ones will.

## Changing the code

React and Vite, with plain CSS. No UI library.

```
content/site.json      everything you write
public/                pictures, fonts, the duck
src/
  pages/               Home, Project, Resume, Missing (404)
  sections/            Hero, Work, About, Experience, Toolbox, Contact
  components/          menu, balloons, focus lines, screentone, device frames
  duck/                the 3D scene and the shaders that ink it
  studio/              the editor
  lib/                 fields, colours, motion, sound
  styles/              base, parts, sections, pages
tools/                 build, search files, share images, photo inking
```

- **Reorder or remove sections:** edit the list in `src/pages/Home.jsx`.
- **Add a field:** describe it once in `src/lib/fields.js`. The Studio, `npm run check` and autocomplete all pick it up.
- **Change the motion:** `src/lib/motion.jsx` and the top of `src/styles/base.css`.

| Command | What it does |
| --- | --- |
| `npm run dev` | Runs the site while you work |
| `npm run studio` | The same, and opens the Studio |
| `npm run check` | Looks for mistakes in your content |
| `npm run build` | Makes the finished site in `dist` |
| `npm run preview` | Shows the finished site |
| `npm run lint` | Checks the code |

### Built to be light

A first visit on a phone is under 200 KB. The 3D duck loads after everything else, and on phones only once someone touches the page. Until then you see a drawing of it. People who ask their device for less motion get a still page, and everything works with a keyboard.

## Questions

**Can I use this for my own site, or a client's?** Yes. It's MIT licensed. The credit in the footer is nice but optional, and there's a switch for it.

**Can visitors edit my site through the Studio?** No. It isn't in the published site. If you want a playground version, build with `VITE_STUDIO=true`. People can try it and export a file, but nothing they do touches your site.

**My name isn't in the Latin alphabet.** It'll work, but the browser will pick a font for it and the size won't be exact. For a good fit, add a font in `src/styles/base.css`.

**How do I turn the sound off?** There's a button in the menu for visitors. To remove it for everyone, turn off sounds under **Look**. Nothing ever plays unless someone presses something.

## Credits

Made by [Tanay Gupta](https://github.com/Tanay-Gupta). [LinkedIn](https://www.linkedin.com/in/tanay-gupta/).

Lettering is [Dela Gothic One](https://github.com/syakuzen/DelaGothic) and Shippori Antique, both under the SIL Open Font License. 3D by [three.js](https://threejs.org), smooth scrolling by [Lenis](https://github.com/darkroomengineering/lenis).

Code is under the [MIT License](LICENSE).
