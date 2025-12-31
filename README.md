# Sequel Bee

MySQL Client for macOS - A modern, fast, and AI-powered database management tool.

## Features

- **Connection Management**: Save and organize database connections with SSH tunneling support
- **Database Browser**: Explore tables, view structure, and browse data
- **Query Editor**: Full-featured SQL editor with syntax highlighting and autocomplete
- **AI Assistant**: Natural language to SQL conversion powered by Claude

## Tech Stack

- **Frontend**: React 18 + TypeScript + Tailwind CSS
- **Backend**: Rust + Tauri 2.x
- **Database**: sqlx (MySQL driver)
- **AI**: Claude API

## Development

### Prerequisites

- Node.js 20.x
- Rust 1.77+
- Xcode Command Line Tools

### Setup

```bash
# Install dependencies
npm install

# Run in development mode
npm run tauri dev

# Build for production
npm run tauri build
```

## License

MIT
