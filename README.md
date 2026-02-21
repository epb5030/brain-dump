# Brain Dump 🧠

A frictionless, always-available quick capture application designed to get ideas out of your head immediately and straight into your Obsidian knowledge vault.

![Brain Dump Preview](screenshot-placeholder.png) <!-- Update with actual screenshot later -->

Brain Dump consists of three unified pieces:
1. **Frontend (React)**: A sleek, modern glassmorphism UI that accepts title, thought, tags, urgency, and file attachments (drag & drop).
2. **Backend (Express)**: A local Node.js server that captures submissions and perfectly formats them into Obsidian-ready Markdown pages with YAML frontmatter.
3. **Widget (Electron)**: A borderless, always-on-top desktop overlay that can be toggled instantly using a global hotkey.

## 🚀 Key Features

- **Instant Capture**: Write thoughts, categorize with tags, set urgency, and hit capture.
- **Obsidian Integration**: Directly saves `.md` files to `~/ai-lab/vault/inbox` and attachments to `~/ai-lab/vault/attachments`.
- **Global Hotkey Widget**: Press `Ctrl+Shift+I` (or `Cmd+Shift+I`) to summon or hide the widget instantly over any app.
- **Drag & Drop Attachments**: Add up to 5 images or PDFs per thought. Attachments are automatically formatted as standard Obsidian markdown embed links (e.g. `![[image.png]]`).

## 🛠 Prerequisites

- [Node.js](https://nodejs.org/) installed
- Obsidian vault structure with an `inbox/` and `attachments/` folder (defaulted to `~/ai-lab/vault/...` but customizable in `backend/index.js`).

## 📦 Installation & Setup

### 1. Build the Frontend
Navigate into the frontend directory, install dependencies, and build the static files.
```bash
cd frontend
npm install
npm run build
```
*(The backend serves the `frontend/dist` folder dynamically).*

### 2. Start the Backend API
Navigate into the backend directory, install the required packages, and run the server.
```bash
cd backend
npm install
npm start
```
The API server will run on `http://127.0.0.1:3001` and serve the frontend at the root URL. 
*(Tip: Set this up to run as a background service via systemd or pm2 so it's always running).*

### 3. Run the Desktop Widget
Navigate to the widget directory, install the Electron dependencies, and start the app.
```bash
cd widget
npm install
npm start
```

## 🎮 Usage

1. Make sure both the backend and widget are running.
2. Hit the global hotkey (`Ctrl/Cmd+Shift+I`) anywhere to bring up the Brain Dump widget.
3. Type out your idea, drag in reference files if needed, select an urgency, and hit **Capture Ideas**.
4. The note will be processed and silently added to your Obsidian vault!

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📝 License

MIT
