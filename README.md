# Table Topic Time

A React app for running Table Topics sessions. Speakers pick a topic, the question is revealed, and each topic is marked as answered after it is picked.

## Requirements

- **Node.js 20.19+ or 22.12+.** Check your version with `node -v`. If it is older, install the current LTS from https://nodejs.org.

## Easiest way to start (Windows)

Double-click **`Start Quiz.bat`**. It checks Node.js, installs everything the first time, starts the app and opens it in admin mode. Keep the black window open while you use the app; close it to stop.

## Run it on your computer

```bash
npm install
npm run dev
```

Then open http://localhost:5173 in your browser.

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app locally with live reload |
| `npm run build` | Builds the production version into `dist/` |
| `npm run preview` | Serves the built `dist/` folder locally |

## Public view and admin view

| | Public (`/`) | Admin (`/?admin=true`) |
|---|---|---|
| Edit topics in the app | — | ✅ |
| Pick topics and read questions | ✅ | ✅ |
| "✓ Answered" tags on the home screen | ✅ | ✅ |
| Theme menu | — | ✅ |
| Speaker name box | — | ✅ |
| Timer (⏱ icon or **T** key) | — | ✅ |
| "Saved as answered" label | — | ✅ |
| Reset / Start again | — | ✅ |
| Speaker and Time columns on the Thank You screen | — | ✅ |

- **Admin address:** `http://localhost:5173/?admin=true`, or `https://your-site.vercel.app/?admin=true` once deployed.
- **Leave admin mode:** click **Exit admin** on the home screen.

> ⚠️ Admin mode is a front-end switch, not a login. Anyone who knows `?admin=true` can open it. Don't share the admin address with the audience.

## Running a session

1. **Open the admin address** on the presenter's laptop and choose the theme from the menu at the top right.
2. **The speaker picks a topic.** Click it to show the question. The topic is saved as answered straight away.
3. **Optional:** type the speaker's name, then press **T** (or click ⏱) to show the timer and click **Start timer**.
   - The timer turns green at 1:00, yellow at 1:30 and red at 2:00.
   - It keeps running if you hide it. Click **Stop** when the speaker finishes to save their time.
4. **Click Back to topics.** That topic now shows as greyed out with "✓ Answered".
5. **When every topic is done,** the Thank You screen shows a summary.
6. **To run the theme again,** click **Reset** (or **Start again**), then **Yes, clear all**.

## Editing questions in the app (no code)

In admin mode, click **✎ Edit topics** on the home screen. You can change the title, timer colours, themes and topics, add pictures and reorder topics, then click **Save changes**.

- Edits are saved in **this browser only** and override `src/data/questions.json`.
- **Download backup file** / **Load backup file…** move edits to another computer.
- **Restore original topics** goes back to `questions.json`.
- To make edits the default for everyone (e.g. the Vercel site), download a backup file and replace `src/data/questions.json` with it, then redeploy.

## Editing questions in the file

All questions are in **`src/data/questions.json`**.

```json
{
  "title": "TABLE TOPIC TIME!!!",
  "defaultTheme": "behind-the-background",
  "timer": { "green": 60, "yellow": 90, "red": 120 },
  "themes": [
    {
      "id": "behind-the-background",
      "name": "Behind the Background",
      "subtitle": "Everything has a hidden side. Pick one and find out what's behind it;",
      "questions": [
        {
          "id": "iceberg",
          "name": "Iceberg",
          "icon": "🧊",
          "color": "#2f7fb5",
          "tagline": "Most of it stays below the surface",
          "question": "What is something you work hard at that people don't notice?",
          "image": ""
        }
      ]
    }
  ]
}
```

### Overall settings

| Field | Meaning |
|---|---|
| `title` | Heading on the home screen |
| `defaultTheme` | `id` of the theme shown when the app opens |
| `timer` | Seconds at which the timer turns green, yellow and red |

### Theme fields

| Field | Meaning |
|---|---|
| `id` | Unique name with no spaces. Answers are saved under it. |
| `name` | Shown in the theme menu and as "Theme: …" |
| `subtitle` | Line under the theme name |
| `questions` | The list of topics |

### Topic fields

| Field | Required | Meaning |
|---|---|---|
| `id` | ✅ | Unique name within the theme |
| `name` | ✅ | Label for the topic tile |
| `question` | ✅ | The question that is revealed |
| `color` | | Tile colour, as a hex code |
| `icon` | | Emoji shown on the tile. If there is no icon, the name is shown instead. |
| `tagline` | | Hint shown above the question |
| `image` | | Picture used instead of the coloured tile (see below) |

### Adding a new theme

Copy one whole theme block inside `"themes": [ ... ]` and paste it after the others, with a comma between the blocks. Then give it a new `id` and `name` and change the questions. To make it open first, set `defaultTheme` to its `id`.

### Using your own pictures

1. Put the image in **`public/images/`**, for example `public/images/kitkat.png`.
2. In the JSON, set `"image": "/images/kitkat.png"`.

## Where answers are saved

- **In the browser.** Answers are saved in the browser's `localStorage`, separately for each theme, so they survive a page refresh.
- **Not shared between devices.** Use one device, such as the presenter's laptop, for the whole session.
- **Clearing them:** use **Reset** in admin mode, or clear the browser's site data.

## Deploy to Vercel

A `vercel.json` with the build settings is already included.

```bash
npx vercel login
npx vercel --prod
```

Press Enter to accept the default answers. Vercel prints your live address when it finishes:

- **Public:** `https://your-app.vercel.app/`
- **Admin:** `https://your-app.vercel.app/?admin=true`

To publish later changes, run `npx vercel --prod` again.

**Using GitHub instead:** push the folder to a GitHub repository, then choose **Add New → Project** on vercel.com and import it. Vercel detects Vite automatically and redeploys on every push.

## Troubleshooting

| Problem | Fix |
|---|---|
| `Vite requires Node.js version…` or `crypto.hash is not a function` | Update Node.js to 20.19+ or 22.12+ |
| PowerShell says "running scripts is disabled" | Use Command Prompt, or run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` |
| Strange errors after `npm install` | Delete `node_modules` and run `npm install` again |
| A change to `questions.json` doesn't show | Check that the JSON is valid (commas, quotes), then refresh the page |
| A topic shows as answered by mistake | In admin mode, click **Reset** |

## Project structure

```
src/
├── App.jsx                  # Screens, theme selection, admin mode
├── data/questions.json      # ← all themes and questions
├── hooks/
│   ├── useAnswers.js        # Saves answered topics (localStorage)
│   ├── useQuizData.js       # Topics: questions.json or in-app edits (localStorage)
│   └── useAdmin.js          # Reads ?admin=true from the address
├── components/
│   ├── Dashboard.jsx        # Home screen with topic tiles
│   ├── Question.jsx         # Question screen, speaker box, timer
│   ├── Editor.jsx           # Admin "Edit topics" screen
│   ├── ThankYou.jsx         # Summary when all topics are done
│   └── ConfirmButton.jsx    # "Yes, clear all / Cancel" confirmation
└── index.css                # Styles
```
