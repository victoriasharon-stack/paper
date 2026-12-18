# Paper To-Do

A hand-drawn, notepad-style to-do app for my Mac.

- Tasks I don't finish roll over to the next day (red "2D LATE" tag)
- Daily habits (shower, read Bible) that never roll over
- Calendar view: missed days get a red X, perfect days get a check
- Everything is saved on my own Mac. No accounts, no servers.
- **Quick add:** press Control + Option + Space anywhere, type (or press fn fn and speak) and hit Enter. "tomorrow call mom" files it for tomorrow.
- **Menu bar icon** with the number of things left today (also: open notepad, mini widget, open at login, quit)
- **Mini widget:** a small always-on-top copy of the notepad (menu bar > Mini widget)
- **Opens at login** quietly in the background (toggle it in the menu bar icon)
- Closing the window keeps the app running in the menu bar. Quit from the menu bar icon.

## Run it

    npm install
    npm start

## Build the Mac app (.dmg)

    npm run dist

The installer appears in `dist/`. Open the .dmg and drag Paper To-Do into Applications.

The app isn't code-signed, so the first time: right-click it, choose Open, then Open again.

## Build without installing anything

On GitHub, go to **Actions > Build Mac app > Run workflow**. When it finishes,
download the `.dmg` from the run's Artifacts.
