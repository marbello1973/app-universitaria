# AGENTS.md - Agent Coding Guidelines

A **Tauri 2 + React 19 + TypeScript** desktop app with **Rust backend**. Manages student grades with periods, subjects, and enrollment records using SQLite.

## Tech Stack
- **Frontend**: React 19, React Router 7, TypeScript, Vite 7
- **Backend**: Rust, Tauri 2, SQLx (SQLite), tracing, thiserror
- **Styling**: CSS Modules

---

## Build Commands

### Frontend
```bash
npm run dev           # Development server
npm run build         # Build for production
npm run preview       # Preview production build
npm run tauri dev     # Run Tauri in development mode
npm run tauri build   # Build Tauri for production
npx tsc --noEmit      # TypeScript type check
```

### Rust Only
```bash
cd src-tauri && cargo build    # Build Rust code
cd src-tauri && cargo run      # Run Rust code
cd src-tauri && cargo test test_name  # Run single test
```

---

## Code Style

### General
- **Language**: Spanish for UI text and some identifiers
- **Line length**: Under 100 characters when practical
- **No trailing whitespace**
- **Meaningful, descriptive names**

### TypeScript / React

#### Imports
```typescript
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { MenuLateral, Home } from "./view/index.tsx";
import { Periodos } from "./componentes/index";
import styles from "./App.module.css";
```
- Order: external libraries → internal modules → styles
- Use named exports from index files

#### Naming
- **Components**: PascalCase (`MateriaCard.tsx`)
- **Files**: PascalCase for components, kebab-case otherwise
- **Variables/functions**: camelCase
- **CSS Modules**: kebab-case (`App.module.css`)

#### Component Structure
```typescript
import React from "react";
import styles from "./ComponentName.module.css";

interface Props {
  title: string;
  onSubmit: (data: DataType) => void;
}

export function ComponentName({ title, onSubmit }: Props) {
  return (
    <div className={styles.container}>
      <h1>{title}</h1>
    </div>
  );
}
```

#### Types
- TypeScript strict mode enabled
- Prefer interfaces over types for objects
- Use `type` for unions/intersections

#### Error Handling
- Use try/catch for async operations
- Display user-friendly error messages in UI

---

### Rust Backend

#### Module Structure
```
src-tauri/src/
├── lib.rs           # Entry point, Tauri setup
├── handler/         # Tauri command handlers
├── service/         # Business logic
├── repository/      # Database queries
├── modelos/         # Data models (entities)
├── database/        # DB connection/pool
├── error/           # Error types
└── validation/      # Input validation
```

#### Naming
- **Functions/variables**: snake_case (`crear_materia_service`)
- **Types/Structs**: PascalCase (`DbError`, `Materias`)
- **Files**: snake_case (`materia_service.rs`)
- **Modules**: snake_case directories

#### Error Handling
Use `DbError` enum and return `Result<T, DbError>`:

```rust
#[derive(Debug, serde::Serialize)]
#[serde(tag = "Type", content = "message")]
pub enum DbError {
    Connection(String),
    Query(String),
    Database(String),
    Validation(String),
}

pub async fn crear_materia_service(
    pool: &SqlitePool,
    materia: CrearMateria,
) -> Result<Materias, DbError> {
    if materia.nombre.trim().is_empty() {
        return Err(DbError::Validation("El nombre no puede estar vacio".into()));
    }
    Ok(result)
}
```

#### Tauri Commands
```rust
#[tauri::command]
pub async fn crear_materia_handler(
    pool: State<'_, SqlitePool>,
    materia: CrearMateria,
) -> Result<Materias, DbError> {
    crear_materia_service(&pool, materia).await
}
```

---

## Database
- **SQLite** via SQLx - models in `src-tauri/src/modelos/entidades.rs`

## Creating a New Entity
1. Add entity in `modelos/entidades.rs` 2. Add repository → service → handler
3. Register command in `lib.rs` 4. Create frontend component in `src/componentes/` 5. Add route in `App.tsx`

---

## Notes
- No ESLint/Prettier - use TypeScript strict mode
- App uses Spanish for UI labels
