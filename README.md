# Study Group App

NSSA-383 project, Part 2 · Team Siesta/Tigreshat: Era Saqipi, Dea Lika, Artesa Qela, Sibora Berisha.

Students find, create, join and leave study groups for their courses. Organisers schedule sessions, and every member is notified. The app is built in **plain HTML, CSS and JavaScript**: no frameworks, no libraries, no build step. Data is saved in the browser (`localStorage`), so each of us can log in and see our own groups, sessions and notifications.

## Design patterns

| Pattern | Risk it solves | Classes | Owner |
| --- | --- | --- | --- |
| Simple Factory | Group creation rules get duplicated | `GroupFactory` creates every `StudyGroup` | Dea |
| Observer | `StudyGroup` tied to whoever it notifies | `StudyGroup` (subject), `GroupObserver`, `Student`, `LoggingObserver` | Era |
| Strategy | Browsing turns into a long if/else chain | `GroupFilter`, `CourseFilter`, `HasSpaceFilter`, `DayFilter`, used by `GroupManager.browseGroups()` | Artesa |

Accounts and data saving (`AuthService`, `DataStore`): Sibora.

## How to run it

Browsers do not load JavaScript modules from a double-clicked file, so serve the folder:

- **VS Code:** install the "Live Server" extension, right-click `index.html`, choose "Open with Live Server".
- **Or a terminal** in this folder: `python -m http.server 8000`, then open http://localhost:8000

This only serves the files; it is not part of the app.

## Folders and owners

```text
index.html                          Sibora  Log in / create account
pages/browse.html                   Artesa  Browse groups
pages/my-groups.html                Artesa  My groups
pages/group.html                    Era     Group detail
pages/notifications.html            Era     Notifications
pages/create.html                   Dea     Create a group
css/styles.css                      Dea     Shared styles (colours and fonts from the mockups)
js/ui/sidebar.js                    Dea     Sidebar on every page
js/ui/<page>.js                     the owner of that page
js/controller/AppController.js      Dea     The only class the pages talk to
js/services/GroupFactory.js         Dea     Simple Factory
js/services/GroupManager.js         Dea (create, find, join, leave, add session) · Artesa (browseGroups, getMyGroups)
js/services/AuthService.js          Sibora  Register, login, logout, password hashing
js/domain/Course.js                 Dea
js/domain/StudyGroup.js             Era     Observer subject and the group rules
js/domain/StudySession.js           Era
js/domain/Student.js                Era (update, notifications) · Sibora (account fields)
js/observers/GroupObserver.js       Era
js/observers/LoggingObserver.js     Era
js/filters/*.js                     Artesa  Strategy
js/data/DataStore.js                Sibora  Save and load (localStorage)
js/data/demoData.js                 Artesa  Demo accounts, groups, sessions, notifications
```

Every class already exists as a stub with the agreed method names. A method that is not written yet throws `Not implemented yet: Class.method (Owner)`, so you can see at once what is missing and whose it is.

## Rules we agreed

- **Pure JavaScript.** ES modules (`<script type="module">`), no frameworks or libraries.
- **Pages only talk to `AppController`.** The code in `domain/`, `services/`, `filters/` and `observers/` never touches the page or the browser's storage; only `ui/`, `AppController` and `DataStore` do.
- **Interfaces:** JavaScript has none. `GroupObserver` and `GroupFilter` are base classes whose method throws; concrete classes `extends` them.
- **Private members:** `#` fields and methods (`#closed`, `#notifyObservers()`).
- **Only the factory creates groups:** `StudyGroup`'s constructor needs `FACTORY_KEY`, which only `GroupFactory.js` imports. Groups loaded from storage also go through the factory (`restore()`).
- **Errors:** throw an `Error` with a clear message ("Group is full"). The page catches it and shows it in the orange message box from the mockups.
- **Passwords:** hashed with Web Crypto (PBKDF2) and a random salt per student. Never store the password.
- **Look:** Inter for text, Space Grotesk for headings, blue `#3B4FE0` as the one accent. The tokens are in `css/styles.css`.

## Git

- Commit from your own account, small commits with clear messages, at least once on every day you work.
- One branch per slice: `factory`, `observer`, `strategy`, `accounts-data`. Merge into `main` through a pull request that one teammate approves.
- Never squash, force-push or rewrite history.

## Demo accounts

All passwords are `demo1234`.

| Account | Email |
| --- | --- |
| Era Saqipi | `era@studygroups.test` |
| Dea Lika | `dea@studygroups.test` |
| Artesa Qela | `artesa@studygroups.test` |
| Sibora Berisha | `sibora@studygroups.test` |

"Reset demo data" under the sidebar restores them before a demo.

## Saved data format

_Sibora fills this in: the JSON stored under the `localStorage` key `studygroups-v1`. Artesa writes the demo data in the same format._
