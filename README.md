# Persona Panel

A single-page web app that lets multiple LLM personas discuss a topic together. Configure AI personas with unique profiles and watch them engage in dynamic, multi-perspective conversations.

## Features

- **Setup Mode**: Configure personas with preset or custom profiles, and define discussion topics
- **Conversation Mode**: Watch AI personas discuss topics with streaming responses
- **User Participation**: Join the conversation at any time to redirect the discussion
- **Smart Facilitation**: AI-powered turn selection ensures diverse, engaging discourse
- **Smooth Animations**: Professional UI with transitions between modes

## Getting Started

### Prerequisites

- Node.js 18+
- OpenAI API key

### Installation

```bash
npm install
```

### Configuration

Create a `.env` file in the root directory:

```
VITE_OPENAI_API_KEY=your_openai_api_key_here
```

### Development

```bash
npm run dev
```

### Build

```bash
npm run build
```

## Configuration Options

Edit `src/config/index.ts` to customize:

- `models.heavy`: Model for persona messages (default: gpt-4o)
- `models.light`: Model for facilitator/profile generation (default: gpt-4o-mini)
- `maxTurnsPerRun`: Max persona turns per conversation run (default: 10)

## Preset Personas

The app includes preset personas: Steve Jobs, Elon Musk, Warren Buffett, and Cathie Wood. You can also create custom personas by typing any name and generating a profile.

## Tech Stack

- React 18 + TypeScript
- Vite
- Tailwind CSS
- shadcn/ui components
- OpenAI API with streaming
