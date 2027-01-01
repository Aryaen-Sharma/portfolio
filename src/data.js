export const profile = {
  name: "Aryaen Sharma",
  school: "Mechatronics Engineering, University of Waterloo",
  status: "3rd year, class of 2029",
  intro:
    "I build full-stack apps, test automation and robots. Three software co‑ops so far, and five seasons of competitive VEX robotics before university.",
  open: "Open to Fall 2027 co‑ops",
  email: "aryaen.sharma21@gmail.com",
  github: "https://github.com/Aryaen-Sharma",
  githubHandle: "Aryaen-Sharma",
  linkedin: "https://linkedin.com/in/aryaen-sharma",
  linkedinHandle: "in/aryaen-sharma",
  // Built by tools/site_resumes.py in my resume repo, so don't edit the PDFs here.
  resumes: [
    { label: "Software resume", file: "resume/Aryaen-Sharma-Software-Resume.pdf" },
    { label: "Robotics resume", file: "resume/Aryaen-Sharma-Robotics-Resume.pdf" },
  ],
  next: {
    company: "Super.com",
    role: "Software Engineering Intern, Product (Full Stack)",
    term: "Winter 2027",
  },
};

export const software = [
  {
    slug: "issue-tracker",
    name: "Issue Tracker",
    kind: "Full-stack web app",
    year: "2025",
    size: "wide",
    blurb:
      "A web app for tracking bugs and to-dos. Some issues are locked so only an admin can delete them, and the server enforces it, not just the page.",
    points: [
      "225 pytest tests, plus Playwright E2E tests in a real browser",
      "Every query is scoped to the logged-in user, with a test for it",
      "Status changes update optimistically and roll back if the request fails",
    ],
    stack: ["FastAPI", "React", "MongoDB Atlas", "JWT", "pytest", "Playwright"],
    media: {
      type: "shots",
      main: "media/issue-dashboard.png",
      alt: "media/issue-stats.png",
      video: "media/issue-demo.mp4",
    },
    links: {
      live: "https://issue-tracker-lime-seven.vercel.app",
      code: "https://github.com/Aryaen-Sharma/IssueTracker",
    },
    detail: {
      role: "Solo project",
      intro:
        "Users sign up, manage their own issues, comment on them, and view stats. Some issues are marked protected so only an admin can delete them, enforced in the API rather than just the UI.",
      gallery: [
        { src: "media/issue-detail.png", caption: "Issue detail with comments" },
        { src: "media/issue-stats.png", caption: "Stats page, built on a MongoDB aggregation pipeline" },
      ],
      sections: [
        {
          heading: "How it's built",
          points: [
            "React 19 (Vite) frontend with React Router, Axios and Recharts. FastAPI backend with Pydantic models, MongoDB Atlas through PyMongo",
            "One Axios instance attaches the JWT to every request and sends the user back to login on a 401",
            "Passwords are hashed with bcrypt. Tokens carry the user ID and an is_admin claim and expire after 20 minutes",
            "Frontend and backend deploy as one Vercel project on a shared domain, so production needs no CORS setup",
          ],
        },
        {
          heading: "The permission rule",
          body: [
            "The dashboard disables the delete button for non-admins, but that's only a convenience. The check lives in the API, so calling the endpoint directly still returns a 403.",
            "The is_protected flag is also left out of the update model on purpose. Otherwise a user could PATCH their own issue to unprotect it and then delete it. There's a test for exactly that case.",
          ],
          image: { src: "media/issue-protected.png", caption: "A protected issue as a regular user sees it" },
        },
        {
          heading: "Testing",
          points: [
            "225 pytest tests cover auth, CRUD, pagination, comments, stats, data isolation between users, and the admin rule. They run against a separate test database",
            "Playwright drives a real browser through signup, creating an issue, the protected-delete rule, and the stats page. It starts and stops both servers itself",
          ],
        },
        {
          heading: "Things that went wrong",
          points: [
            "MongoDB Atlas blocks unknown IPs, and Vercel functions don't have static ones, so the cluster has to allow all IPs. It only holds demo data, and I'd fix that properly before using this for anything real",
            "Recharts pushes the bundle past 500 kB. Code-splitting the stats page is the next fix",
          ],
        },
        {
          heading: "What I'd add next",
          points: ["Real user references instead of a free-text assignee field", "Refresh tokens", "Rate limiting on the login endpoint"],
        },
      ],
    },
  },
  {
    slug: "readable",
    name: "ReadAble",
    kind: "Ignition Hacks · Team",
    year: "2024",
    blurb:
      "A reading assistant built at Ignition Hacks. A webcam follows the page, the app reads it aloud and highlights each sentence, and pointing at a word pulls up its definition.",
    stack: ["Python", "Flask", "OpenCV", "EasyOCR", "MediaPipe"],
    media: {
      type: "image",
      src: "media/readable-camera.jpg",
      alt: "ReadAble camera view with MediaPipe hand tracking and sentence highlighting on a book page",
    },
    links: {
      code: "https://github.com/Aryaen-Sharma/ReadAble",
      devpost: "https://devpost.com/software/readable-97ox4i",
      demo: "https://www.youtube.com/watch?v=z2oliS4OltY",
    },
    detail: {
      role: "Team of 3 · I built the word definitions and saved-books storage on the backend, and made the demo video and Devpost page",
      intro:
        "Built for students reading in a language they're still learning. Instead of flipping to a translator every few lines, you hold the book up to a webcam and ReadAble reads along with you.",
      gallery: [
        { src: "media/readable-camera.jpg", caption: "Camera view: sentence highlighting and MediaPipe hand tracking on a printed page" },
        { src: "media/readable-books.jpg", caption: "Saved books, stored so they can be reread or shared" },
        { src: "media/readable-ocr.jpg", caption: "EasyOCR bounding boxes from the debug output" },
      ],
      sections: [
        {
          heading: "How it works",
          points: [
            "OpenCV grabs webcam frames and EasyOCR finds and extracts the text",
            "pyttsx3 turns the text into audio, and Pygame plays, pauses and resumes it",
            "The OCR bounding boxes are reused to highlight each sentence while it's being read",
            "MediaPipe tracks the reader's fingertip, the app finds the closest word, and PyMultiDictionary returns the definition",
            "Flask streams the processed frames to an HTML/SCSS/JS frontend and takes user settings back",
          ],
        },
        {
          heading: "Challenges",
          points: [
            "Speed. The first version checked the finger against every word and looked up every definition, which made each frame slow",
            "The TTS library could only work line by line, not word by word, which limited how precise the highlighting could be",
            "It was our first time connecting a Python backend to a web frontend, and merging everyone's code took a lot of the hackathon",
          ],
        },
      ],
    },
  },
  {
    slug: "snowsmart",
    name: "SnowSmart",
    kind: "HackCanada · Team",
    year: "2025",
    blurb:
      "A snow-removal planner built at HackCanada. It pulls live weather data, takes the equipment you have available, and generates a clearing schedule using the Gemini API. Runs in Docker.",
    stack: ["React", "MUI", "Gemini API", "OpenWeatherMap", "Docker"],
    media: {
      type: "image",
      src: "media/snowsmart-weather.jpg",
      alt: "SnowSmart planner with live weather for Banff, Canada and equipment inputs",
    },
    links: {
      code: "https://github.com/Aryaen-Sharma/SnowSmart",
      dorahacks: "https://dorahacks.io/build/23028",
      demo: "https://youtu.be/lKyS9E_ZGrA",
    },
    detail: {
      role: "Hackathon team project · I worked on the React app, the weather and Gemini API calls, and the Docker setup",
      intro:
        "You enter a city and the machinery you have, and SnowSmart turns the current weather into a snow-clearing plan.",
      gallery: [
        { src: "media/snowsmart-weather.jpg", caption: "Live weather fetched for Banff, Canada with equipment inputs ready to schedule" },
        { src: "media/snowsmart-form.jpg", caption: "The form for the city and the equipment you have" },
      ],
      sections: [
        {
          heading: "How it works",
          points: [
            "The city field autocompletes with the Open-Meteo geocoding API",
            "OpenWeatherMap provides temperature, snow accumulation, rain and wind",
            "The weather and the equipment list go to the Gemini API, which returns a schedule and suggests which machinery to use",
            "React and Material UI on the frontend, packaged with Docker Compose so it runs with one command",
          ],
        },
      ],
    },
  },
  {
    slug: "fitcheck",
    name: "FitCheck",
    size: "wide",
    kind: "Computer vision · Team",
    year: "2024–25",
    blurb:
      "A wardrobe app that suggests outfits from what you already own. A custom-trained YOLOv8 model logs your clothes through the webcam, and the outfits fit the weather and your style.",
    stack: ["Python", "Flask", "YOLOv8", "Groq", "Deepgram", "Pinterest API"],
    media: {
      type: "image",
      src: "media/fitcheck-card.jpg",
      alt: "FitCheck wardrobe view detecting a short-sleeve shirt from the webcam",
    },
    links: { code: "https://github.com/Aryaen-Sharma/FitCheck", devpost: "https://devpost.com/software/fitcheck-p7xchs" },
    detail: {
      role: "Team of 3 · I worked on the clothing detection: the YOLOv8 model and scanning items with the webcam",
      intro:
        "Built to automate wardrobe cataloging and daily outfit recommendations. You hold clothing up to the webcam to log items, and FitCheck generates outfits using local weather data and your style preferences.",
      gallery: [
        { src: "media/fitcheck-wardrobe.jpg", caption: "Adding an item: the camera detects a short-sleeve shirt" },
        { src: "media/fitcheck-home.jpg", caption: "Landing page" },
        { src: "media/fitcheck-shop.jpg", caption: "Shopping suggestions, planned as a future feature" },
      ],
      sections: [
        {
          heading: "How it works",
          points: [
            "A custom-trained YOLOv8 model detects clothing when you add new items",
            "Outfit suggestions combine your inventory, live weather from OpenWeatherMap, and your style preferences, with Groq for fast model inference",
            "Deepgram handles voice input and output, and the Pinterest API pulls visual outfit ideas",
            "Flask serves the web app. It includes a contrast toggle, font-size controls and colour-blind filters",
          ],
        },
        {
          heading: "Challenges",
          points: [
            "Pulling reliable colour and texture features out of ordinary user photos",
            "The first version was slow, so the model calls were moved to Groq",
            "Connecting the vision model, the recommendation logic and Flask without bottlenecks took several rounds",
          ],
        },
      ],
    },
  },
];

export const robotics = [
  {
    slug: "pid-sim-bot",
    name: "PID-Sim-Bot",
    kind: "ROS2 · Controls",
    year: "2025",
    size: "wide",
    blurb:
      "A differential-drive robot in ROS2 and Gazebo. Instead of using the built-in diff-drive controller, I wrote the PID velocity controller in C++ on top of a raw effort controller.",
    points: [
      "Separate PID loops for the left and right wheels on a fixed 50 Hz timer",
      "Gains are ROS2 parameters, so they can be tuned live without a rebuild",
      "kp 1.0 never stopped oscillating; kp 0.15, ki 0.3 overshoots once, then holds the target",
    ],
    stack: ["ROS2 Humble", "C++", "Gazebo", "ros2_control"],
    media: { type: "pid", video: "media/pid-demo.mp4" },
    links: { code: "https://github.com/Aryaen-Sharma/PID-Sim-Bot" },
    detail: {
      role: "Solo project",
      intro:
        "Most ROS2 tutorials give you a ready-made diff-drive controller, which hides the control math. I wanted to write the loop myself, so I used ros2_control's raw effort controller and had to do the PID on my own.",
      sections: [
        {
          heading: "How it's built",
          points: [
            "A four-wheel robot in Gazebo Classic, connected through gazebo_ros2_control so each wheel takes a torque command and reports its velocity",
            "A C++ node reads /cmd_vel and /joint_states, converts the twist into left and right wheel targets with diff-drive kinematics, and publishes torques",
            "The loop runs on a 20 ms wall timer (50 Hz), separate from how often feedback arrives",
            "It publishes /pid_debug with target, current and error for each side, so the step response can be watched live",
            "kp, ki, kd, the effort limit and the wheel geometry are all ROS2 parameters",
          ],
        },
        {
          heading: "Tuning",
          plot: true,
          body: [
            "kp 1.0 was far too aggressive. These wheels have very little inertia, so the effort hit the 0.05 Nm clamp almost every cycle and the speed never settled. In the graph it is still swinging by up to about 18% of the target.",
            "Adding kd made it worse, because the derivative amplified noise in the velocity feedback. What worked was dropping kp so small errors near the target no longer hit the clamp, and letting ki close the rest of the gap. With kp 0.15, ki 0.3 and kd 0, the speed overshoots once and then holds the target. The likely cause of the overshoot is integral windup: both runs hit the clamp while the robot speeds up, but the integral keeps growing. Stopping the integral while clamped is the next fix.",
          ],
        },
        {
          heading: "Known limitations",
          points: [
            "Turning doesn't work yet. The controller sends the right opposite torques, but the robot skids as a rigid body. Raising the effort limit and adding friction settings to the wheels didn't fix it, so the cause is still open",
            "There's no odometry or localization. This is only the low-level velocity loop",
          ],
        },
      ],
    },
  },
  {
    slug: "sand-table",
    name: "Magic Sand Art Table",
    kind: "Embedded · Mechanical · Team",
    year: "2023–24",
    blurb:
      "A table that draws in sand. Stepper motors drive a magnet along rails under the sand bed, and the magnet drags a steel ball across the surface. An Arduino runs G‑code patterns, including writing names.",
    stack: ["Arduino", "C++", "G-code", "Raspberry Pi", "Stepper motors"],
    media: { type: "sand" },
    links: {},
    detail: {
      role: "High school project, built with my partner Krish (Castlebrooke SS)",
      intro:
        "The ball on top is never touched. Everything happens underneath: a magnet on a motorized rail system pulls it through the sand, so any path written in G‑code becomes a drawing.",
      gallery: [
        { src: "media/sand-real.jpg", caption: "Finished G-code rosette carved into the real sand bed" },
        { src: "media/sand-draw.webp", caption: "Time-lapse of the real table drawing the pattern", clip: true },
        { src: "media/sand-name.jpg", caption: "Writing our teacher's name in one continuous path" },
      ],
      sections: [
        {
          heading: "How it works",
          points: [
            "Stepper motors on rails move a magnet under the sand bed",
            "The magnet drags a steel ball through the sand above it",
            "An Arduino with a motor shield reads G-code and drives the steppers",
            "A Raspberry Pi runs a small network server so the table can be controlled remotely",
            "There's no pen to lift, so each word has to be drawn as one continuous path",
          ],
        },
        {
          heading: "Challenges",
          points: [
            "The motor drivers had quality and tuning problems we had to work through before the motion was reliable",
          ],
        },
        {
          heading: "The version on this site",
          body: [
            "The animation above, and on the home page, is a simulation I wrote for this site. It models the sand as a heightmap, so the ball carves a groove and pushes up ridges on either side, and it uses a single-stroke cursive font for the same reason the real table needs one.",
          ],
        },
      ],
    },
  },
  {
    slug: "vex",
    name: "VEX Robotics: Discobots",
    kind: "Teams 1104D & 1104X",
    year: "2019–2024",
    blurb:
      "Five seasons of competitive VEX with Brampton Robotics, as builder, programmer, driver, and later team captain. Seven awards, including Excellence and Tournament Champions, and a trip to the 2023 World Championship.",
    stack: ["VEXcode C++", "PID", "Pneumatics", "Mechanical design"],
    media: { type: "vex" },
    links: {},
    detail: {
      role: "Builder, programmer, and driver throughout, later team captain",
      intro:
        "Every season has a new game, so every season is a new robot. Each one went through several rebuilds: we tested a subsystem, measured it, and replaced it when the numbers said it wasn't good enough.",
      seasons: true,
    },
  },
];

export const personal = [
  {
    slug: "lelift",
    name: "LeLift",
    kind: "Personal app · Web + Android",
    year: "2026",
    blurb:
      "A lifting tracker for me and a few friends. It works with no signal at the gym, syncs between phones, and brings in workouts, heart rate and steps from Samsung Health.",
    stack: ["React", "TypeScript", "Hono", "Postgres", "Kotlin", "Playwright"],
    media: { type: "image", video: "media/lelift-demo.mp4", portrait: true, src: "media/lelift-card.webp", alt: "Three LeLift screens: the next workout, logging a set, and the training calendar" },
    links: { live: "https://lelift-demo.vercel.app" },
    detail: {
      role: "Personal project · I decided what it does and how it should work, and test it in my own workouts. Most of the code was written with AI coding tools",
      intro:
        "I wanted a gym app where logging a set takes one tap, even with no signal. The real app is invite-only, so the demo is the same app with made-up workouts and friends. Nothing you do in it leaves your browser.",
      gallery: [
        { src: "media/lelift-card.webp", caption: "The next workout, logging a set with last time's numbers filled in, and the training calendar" },
        { src: "media/lelift-health.webp", caption: "Goals, what the day burned so far, and heart rate with a dot per set" },
        { src: "media/lelift-looks.webp", caption: "The same set in 4 of the 14 looks" },
      ],
      sections: [
        {
          heading: "How it's built",
          points: [
            "Every tap saves on the phone first (IndexedDB) and syncs later, so it works offline",
            "React and TypeScript on the front, a Hono API with Postgres behind it, hosted on Vercel",
            "A small Kotlin Android app opens the site full screen and reads weight, body fat, steps, heart rate and workouts from Samsung Health, through Android's Health Connect",
          ],
        },
        {
          heading: "Calories and steps",
          points: [
            "The calories of a day are estimated from weight, body fat, steps and workouts, with numbers from studies that measured what people really burn",
            "That's still about 17% off for one person, so the app shows a range instead of one exact-looking number",
            "At first it showed about half my steps. Health Connect was rounding every 15 minutes down, and spreading a whole-day record over hours that hadn't happened yet. The app now corrects the pieces with the day's total",
          ],
        },
        {
          heading: "Testing",
          points: [
            "612 unit and server tests, and 335 Playwright tests at phone size",
            "The Android app is tested on an emulator with the real Health Connect, including that step bug",
            "A stress test lets three phones change the same workouts with dropped requests and server errors, then checks that all three end up the same",
          ],
        },
      ],
    },
  },
  {
    slug: "razer-lite",
    name: "Razer Lite",
    kind: "Personal app · Windows",
    year: "2026",
    blurb:
      "A small replacement for Razer Synapse. It runs my keyboard and mouse: key binds, macros, DPI and lighting. In the background it uses about 6 MB of memory. Synapse, which also does a lot more, used about 900 MB.",
    stack: ["Rust", "Win32 API", "USB HID", "egui"],
    media: { type: "image", video: "media/razer-demo.mp4", src: "media/razer-lights.webp", contain: true, alt: "Razer Lite lighting page with a live picture of the keyboard and mouse" },
    links: {},
    detail: {
      role: "Personal project · I decided what it does, and use it every day on my own keyboard and mouse. Most of the code was written with AI coding tools",
      intro:
        "Synapse kept using memory and CPU all day just to run my lights and a few key binds, so I replaced it with something that only does what I need.",
      gallery: [
        { src: "media/razer-lights.webp", whole: true, caption: "Lighting: layers and colours, with a live picture of the devices" },
        { src: "media/razer-keys.webp", whole: true, caption: "Click a key and pick what it does, alone or with Fn" },
        { src: "media/razer-mouse.webp", whole: true, caption: "Mouse: buttons, DPI steps and polling rate" },
      ],
      sections: [
        {
          heading: "How it works",
          points: [
            "Talks to the keyboard and mouse directly over USB HID, following the messages documented by the OpenRazer project",
            "Low-level Windows hooks catch key presses, and raw input tells the Razer devices apart from the laptop's own keyboard",
            "The settings window is a separate program, so its memory is only used while it's open",
          ],
        },
        {
          heading: "Why Rust",
          points: [
            "Rust compiles straight to a normal Windows program, with no built-in browser or garbage collector running behind it. That helps keep the background app small",
            "While the app runs, one thread sends all the commands to the keyboard and mouse. The key hooks and the tray icon pass it messages, so two parts of the app don't send to a device at once",
            "Windows' own functions need Rust's \"unsafe\" code. Device connections are wrapped in a small type that closes them automatically, so they don't get left open",
            "In tests, the real USB code is swapped for mock devices when it compiles, so most tests don't need a Razer keyboard plugged in",
          ],
        },
        {
          heading: "Testing",
          points: [
            "184 automated tests, including mock devices that get plugged in and unplugged in random order",
            "Only my own BlackWidow and DeathAdder Elite have been tested on real hardware. Other mice follow the OpenRazer documentation",
          ],
        },
      ],
    },
  },
];

export const vexSeasons = [
  {
    id: "tower-takeover",
    tall: true,
    years: "2019–20",
    game: "Tower Takeover",
    team: "1104D",
    level: "Middle school",
    role: "Main builder, programmer, and driver",
    summary:
      "My first VRC season. I'd been building robots since I was 7, but never out of metal. Most of the team was new too, so we kept the design simple and learned by trial and error.",
    robot: [
      "Two-wheel H-drive on 4\" omni wheels, chain-linked with 18-tooth sprockets",
      "A tray stacker raised through a compound gear reduction, so one motor had enough torque to tilt a full stack",
      "Roller intakes wrapped in tank tread for grip on the cubes, with rubber bands taking load off the lift motor",
      "Our first time using CAD, for the drive base",
    ],
    challenges: [
      "The intake wouldn't angle in far enough to grab cubes until we replaced the pillow blocks at the pivot with C-channel",
      "We couldn't fit two stacks in the scoring zone, so we narrowed the drive by five holes",
      "Sizing the tray took several tries: too big and stacks fell over, too small and cubes didn't fit",
    ],
    results: [
      "St. Catharines qualifier: 43rd, 2–5. Our first event",
      "Brampton qualifier: 13th, 5–1, **Judges Award**, round of 16",
    ],
    photos: [
      { src: "media/vex/tt-compact.webp", caption: "Fully compacted, with the tray and intakes folded in" },
      { src: "media/vex/tt-side.webp", caption: "Side view: the tray, the compound gear reduction and our 1104D plate" },
      { src: "media/vex/tt-stack.webp", caption: "Seven cubes on the tray, ready to tilt" },
      { src: "media/vex/tt-score.webp", caption: "Tray tilted up to place a stack" },
      { src: "media/vex/tt-judges.webp", caption: "The Judges Award from our second event" },
      { src: "media/vex/tt-cad.webp", caption: "Our first CAD model: the drive base" },
    ],
  },
  {
    id: "change-up",
    tall: true,
    years: "2020–21",
    game: "Change Up",
    team: "1104D",
    level: "High school",
    role: "Builder, programmer, and driver",
    summary:
      "The COVID season. Tournaments moved online, so most of the year was remote and pre-recorded skills runs.",
    results: [
      "Remote skills events in Brampton and Toronto",
      "Best combined skills score: 170 (117 driver + 53 programming), 4th at that event",
    ],
    photos: [
      { src: "media/vex/cu-robot.webp", caption: "The Change Up robot, with the ball conveyor running up the back" },
      { src: "media/vex/cu-robot-front.webp", caption: "Front view: intake rollers and the scoring hopper" },
    ],
  },
  {
    id: "tipping-point",
    tall: true,
    years: "2021–22",
    game: "Tipping Point",
    team: "1104D",
    level: "High school",
    role: "Builder, programmer, and driver",
    summary: "In-person competition came back late in the season, and we made Provincials.",
    results: [
      "Ontario Provincials, Ottawa: 7th in division, 7–3",
      "190 in driver skills",
      "Won the round of 16 (157–48), lost in the quarterfinals",
    ],
    photos: [
      { src: "media/vex/tp-field.webp", pos: "50% 28%", caption: "Mid-build on the practice field" },
      { src: "media/vex/tp-robot.webp", pos: "50% 40%", caption: "Close-up of a joint while building" },
    ],
  },
  {
    id: "spin-up",
    years: "2022–23",
    game: "Spin Up",
    team: "1104X",
    level: "High school",
    role: "Builder, programmer, and driver",
    highlight: "World Championship",
    summary:
      "Our best season for results. We won a tournament, picked up three more awards, and qualified for the World Championship in Dallas.",
    results: [
      "Mississauga, Dec 2022: **Tournament Semifinalists** and **Judges Award**",
      "Brampton Robotics qualifier, Jan 2023: **Innovate Award**",
      "Brampton Robotics qualifier, Feb 2023: **Tournament Champions**, won the final 153–0, 2nd in skills",
      "Ontario Provincials: 9th, 6–1, out in the quarterfinals",
      "**2023 VEX World Championship**, Dallas: Math division, 5–5, round of 16",
    ],
    photos: [
      { src: "media/vex/su-1104x.webp", caption: "1104X, the flywheel robot we took to Worlds" },
      { src: "media/vex/su-intake.webp", fullSrc: "media/vex/su-intake-portrait.webp", caption: "Driving over a line of discs and pulling them in", clip: true },
      { src: "media/vex/su-rear.webp", caption: "Back view, with the endgame string launcher coiled on top" },
      { src: "media/vex/su-event.webp", caption: "At the Brampton qualifier in February, the one we won" },
      { src: "media/vex/su-comp.webp", caption: "Working on the flywheel and gearing between matches" },
      { src: "media/vex/su-chassis.webp", caption: "Top-down view of the disc indexer with a disc loaded" },
    ],
  },
  {
    id: "over-under",
    years: "2023–24",
    game: "Over Under",
    team: "1104D",
    level: "High school",
    role: "Team captain, primary driver, builder, programmer",
    highlight: "Excellence Award",
    summary:
      "My last season and the one with the most iteration. The notebook logs five rounds of improvements, and almost every change was backed by a timed test.",
    robot: [
      "Drive went from 4 motors to 6, then to 600 rpm cartridges geared 48:36 (450 rpm). Full-field time dropped from 1.9 s to 1.53 s",
      "Delivery went from a bulky catapult (50.9 s to launch 44 triballs) to a compact catapult (30.5 s), then to a lighter slapper (24.8 s) to save weight for a hang",
      "The intake was rebuilt three times, from 23 to 32 triballs a minute, and the last version stopped jamming",
      "Pneumatic wings, then a pneumatic side arm that both descores the corner and hangs. Later a 3-piston C-tier hang",
      "Autonomous used PID turning and driving on an inertial sensor, with a limit switch to tell when the catapult was ready",
    ],
    challenges: [
      "At the first event the pneumatics ran out of air mid-match after a skills run, and the wings wouldn't deploy. After that we carried a pump everywhere",
      "Taller opponents blocked our catapult, so we raised it even though that meant giving up driving under the goal",
      "The rubber-band ball carriage under the intake was bending the drivetrain, so we replaced it with C-channel",
    ],
    results: [
      "Sudbury, Jan 2024: **Excellence Award** and **Robot Skills Champion** (1st in skills, 294), 3rd in qualifying, tournament finalists",
      "Monroe, Michigan: scored 102 in programming skills at our first event of the season",
      "LAUNCH Signature Event, Cleveland: 30th, 6–3",
      "Ontario Provincials: 322 combined skills, out in the round of 16",
    ],
    photos: [
      { src: "media/vex/ou-hero.webp", pos: "50% 35%", caption: "1104D at Ontario Provincials: flex-wheel intake, pneumatic tank, and wedge skirts" },
      { src: "media/vex/ou-launch.webp", caption: "At the elevation bar during the LAUNCH Signature Event in Cleveland" },
      { src: "media/vex/ou-awards.webp", caption: "Excellence Award and Robot Skills Champion trophies next to 1104D, Sudbury 2024" },
      { src: "media/vex/ou-run.webp", fullSrc: "media/vex/ou-run-portrait.webp", caption: "Full-field practice run: intaking across the field and popping both pneumatic wings to score", clip: true },
      { src: "media/vex/ou-push.webp", caption: "Rapid-firing triballs across the field during match-load testing", clip: true },
      { src: "media/vex/ou-teams.webp", caption: "In the pits alongside our sister team, 1104X" },
      { src: "media/vex/ou-front.webp", pos: "50% 68%", caption: "6-motor 450 rpm drivetrain and C-channel belly pan from underneath" },
      { src: "media/vex/ou-catapult-sketch.webp", caption: "Catapult sketch from the engineering notebook" },
      { src: "media/vex/ou-pid-code.webp", pos: "0 25%", caption: "Turning PID from our autonomous code" },
    ],
  },
];

export const vexAwards = [
  "Excellence Award",
  "Tournament Champions",
  "Robot Skills Champion",
  "Innovate Award",
  "Tournament Semifinalists",
  "Judges Award ×2",
];

export const experience = [
  {
    id: "super",
    short: "Full-stack product work, starting January 2027.",
    company: "Super.com",
    role: "Software Engineering Intern, Product (Full Stack)",
    period: "Jan – Apr 2027",
    place: "Remote",
    upcoming: true,
    summary: "Full-stack product work, starting January 2027.",
  },
  {
    id: "enginess",
    short: "End-to-end test suite of 200+ Playwright tests for CarJiffy, a consumer car-buying platform.",
    company: "Enginess",
    role: "Software Developer (Co-op)",
    period: "May – Aug 2026",
    place: "Richmond Hill, ON",
    summary: "Built the end-to-end test suite for CarJiffy, a consumer car-buying platform.",
    points: [
      "Built and maintained CarJiffy's frontend E2E suite from scratch: **200+ Playwright tests** across **42 modules** of the consumer site and its admin portal",
      "Covered the full purchase flow, from trade-in to payment, with checks against the MSSQL data, on both QA and production",
      "Automated the one-time-code login in tests, so the suite signs in without a person or a real inbox",
      "Built a Claude skill with MCP tooling that generates narrated client demo and training videos",
    ],
    stack: ["Playwright", "TypeScript", "React", "MSSQL", "Claude", "MCP"],
  },
  {
    id: "bell-2",
    short: "Callback and appointment booking for customer service agents, built in ServiceNow.",
    company: "Bell Canada",
    role: "Software Developer (Co-op)",
    period: "Sep – Dec 2025",
    place: "Mississauga, ON",
    topic: "Callback booking",
    summary: "Built a callback and appointment-booking flow for customer service agents in ServiceNow.",
    points: [
      "Built a \"Book Appointment\" flow in the agents' workspace that shows live availability and suggests the next open slot",
      "Connected the callback and booking APIs over REST, so one flow creates the callback, books the appointment and keeps both linked",
      "Fixed timezone bugs across regions by storing bookable slots in UTC",
      "Wrote the scheduled jobs that retry, expire and close abandoned callbacks",
    ],
    stack: ["ServiceNow", "UI Builder", "JavaScript", "REST"],
  },
  {
    id: "bell-1",
    short: "50+ API tests and telemetry validation on two internal services.",
    company: "Bell Canada",
    role: "Software Developer (Co-op)",
    period: "Jan – Apr 2025",
    place: "Mississauga, ON",
    topic: "Test automation",
    summary: "Test automation and telemetry validation on two internal services.",
    points: [
      "Learned Robot Framework on the job and wrote **50+ automated API tests** across two services",
      "Validated telemetry ingestion from Azure Event Hub into the database with Python",
      "Designed a new Azure Data Explorer table in KQL to speed up the team's queries",
      "Automated page-load checks with Puppeteer and built a proof of concept for automated PDF generation",
    ],
    stack: ["Robot Framework", "Python", "Azure Data Explorer", "KQL", "Puppeteer"],
  },
  {
    id: "cgi",
    company: "CGI",
    role: "IT Consultant Intern",
    period: "Jul – Aug 2024",
    place: "Mississauga, ON",
    note: "Before university",
    summary: "IT support for CGI's Bell store team.",
    points: [
      "Imaged client systems, kept the main inventory database up to date, and processed device returns",
      "Helped the team deploy about 300 back-office machines to Bell stores over a 10-week rollout",
    ],
  },
];

export const highlights = [
  {
    href: "#/projects/software/issue-tracker",
    title: "Issue Tracker",
    text: "Full-stack bug tracker in FastAPI and React, with a live demo and 225 backend tests.",
    video: "media/issue-home.mp4",
  },
  {
    href: "#/projects/robotics/pid-sim-bot",
    title: "PID-Sim-Bot",
    text: "A ROS2 robot running the wheel speed controller I wrote in C++. This is its real recorded speed.",
    plot: true,
  },
  {
    href: "#/projects/robotics/sand-table",
    title: "Magic Sand Art Table",
    text: "Motors under the sand move a magnet, and the magnet drags the ball.",
    image: "media/sand-real.jpg",
    alt: "A flower pattern drawn in sand by a steel ball, inside a wooden frame",
  },
  {
    href: "#/projects/robotics/vex",
    title: "VEX Robotics",
    text: "Five seasons, seven awards and a trip to the 2023 World Championship. I built, coded and drove.",
    image: "media/vex/ou-hero.webp",
    alt: "Our 2024 competition robot",
  },
];

export const more = [
  { href: "#/projects/personal/lelift", title: "LeLift", text: "Gym tracker that works with no signal", year: "2026" },
  { href: "#/projects/personal/razer-lite", title: "Razer Lite", text: "My own small replacement for Razer Synapse", year: "2026" },
  { href: "#/projects/software/fitcheck", title: "FitCheck", text: "Scans your clothes with a webcam and suggests outfits", year: "2024–25" },
  { href: "#/projects/software/snowsmart", title: "SnowSmart", text: "Plans snow clearing from live weather", year: "2025" },
  { href: "#/projects/software/readable", title: "ReadAble", text: "Reads a page aloud and explains the word you point at", year: "2024" },
];

export const skills = [
  { group: "Languages", items: ["Python", "C++", "TypeScript", "JavaScript", "SQL", "KQL"] },
  { group: "Web & testing", items: ["React", "Node", "FastAPI", "Flask", "Playwright", "pytest", "Robot Framework"] },
  { group: "Robotics", items: ["ROS2", "Gazebo", "Arduino", "Raspberry Pi", "OpenCV", "SOLIDWORKS"] },
  { group: "Infra", items: ["Git", "Linux", "Docker", "GitHub Actions", "GitLab CI", "Azure", "MongoDB", "MSSQL"] },
];
