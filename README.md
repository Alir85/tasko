# Tasko

Tasko is a to-do list based on the Eisenhower matrix. Tasks are sorted into four boxes by how urgent and how important they are:

| Box | Meaning |
|---|---|
| **Do First** | Urgent and important |
| **Schedule** | Not urgent, but important |
| **Delegate** | Urgent, but not important |
| **Eliminate** | Not urgent and not important |

Tasko runs entirely in your browser. Your tasks are saved on your own PC and are never sent anywhere.

**Use it here:** <https://alir85.github.io/tasko/>

## Features

- **Unlimited rows:** add as many tasks as you need to each box.
- **Due dates and reminders:** give a task a date and time. When it's due, the screen flashes, the window title alternates, and a Windows popup appears.
- **Snooze:** put off a reminder for 10 minutes from the alert banner.
- **Overdue highlight:** the date turns red once a task is past due.
- **Status:** Not started, In progress, Blocked, Waiting, On hold or Done. Ticking the checkbox sets the status to Done.
- **Sorted by due time:** within each box, the soonest tasks come first, then tasks with no date, then Done tasks.
- **Drag and drop:** move a task to another box using the ⠿ handle.
- **Notes:** click 📝 on a task to add details.
- **Clear completed:** delete all Done tasks in one go.
- **Export and Import:** back up your tasks to a file and restore them.

## Getting started

1. Open <https://alir85.github.io/tasko/> in **Chrome** or **Edge**.
2. Click the install icon at the right end of the address bar, so Tasko opens in its own window with its own icon.
3. Click **Enable popup notifications** and choose **Allow**.

Firefox can run Tasko, but it can't install it as an app.

### If popups don't appear

Open Windows **Settings > System > Notifications** and check that:

- **Notifications** is on.
- **Do not disturb** (Focus assist on Windows 10) is off.
- Your browser is switched on in the list of apps.

## Using Tasko

| To... | Do this |
|---|---|
| Add a task | Click **+ Add row** in a box |
| Add another task straight after one | Press **Enter** while typing in a task |
| Set a reminder | Pick a date and time in the task's date field |
| Change status | Use the coloured dropdown |
| Finish a task | Tick the checkbox |
| Move a task to another box | Drag it by the ⠿ handle (appears on hover) |
| Add notes | Click 📝 |
| Delete a task | Click ✕ (appears on hover) |
| Remove all finished tasks | Click **Clear completed** (this can't be undone) |

Reminders only fire while Tasko is open. You can keep it minimised.

## Your data

- Tasks are stored in your browser's local storage, on your PC only.
- Each browser and each address keeps its own separate list. The hosted version and a locally run copy don't share tasks.
- Clearing your browser's site data deletes your tasks. Use **Export** regularly to keep a backup file, and **Import** to restore it or move tasks to another browser or PC.
- Import replaces your current tasks, and asks you to confirm first.

## Running it locally (optional)

You don't need this to use Tasko. It's for running your own copy without the internet.

Tasko must be served over `http://`, not opened as a file, or Chrome won't remember the notification permission. `server.py` is a small web server that only accepts connections from your own PC.

Requires Python 3.

```powershell
python server.py
```

Then open <http://127.0.0.1:8765/>.

To start the server automatically when you log in, create a scheduled task. Replace the path with wherever `server.py` is saved on your PC:

```powershell
$action   = New-ScheduledTaskAction -Execute "C:\Python314\pythonw.exe" -Argument '"C:\path\to\tasko\server.py"'
$trigger  = New-ScheduledTaskTrigger -AtLogOn -User $env:USERNAME
$settings = New-ScheduledTaskSettingsSet -ExecutionTimeLimit 0 -AllowStartIfOnBatteries -DontStopIfGoingOnBatteries
Register-ScheduledTask -TaskName "Tasko server" -Action $action -Trigger $trigger -Settings $settings
```

`pythonw.exe` runs the server without a window.

## Project files

| File | Purpose |
|---|---|
| `index.html` | Page layout: header and the four boxes |
| `style.css` | Dark theme and all styling |
| `app.js` | Tasks, saving, reminders and all other behaviour |
| `manifest.json` | Lets browsers install Tasko as an app |
| `icon.svg` | App icon |
| `fonts/` | Rubik Dirt font for the title, and its licence |
| `server.py` | Local web server (only needed for running locally) |

There's no build step. Edit the files and refresh the page.

## Updating the hosted version

Tasko is hosted on GitHub Pages from the `main` branch. To publish a change, upload the edited files to the repository from **File Explorer**. Dragging files from an editor or browser can upload `.url` shortcuts instead of the real files. The site updates within a minute or two.

## Credits

The title font is [Rubik Dirt](https://fonts.google.com/specimen/Rubik+Dirt), used under the SIL Open Font License. See `fonts/OFL.txt`.
