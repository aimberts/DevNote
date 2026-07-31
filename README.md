# 🚀 DevNotes

**Your personal development workspace.**

An open-source application designed for developers to organize notes, manage project dependencies, save reusable code snippets, and keep track of important reminders—all in one place.

## 📚 Table of Contents

- [📸 Preview](#-preview)
  - [🏠 Dashboard](#-dashboard)
  - [✍️ Editor](#️-editor)
  - [📦 Library](#-library)
  - [💻 Snippets](#-snippets)
  - [⏰ Reminders](#-reminders)
- [⚙️ Tech Stack](#️-tech-stack)
- [🚀 Getting Started](#-getting-started)
- [🔐 Environment Variables](#-environment-variables)
- [🎯 Why DevNotes?](#-why-devnotes)
- [📄 License](#-license)

---

## 📸 Preview

### 🏠 Dashboard

![Dashboard](./public/img/dashboard.png)

---

### ✍️ Editor

![Dashboard](./public/img/Editor.png)

---

### 📦 Library

![Dashboard](./public/img/Library.png)

---

### 💻 Snippets

![Dashboard](./public/img/Snippets.png)

---

### ⏰ Reminders

![Dashboard](./public/img/Reminders.png)

---

## ✨ Features

## Dashboard

The Dashboard provides a complete overview of your development workspace.

From here you can quickly view:

- 📄 Total Notes
- 📦 Saved Dependencies
- 💻 Saved Snippets
- ⏰ Pending Reminders
- 📝 Recent Notes
- ⚠️ Dependencies that need updates
- 📌 Upcoming reminders
- 🚀 Recently saved snippets

Think of it as the central hub of the application.

---

## Editor

Create and organize development notes.

Each note contains:

- Title
- Tag
- Rich content

Perfect for storing:

- Documentation
- Commands
- Ideas
- Research
- TODOs
- Project notes

---

## Library

Never forget how you installed a package again.

The Library allows you to keep track of every dependency used in your projects.

Each entry can store:

- Package name
- Installation commands
- Detailed installation guide
- Official documentation link
- Additional notes

Ideal for:

- npm packages
- pnpm packages
- Docker images
- Frameworks
- SDKs
- APIs
- CLIs

Instead of searching the internet every time, your installation instructions are always one click away.

---

## Snippets

Save reusable code that you frequently use.

Examples:

- React Hooks
- Utility functions
- Docker files
- API requests
- SQL queries
- Regex
- TypeScript helpers

Simply copy and paste them into your next project.

---

## Reminders

Create reminders for development tasks.

Each reminder includes:

- Title
- Description
- Due date
- Priority level

Priority levels:

- 🟢 Low
- 🟡 Medium
- 🔴 High

Useful for:

- Updating dependencies
- Refactoring
- Bug fixing
- Deadlines
- Personal tasks

---

## ⚙️ Tech Stack

DevNotes is built with modern technologies.

- ⚛️ React
- ⚡ Vite
- 🔷 TypeScript
- 🟢 Supabase
- Tailwind CSS
- Zod
- TanStack Query
- Lucide React

---

## 🚀 Getting Started

Clone the repository.

```bash
git clone https://github.com/your-user/devnotes.git
```

Move into the project.

```bash
cd devnotes
```

Install dependencies.

```bash
npm install
```

Run the development server.

```bash
npm run dev
```

Build for production.

```bash
npm run build
```

---

## 🔐 Environment Variables

Create a `.env` file in the project root.

```env
VITE_SUPABASE_URL=your_url
VITE_SUPABASE_ANON_KEY=your_key
```

DevNotes uses **Supabase** as its backend. [**Database**](./src/supabase/setup.sql)

Before running the application, you'll need to create your own Supabase project.

---

## 🎯 Why DevNotes?

Developers constantly collect information while working:

- Installation commands.
- Documentation links.
- Reusable code.
- Notes.
- TODOs.
- Bugs.
- Ideas.

Instead of scattering everything across Notion, Markdown files, browser bookmarks, or random text documents, DevNotes keeps everything organized in a single application designed specifically for developers.

---

## ❤️ Open Source

DevNotes is completely Open Source.

Contributions are welcome!

If you'd like to improve the project:

1. Fork the repository
2. Create a new branch
3. Commit your changes
4. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

<div align="center">
    Made with ❤️
</div>
