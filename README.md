# Real-Time Lecture Companion

A modular, beginner-friendly web application designed to support lectures with a React/TypeScript frontend and a FastAPI/Python backend, using native browser APIs, standard library logging, and SQLite with SQLAlchemy.

## Overview

**Real-Time Lecture Companion** is currently in **Phase 1: Project Foundation & Environment**. It separates the client (`frontend/`) and server (`backend/`) so core HTTP, WebSocket, database, logging, and UI foundations can be verified before adding audio capture, transcription, AI summarization, and interactive graphs.

## Purpose and Planned Functionality

### Purpose
Provide a local-first lecture workspace where students or instructors can manage courses and lectures, verify live connectivity, and eventually review transcripts and visual concept maps without relying on external monitoring SDKs.

### Planned Functionality (Not Yet Implemented)
- **Speech recognition**: Live audio ingestion and transcription via Faster-Whisper.
- **Audio processing**: Media/stream normalization and chunking via FFmpeg.
- **AI & topic detection**: Lecture summaries, key concepts, and topic segmentation using Gemma via Ollama.
- **Mind maps**: Interactive node-and-edge concept graphs using React Flow.
- **Full CRUD & persistence workflows**: End-to-end API routes and UI flows wired to `Course`, `Lecture`, transcript, and artifact records in SQLite.
- **Expanded automated test suites**: Additional Pytest (backend) and Vitest (frontend) test files and CI checks.

## Current Implementation Status

Implemented in Phase 1:
- **React frontend**: Initialized with Vite, TypeScript, and Tailwind CSS v4, including a responsive sidebar (`SideBar.tsx`), header (`Header.tsx`), dashboard view (`DashBoardView.tsx`), and `ErrorBoundary` / `ErrorAlert` components.
- **FastAPI backend**: Initialized with `CORSMiddleware`, lifespan startup/shutdown hooks, request-logging middleware (`request_logging.py`), and centralized JSON exception handlers (without exposing stack traces).
- **Database layer**: SQLite + SQLAlchemy 2.0 ORM setup with `connection.py`, `models.py`, and `init_db.py` initialized against `backend/app.db`.
- **HTTP health communication**: `GET /health` endpoint, native `fetch` API wrapper (`api.ts`), typed health check (`health.ts`), and header connection-status indicator (`ConnectionStatus.tsx`).
- **WebSocket foundation**: `/ws` endpoint accepting connections, sending a welcome payload, echoing text messages, and handling disconnects cleanly, paired with a native browser `WebSocket` client (`websocket.ts`) and dashboard tester (`WebSocketTester.tsx`).
- **Error handling & logging**: Python `logging` configuration (`logging_config.py`) and client-side `logger.ts` utility.
- **Initial backend test**: `backend/tests/test_health.py`.

## Technology Stack

| Layer | Technology | Role in Project | Status |
| :--- | :--- | :--- | :--- |
| Frontend | React, Vite, TypeScript | UI and client state | Implemented (foundation) |
| Styling | Tailwind CSS v4 | Utility styling | Implemented |
| Backend | Python, FastAPI | REST API and WebSocket server | Implemented (foundation) |
| Transport | HTTP REST, native WebSockets | Health checks and live text exchange | Implemented (foundation) |
| Database | SQLite, SQLAlchemy 2.0 | Local relational storage | Initialized |
| Logging | Python `logging`, client `logger.ts` | Diagnostics (no external APM/Sentry) | Implemented |
| Speech-to-Text | Faster-Whisper | Lecture transcription | Planned |
| Audio | FFmpeg | Audio preprocessing | Planned |
| AI / Topics | Gemma via Ollama | Summarization & topic detection | Planned |
| Mind Maps | React Flow | Interactive concept graphs | Planned |
| Testing | Pytest, Vitest | Backend & frontend tests | Initial Pytest file present; Vitest pending verification |
| VCS | Git, GitHub | Source control | In use |

## Project Folder Structure

```text
project1/
├── .gitignore
├── README.md
├── .vscode/
│   └── settings.json
├── backend/
│   ├── .env
│   ├── app.db
│   ├── venv/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py
│   │   ├── core/
│   │   │   ├── __init__.py
│   │   │   └── logging_config.py
│   │   ├── database/
│   │   │   ├── __init__.py
│   │   │   ├── connection.py
│   │   │   ├── init_db.py
│   │   │   └── models.py
│   │   └── middleware/
│   │       ├── __init__.py
│   │       └── request_logging.py
│   └── tests/
│       └── test_health.py
└── frontend/
    ├── .env
    ├── .env.example
    ├── .gitignore
    ├── eslint.config.js
    ├── index.html
    ├── package-lock.json
    ├── package.json
    ├── README.md
    ├── tsconfig.app.json
    ├── tsconfig.json
    ├── tsconfig.node.json
    ├── vite.config.ts
    ├── public/
    │   ├── favicon.svg
    │   └── icons.svg
    └── src/
        ├── App.css
        ├── App.tsx
        ├── index.css
        ├── main.tsx
        ├── assets/
        │   ├── hero.png
        │   ├── react.svg
        │   └── vite.svg
        ├── components/
        │   ├── ConnectionStatus.tsx
        │   ├── DashBoardView.tsx
        │   ├── ErrorAlert.tsx
        │   ├── ErrorBoundary.tsx
        │   ├── Header.tsx
        │   ├── SideBar.tsx
        │   └── WebSocketTester.tsx
        ├── services/
        │   ├── api.ts
        │   ├── health.ts
        │   └── websocket.ts
        ├── types/
        │   └── navigation.ts
        └── utils/
            └── logger.ts