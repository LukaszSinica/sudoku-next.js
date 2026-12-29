# Sudoku Next.js

A modern, interactive Sudoku game built with Next.js, React, and TypeScript. Features daily puzzle generation, dark mode support, and an intuitive user interface.

![Next.js](https://img.shields.io/badge/Next.js-16.0.1-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4-38bdf8)

## Features

- **Daily Puzzle**: The same puzzle for everyone on a given date, always with exactly one solution
- **Random Puzzles**: Play as many as you like; switching modes keeps your progress in both
- **Score and Ranking**: Points for every correct digit, saved in a local top 10
- **Notes**: Pencil marks that clear themselves when a digit is placed
- **Keyboard and Touch**: Arrow keys, digits and shortcuts, or the on-screen keypad
- **Game Over System**: The game ends after 3 mistakes
- **Saved Progress**: Reloading the page keeps the board, the clock and the mistakes
- **Animations**: Turned off when the system asks for reduced motion
- **Dark Mode** and a **responsive layout**

## Tech Stack

- **Framework**: Next.js 16.0.1 (App Router)
- **UI Library**: Shadcn
- **Language**: TypeScript 5
- **Styling**: Tailwind CSS 4
- **Fonts**: Geist Sans & Geist Mono (Vercel)

## Getting Started

### Prerequisites

- Node.js 20.x or higher
- npm, yarn, pnpm, or bun

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/LukaszSinica/sudoku-next.js.git
   cd sudoku-next.js/sudoku
   ```

2. Install dependencies:
   ```bash
   npm install
   # or
   yarn install
   # or
   pnpm install
   # or
   bun install
   ```

### Running the Application

#### Development Mode

Start the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser to play the game.

#### Production Build

Build the application for production:

```bash
npm run build
npm run start
```

### Linting

Run ESLint to check code quality:

```bash
npm run lint
```

Run the unit tests:

```bash
npm test
```

## How to Play

1. **Select a cell** with a click or the arrow keys
2. **Enter a digit** with the keypad or the keys 1-9. Correct digits are locked, wrong ones turn red and count as a mistake. A digit that is already placed nine times is blocked
3. **Take notes** with the Notes button or the N key
4. **Erase** a wrong digit or notes with the Erase button, Backspace, Delete or 0
5. **Solve the board** before you make 3 mistakes

## Scoring

| Event | Points |
| --- | --- |
| Correct digit | 100 |
| Streak | +10 for each correct digit in a row before it, up to +100 |
| Completed row, column or box | 150 each |
| Mistake | -100 (never below 0) and the streak ends |
| Solved board | 1 for every second left of 30 minutes |
| Solved without mistakes | 1000 |

Only solved puzzles enter the ranking, and only the first win on each puzzle counts. The ranking is kept in the browser's local storage, so it isn't shared between devices.

## Project Structure

```
sudoku/
├── app/
│   ├── page.tsx             # Page layout
│   └── sudokuContext.tsx    # Connects the game to React, storage and the keyboard
├── components/              # Board, cells, keypad, stats, dialogs
├── lib/
│   ├── game.ts              # Rules and scoring (a pure reducer)
│   ├── ranking.ts           # Ranking store
│   └── storage.ts           # Saved games in local storage
├── tests/                   # Unit tests
└── utils/
    └── generateBoard.ts     # Puzzle generator and solver
```

## Development

### Technologies Used

- **Next.js App Router**: Modern React framework with server and client components
- **TypeScript**: Type-safe development experience
- **Tailwind CSS**: Utility-first CSS framework for rapid UI development
- **React Hooks**: useReducer and context for state management
- **Geist Font**: Beautiful font family from Vercel

## Deployment

The easiest way to deploy this Next.js app is using the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme):

1. Push your code to GitHub
2. Import your repository on Vercel
3. Vercel will automatically detect Next.js and configure the build settings
4. Deploy!

Check out the [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## License

This project is open source and available under the MIT License.

## Acknowledgments

- Built with [Next.js](https://nextjs.org/)
- Styled with [Tailwind CSS](https://tailwindcss.com/)
- Fonts by [Vercel](https://vercel.com/font)

---

Made with ❤️ by [LukaszSinica](https://github.com/LukaszSinica)
