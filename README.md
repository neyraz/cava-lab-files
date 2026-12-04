<p align="center"><img src="icons/logo.png" width="260" alt="Cava Lab logo"></p>

# Cava Lab files

A browser app for exploring the Cava Lab **LAB FILES** spreadsheets: the strain, plasmid, primer and PG collections, sequencing, ordering, the logbook and more.

- Coloured **vertical tabs** for every file, with **sub-tabs** for each sheet inside it
- A **search box in every tab**, plus a **universal search** on the home page that looks through every file at once
- Click any row to see **all of its details**, jump to it in its tab (📍 *Show in tab*), or open that exact row in Google Sheets
- **My strains** on the home page
- **Light and dark mode**
- **One-click Refresh** that downloads only the files that changed since last time
- Works **offline** after the first refresh, and can be **installed** as a desktop app

**No lab data is stored in this repository.** The app downloads the data from Google Drive through a small private "bridge" script, and keeps it only in the browser on your own computer.

---

## How it works

```
 [Refresh button] ──► Google Apps Script bridge (in your Google account, password-protected)
                          └─► reads the spreadsheets in the LAB FILES folder
                 ◄── data ──┘
 saved in this browser (IndexedDB) ──► shown in the app, searchable, works offline
```

---

## Setup (once, about 15 minutes)

### Part 1: Create the bridge script (in Google)

1. Sign in to Google with the account that can open the **LAB FILES** folder.
   Open the folder link once in this browser so the account has "seen" it.
2. Go to **https://script.google.com** and click **New project**.
3. Delete everything in the editor, then paste the contents of [`bridge/Code.gs`](bridge/Code.gs).
4. At the top, fill in the two lines:
   - `FOLDER_ID`: the long code after `/folders/` in the LAB FILES web address (stop before any `?`).
   - `SECRET`: a password you make up, for example `pg-sacculus-2026`.
5. Click the project name ("Untitled project") and rename it to **Cava Lab files bridge**. Click 💾 **Save**.
6. In the function menu next to **Run**, choose `testBridge`, then click **▶ Run**.
   - Google will ask for permission. Click **Review permissions**, choose your account, then
     **Advanced → Go to Cava Lab files bridge (unsafe) → Allow**.
     *(The "unsafe" warning appears for every personal script that Google hasn't reviewed. This script is yours and only reads files.)*
   - The **Execution log** should list the spreadsheets it found.
7. Click **Deploy → New deployment**. Click the ⚙️ gear next to "Select type" and choose **Web app**.
   - Description: `v1`
   - Execute as: **Me**
   - Who has access: **Anyone**
   - Click **Deploy**, then **copy the Web app URL** (it ends in `/exec`).

> "Anyone" means anyone who has **both** the web address **and** the password. Without the password the bridge returns nothing. Keep the address and the password private, and **never upload your filled-in `Code.gs` to GitHub**.

### Part 2: Put the app on GitHub Pages

1. On GitHub, create a new **public** repository, for example `cava-lab-files`.
2. Click **Add file → Upload files** and upload everything from this folder, keeping the `icons` folder:
   `index.html`, `manifest.webmanifest`, `sw.js`, `README.md`, `icons/…`, `bridge/Code.gs` *(the empty template, not your filled-in copy)*.
3. Go to **Settings → Pages**. Under *Build and deployment*, choose **Deploy from a branch**, then **main** and **/(root)**, and click **Save**.
4. After a minute or two, the app is live at `https://<your-github-username>.github.io/cava-lab-files/`.

### Part 3: Connect and install the app

1. Open the GitHub Pages address in **Chrome** or **Edge**.
2. Click ⚙️ **Settings**, paste the **Web app URL** and your **password**, then click **Test connection**.
   You should see "✓ Connected … 28 spreadsheets found."
3. Click **Save**. The first refresh starts automatically and takes about half a minute.
4. To install it as a desktop app:
   - **Edge**: `⋯` menu → **Apps → Install this site as an app**
   - **Chrome**: the install icon at the right end of the address bar (or `⋮` → **Cast, save and share → Install page as app**)

   It then opens in its own window from the Start menu, like any other program.

---

## Everyday use

| To… | Do this |
|---|---|
| Get the latest data | Click **Refresh**. Only files that changed are downloaded again. |
| Search everything | Type in the big box on the **Home** page, or press `/` |
| Search one file | Open it on the left and use its search box. Each sub-tab shows how many rows match. |
| See a row in full | Click it. A panel opens with every column. |
| Find where a row lives | In that panel: **📍 Show in tab**, or **↗ Open this row in Google Sheets** |
| Sort a table | Click a column heading (click again to reverse, a third time to reset) |
| Save a table | **⬇ CSV** downloads the rows currently shown (after search and sort) |
| Change "My strains" | ⚙️ Settings → tab name (default `Neeraj`) |
| Dark mode | Click the 🌙 / ☀️ button |

**Search tips**
- Several words narrow the search: `pBAD33 cholerae` finds rows that contain both words.
- Use quotes for an exact phrase: `"wt 1.1"`.
- Δ and ∆ count as the letter d, so `dldtA` also finds `ΔldtA` and `∆ldtA`.
- Rows where a cell matches exactly (for example `FC12`) are listed before partial matches (`FC120`, `FC1234`…).

New files added to the LAB FILES folder, and new tabs (such as next year's sheets), appear automatically after the next **Refresh**.

---

## Maintenance

- **Change the password:** edit `SECRET` in the Apps Script editor and save. Then **Deploy → Manage deployments → ✏️ Edit → Version: New version → Deploy** (the web address stays the same). Finally, update the password in the app's Settings.
- **Update the app:** upload the new `index.html` to GitHub. The installed app picks it up the next time it opens online.
- **Start fresh:** ⚙️ Settings → **Clear saved data**, then **Refresh**. **Full reload** downloads every file again, even unchanged ones.

## Troubleshooting

| Message | Fix |
|---|---|
| "Sent back a web page instead of data" | The deployment must use *Execute as: **Me*** and *Who has access: **Anyone***. Deploy a new version if you changed it. |
| "Wrong password" | The password in Settings must match `SECRET` in `Code.gs` exactly. |
| "Access denied" / "No item with the given ID" | `FOLDER_ID` is wrong, or the Google account running the script can't open the folder. Open the folder link in that account once, then run `testBridge` again. |
| One file shows an error after Refresh | The other files still update. The home page lists the problem. A very large file can occasionally hit Google's time limit, so try **Refresh** again. |

## Files

| File | What it is |
|---|---|
| `index.html` | The whole app: layout, styles and code, with no external libraries |
| `manifest.webmanifest`, `sw.js` | Make the app installable and let it open offline |
| `icons/` | Logo and app icons |
| `bridge/Code.gs` | Template for the Google Apps Script bridge (fill in your own copy in Google, not here) |
