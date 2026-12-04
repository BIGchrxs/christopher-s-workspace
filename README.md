# Christopher's Workshop

Portfolio of Christopher Graham, Full-Stack Technical Solutions Architect at Inhouse and Founder & MD of Nimbrial.

The site is a hand-built **isometric pixel-art workshop**: a dark, ambient wooden room with fairy lights, a tool
pegboard, corkboard, modern desk setup, a floor-standing desk lamp, a Claude figurine and a small bonsai on the black cabinet. Scroll down from the welcome page to reveal the room. The whole
portfolio lives inside the **retro computer**: click it and it boots ChrisOS.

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
| Lamp (pull chord) | Lights on/off: the room and the OS switch theme |
| Filing cabinet | Projects |
| Pegboard | My stack |
| IDA blueprint on the bench | Flagship build |
| Framed prints | Timeline |
| "Let's build" sign | Contact |
| Nimbrial poster | About |
| Server rack | System monitor |
| Toolbox | Terminal |
| Sakura bonsai | Petal burst |
| Duotone kiteboard | Hobbies and interests |

Open Pip for accessible shortcuts to room objects and apps. Drag Pip or use the arrow keys while Pip is focused to move the guide.

## ChrisOS

Draggable windows, desktop icons, a ChrisOS menu (lights, close all, shut down), a Nimbrial website shortcut and the Pip assistant, and apps: README, Projects (all 10
projects, each opens a card with links), IDA blueprint, Tool wall, About, Corkboard, Contact (opens your mail app
with the message), a working Terminal (`help`, `ls`, `cat 3`, `open ida`, `stack`, `lights`) and a live Monitor.
Night mode uses the blue error-dialog look; lights-on mode uses the one-bit grey desktop.

## How the pixel art works

Nothing is an image file. `lib/pixel/raster.ts` is a tiny indexed-colour rasteriser (isometric boxes, wall and
floor quads, Bresenham lines, a 3x5 pixel font) that draws into a 400x260 buffer. `lib/pixel/room.ts` draws the
room; `lib/pixel/palette.ts` holds a night and a lamp-on colour for every palette index. `RoomCanvas.tsx` composites
each frame with baked light pools (ordered dither), animates the screen, LEDs, fairy lights, steam and petals, and
outlines whatever you hover. The canvas is scaled by whole numbers so every pixel stays square.

## Editing

- Text and projects: `lib/content.ts`
- Room art: `lib/pixel/room.ts` (each object is a small function)
- What clicking an object does: `OBJECTS` in `components/room/RoomCanvas.tsx`
- OS apps: `components/os/apps.tsx`, icons: `components/os/icons.tsx`
