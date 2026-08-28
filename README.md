# Rava React Project

A high-performance, responsive React web application built using modern frontend engineering practices, strict type-safety, and an efficient serverless infrastructure.

## 🚀 Tech Stack

- **Frontend:** [React](https://react.dev) + [Vite](https://vitejs.dev) + [TypeScript](https://typescriptlang.org)
- **Backend-as-a-Service:** [Supabase](https://supabase.com) (Database & Authentication)
- **Deployment & Edge:** [Cloudflare Pages/Workers](https://cloudflare.com) (via Wrangler)
- **Package Manager / Runtime:** [Bun](https://bun.sh)
- **UI & Styling:** Tailwind CSS & components configured via `components.json`

## ✨ Key Features

- **Blazing Fast Builds:** Powered by Vite and Bun for near-instantaneous Hot Module Replacement (HMR).
- **Edge Deployment:** Ready for global serverless deployment using Cloudflare's network infrastructure.
- **Robust State & Backend:** Seamless real-time data streaming and secure auth handled natively by Supabase.
- **Strict Code Quality:** Formatted and linted cleanly using Prettier and ESLint.

## 🛠️ Getting Started

### Prerequisites

Ensure you have [Bun](https://bun.sh) installed on your machine.

### Installation

1. **Clone the repository:**
   ```bash
   git clone https://github.com
   cd rava-react-project
   ```

2. **Install dependencies:**
   ```bash
   bun install
   ```

3. **Set up Environment Variables:**
   Create a `.env` file in the root directory and add your Supabase credentials:
   ```env
   VITE_SUPABASE_URL=your_supabase_url
   VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
   ```

4. **Run the development server:**
   ```bash
   bun run dev
   ```

## 📦 Building and Deployment

### Production Build
To compile the TypeScript project into optimized static assets:
```bash
bun run build
```

### Deploy to Cloudflare
This project utilizes Wrangler for Cloudflare integrations. To preview or deploy your edge application:
```bash
# Preview production build locally
bun x wrangler dev

# Deploy to Cloudflare Pages/Workers
bun x wrangler deploy
```

## 🔧 Code Quality & Formatting

Keep the codebase clean by running the pre-configured linter and formatter:
```bash
# Lint code
bun run lint

# Format code
bun x prettier --write .
```
