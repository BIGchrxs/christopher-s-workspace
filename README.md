# Christopher's Workshop

Portfolio of Christopher Graham, Full-Stack Technical Solutions Architect at Inhouse and Founder & MD of Nimbrial.

The site is a hand-built **isometric pixel-art workshop**: a dark, ambient wooden room with fairy lights, a tool
pegboard, corkboard, a modern desk setup, a floor-standing desk lamp, a Claude figurine, and a small bonsai on
the black cabinet. Take the keys from Pip on the welcome screen to reveal the room. Click the **monitor** to open ChrisOS
and explore the portfolio.

## My tech stack

| Area | Technologies |
| --- | --- |
| Languages | C#, Kotlin, Java, TypeScript, JavaScript, Python, Dart, SQL, PL/SQL, Bash, HTML/CSS |
| Frameworks and runtimes | .NET, ASP.NET Core, EF Core, React, Next.js, Node.js / Express, Ktor, Laravel, Android (MVVM, Room) |
| Cloud and DevOps | AWS (including Amazon SES), Vercel, Azure App Service, Docker, Git, GitHub |
| Databases | SQL Server, MySQL, Oracle, SQLite, MongoDB |

This portfolio is built with Next.js, React, TypeScript, Canvas 2D, and Anime.js.

## Run it

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # static export to /out
```

## In the room

| Object | What it does |
| --- | --- |
| Computer | Boots ChrisOS |
| Laptop | Opens or closes the lid |
| Coffee mug | Tumbles off the desk and returns shortly afterward |
| Floor-standing lamp | Switches the room and ChrisOS between light and dark themes |
| Filing cabinet | Projects |
| Pegboard | My stack |
| IDA blueprint on the bench | Flagship build |
| Framed prints | Timeline |
| "Let's build" sign | Contact |
| Nimbrial poster | About |
| Server rack | System monitor |
| Toolbox | Christopher opens a drawer and pulls out a random tool |
| Smart-X sensor bench | Try a simulated sensor reading pipeline |
| Sakura bonsai | Petal burst |
| Blue 2026 Duotone TS Big Air SLS | Opens Hobbies & Interests |
| Christopher | Hover, tap, or press Enter while focused to hear a coding dad joke |

Christopher walks over to interact with room objects. Open Pip for accessible shortcuts or a short conversation. Drag Pip or use the arrow keys while Pip is focused to move the guide.

Use **Room presets** to choose Daylight, Late-night build, or Cape Town rain. Rain sound is opt-in.

## ChrisOS

ChrisOS starts on an empty desktop. Drag window title bars with a mouse or touch. The desktop has app icons, a ChrisOS menu (lights, close all, shut down), a Nimbrial website shortcut and the Pip assistant, and apps: README, Projects (all 10
projects, each opens a card with links), IDA blueprint, Tool wall, About, Corkboard, Contact (opens your mail app
with the message), a working Terminal (`help`, `ls`, `cat 3`, `open ida`, `stack`, `lights`) and a live Monitor.
Play **Flappy Pip** from the desktop, the README, or Pip's guide. Tap, click, or press Space to fly through the workshop shutters and collect sparks. The best score is saved in your browser.

Night mode uses the blue error-dialog look; lights-on mode uses the one-bit grey desktop.

## How the pixel art works

[The rasterizer](lib/pixel/raster.ts) draws the isometric scene into a 400 × 284 indexed-colour buffer.
[The room renderer](components/room/RoomCanvas.tsx) applies day and night lighting, animates the screen,
lights, petals, and walking character, and outlines interactive objects on hover. Pip and the vintage cursors
use PNG assets in [public](public).

## Editing

- Text and projects: `lib/content.ts`
- Room art: `lib/pixel/room.ts` (each object is a small function)
- What clicking an object does: `OBJECTS` in `components/room/RoomCanvas.tsx`
- OS apps: `components/os/apps.tsx`, icons: `components/os/icons.tsx`
