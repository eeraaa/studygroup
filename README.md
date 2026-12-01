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
uml/class-diagram.puml              Class diagram (Part 2)
uml/sequence-1-create-group.puml    Sequence 1: create a study group (Simple Factory)
uml/sequence-2-browse-and-join.puml Sequence 2: browse and join a group (Strategy)
uml/sequence-3-add-session.puml     Sequence 3: organiser adds a session (Observer)
uml/sequence-4-leave-group.puml     Sequence 4: student leaves a group (detach and close)
```

## UML diagrams

The `uml/` folder has the refined Part 2 diagrams as PlantUML source: one class diagram and four sequence diagrams. To view them, open a file in VS Code with the "PlantUML" extension (Alt+D shows the preview), or paste it into https://www.plantuml.com/plantuml.

## Seeing the patterns in the running app

| Pattern | Try this | What you should see |
| --- | --- | --- |
| Simple Factory | Create a group with a name of only spaces, then with a real name | The factory rejects the first ("Enter a group name."); the second opens with you as organiser and first member |
| Observer | Log in as Era in one tab and as Dea in another. Era adds a session to Patterns Exam Prep | Dea's Notifications page shows the new session. The browser console (F12) shows the `LoggingObserver` line |
| Observer (closing) | Log in as Artesa and leave UML Practice Sessions, which she organises | The group closes and disappears from Browse; its members get "UML Practice Sessions was closed" |
| Strategy | On Browse, pick a course and turn on "Only groups with free places" | Only open groups that match both filters are listed |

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
- One branch per slice (`observer`, `factory`, `accounts-data`, `strategy`, `app-controller`, `uml`). Merge into `main` through a pull request that one teammate approves.
- Never squash, force-push or rewrite history.

## Demo accounts

All passwords are `demo1234`.

| Account | Email |
| --- | --- |
| Era Saqipi | `era@studygroups.test` |
| Dea Lika | `dea@studygroups.test` |
| Artesa Qela | `artesa@studygroups.test` |
| Sibora Berisha | `sibora@studygroups.test` |

Each browser tab remembers its own login, so you can be two students at once by using two tabs. "Log out" in the sidebar switches account in the same tab, and "Reset demo data" restores the original accounts, groups and notifications before a demo.

## Saved data format

Everything is one JSON object under the `localStorage` key `studygroups-v1`. `DataStore.save()` writes it after every change; `DataStore.load()` reads it when a page opens. `demoData()` returns an object in exactly this format; it is used the first time the app opens, or after "Reset demo data".

```js
{
  version: 1,
  students: [{
    id: 1,                                   // whole number, unique
    name: 'Era Saqipi',
    email: 'era@studygroups.test',           // lower case
    salt: '9f2c…',                           // hex, from AuthService.newSalt()
    passwordHash: '3a7b…',                   // hex, from AuthService.hashPassword(password, salt)
    notifications: [{ groupId: 1, groupName: 'Patterns Exam Prep',
                      message: 'New session on Thu 3 Dec, 14:00 · Library room 2',
                      at: '2026-12-01T09:15:00.000Z', read: false }]
  }],
  courses: [{ code: 'NSSA-383', title: 'Software Design Principles and Patterns' }],
  groups: [{
    id: 1,
    name: 'Patterns Exam Prep',
    courseCode: 'NSSA-383',                  // must match a course
    organiserId: 1,                          // must match a student
    maxMembers: 6,                           // 2 to 12
    memberIds: [1, 2, 3],                    // organiser first; never more than maxMembers
    sessions: [{ start: '2026-12-03T13:00:00.000Z', location: 'Library room 2' }],
    closed: false
  }],
  nextGroupId: 8                             // the ID the next new group gets
}
```

How loading works: students first, then courses, then each group through `GroupFactory.restore()` (which adds the members back and attaches them as observers), then `nextGroupId`. Observers themselves are never saved. Who is logged in is kept separately in `sessionStorage` (`studygroups-current-student`), so two tabs can be two different students.

**How the demo data is built** (`js/data/demoData.js`): every demo password is stored only as a salted PBKDF2 hash made with `AuthService.hashPassword()`, never as `demo1234`. Session times are counted from today, so they always show as upcoming on the day we present.
