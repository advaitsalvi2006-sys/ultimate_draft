⚔️ Ultimate Draft

Build Your Team. Prove Your Power.

Ultimate Draft is a character-based team drafting game where players build their ultimate squad from different fictional universes and compete to see whose team comes out on top.

Choose characters, assign roles, create a balanced team, and battle using a role-weighted scoring system.

🌐 Live Demo: https://ultimate-draft-ten.vercel.app/
💻 GitHub Repository: https://github.com/advaitsalvi2006-sys/ultimate_draft

---

🎮 About the Project

Ultimate Draft brings characters from different fictional universes into one drafting arena.

Whether you prefer superheroes, anime characters, cartoon icons, movie characters, or video game legends, you can draft your favourite characters and build a team.

The game focuses on strategy, character selection, role assignment, and team composition. Every decision can affect your final team score.

✨ Features

🌌 Multiple Universes

Explore characters from seven different categories:

- Marvel
- DC
- Anime
- Cartoons
- Movies
- Video Games
- Multiverse

🕹️ Game Modes

1. Local 1v1

- Play against another person on the same device.
- Take turns drafting characters.
- Assign roles to your selected characters.
- Build your team and compete for the highest score.

2. Play Against CPU

- Challenge the computer.
- Choose between Easy, Medium, and Hard difficulty.
- Customize player names and team settings.
- Compete against different CPU strategies.

3. Online Multiplayer

- Planned online multiplayer experience.
- Supabase integration and backend development are in progress.

⚙️ Customizable Draft Settings

- Choose your preferred universe.
- Select Heroes, Villains, or All characters.
- Choose team sizes of 3, 5, or 10.
- Configure the number of passes.
- Customize player names.
- Choose CPU difficulty.

🧠 Character Statistics

Each character has eight attributes:

Attribute| Description
Power| Physical or destructive strength
Skill| Combat and technical abilities
Speed| Movement and reaction speed
Durability| Ability to withstand damage
Hax| Special or unusual abilities
IQ| Intelligence and tactical thinking
Willpower| Mental strength and determination
Versatility| Range of abilities and adaptability

🏆 Battle Scoring System

Ultimate Draft uses a role-weighted scoring formula to calculate team performance.

Character Score:

"Character Score = Round(Σ(Stat × Role Weight) / 100)"

Team Score:

"Team Score = Sum of all Character Scores"

The team with the higher total score wins. If both teams have equal scores, the result is a draw.

The results screen displays team scores, character comparisons, and the final winner.

---

🛠️ Tech Stack

Technology| Purpose
Next.js 16| React framework and application routing
React 19| User interface
TypeScript| Type-safe application logic
Tailwind CSS 4| Styling and responsive design
Supabase| Planned online multiplayer backend
Vitest| Unit and logic testing
Vercel| Application deployment
Git & GitHub| Version control and source code hosting

---

📂 Project Structure

ultimate_draft/
│
├── app/
│   ├── page.tsx
│   ├── draft/
│   ├── arena/
│   └── results/
│
├── components/
│   ├── arena/
│   ├── draft/
│   ├── home/
│   └── layout/
│
├── lib/
│   ├── characters/
│   ├── draft-engine.ts
│   ├── draft-roles.ts
│   ├── draft-config.ts
│   ├── cpu-engine.ts
│   ├── battle-engine.ts
│   ├── draft-storage.ts
│   └── supabase/
│
├── public/
│
├── package.json
├── tsconfig.json
└── README.md

Note: This is a simplified overview of the main project directories.

---

🚀 Getting Started

Follow these steps to run Ultimate Draft locally.

1. Clone the Repository

git clone https://github.com/advaitsalvi2006-sys/ultimate_draft.git

2. Open the Project Folder

cd ultimate_draft

3. Install Dependencies

npm install

4. Start the Development Server

npm run dev

5. Open in Browser

Visit:

http://localhost:3000

You're ready to play!

---

🧪 Testing and Verification

The project includes automated tests for its game logic and draft functionality.

Run the available verification commands:

npm test
npm run lint
npm run typecheck
npm run build

---

🗺️ Development Roadmap

- [x] Homepage and game interface
- [x] Universe selection
- [x] Draft setup and customization
- [x] Character database and draft engine
- [x] Role assignment system
- [x] Battle scoring and winner declaration
- [x] CPU opponent with three difficulty levels
- [x] Results screen and match persistence
- [ ] Online multiplayer with Supabase
- [ ] Online rooms and player matchmaking
- [ ] Real-time multiplayer gameplay
- [ ] Tournament mode
- [ ] Auction draft mode
- [ ] Additional characters and gameplay improvements

---

🎯 Project Goal

The goal of Ultimate Draft is to combine character selection, strategy, team building, and competitive gameplay into one interactive experience.

It is also an ongoing learning project focused on frontend development, application architecture, game logic, state management, testing, and backend integration.

👨‍💻 Developer

Advait Salvi

BBA(CA) Student | Developer | Technology Enthusiast

- GitHub: https://github.com/advaitsalvi2006-sys
- Portfolio: https://advaitsalvi2006-sys.github.io/MY_Portfolio/
- LinkedIn: https://www.linkedin.com/

---

⭐ If you find this project interesting, consider giving the repository a star!

Build your team. Make your picks. Prove your power.
