# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

AI and software engineers prototyping, inspecting, and debugging multi-step LLM pipelines in a calm, studio-grade workspace.

## Product Purpose

Conduit is a spatial, node-based Directed Acyclic Graph (DAG) workflow engine that lets engineers visually wire prompt inputs, LLM inference nodes, and output renderers, validate acyclic integrity (Kahn's algorithm), and observe live per-node execution telemetry over Server-Sent Events (SSE).

## Positioning

Instead of opaque linear scripts or bloated SaaS builders, Conduit pairs deterministic topological validation and sub-second SSE telemetry with a quiet, legible spatial canvas where every node's state, latency, and output can be inspected directly.

## Operating Context

Used on desktop web (with mobile drawer fallback) during active engineering work—typically in a warm daylight studio environment by default, with an explicit dark-mode toggle for low-light sessions. Engineers add or drag nodes from the left menu, wire edges on the React Flow canvas, configure model/system prompts or API keys, execute pipelines, and inspect outputs and timings.

## Capabilities and Constraints

- Stack: Next.js 16.5 (App Router), React 19, `@xyflow/react` v12, Zustand, Tailwind CSS v4, Lucide icons, and a FastAPI + Uvicorn SSE backend (`http://localhost:8000`).
- Preserved layout & functionality: Keep the existing workspace shell (`TopBar` on top, collapsible `Sidebar` on left, `WorkflowCanvas` + `CanvasToolbar` in center, `StatusFooter` on bottom), all existing modals, keyboard shortcuts, theme toggle, hover tooltips, drag-and-drop node creation, and `/api/execute` SSE streaming intact.
- Redesign scope: Replace the visual language across the frontend—removing all AI-style purple/violet-to-blue gradients and generic dark SaaS styling in favor of a more human, warm daylight studio aesthetic by default (with a cohesive dark mode).

## Brand Commitments

- Product name: **Conduit** (`DAG Workflow Engine`).
- Attribution: `Engineered by Sreerag P P` in the status footer.
- Anti-goal: Zero purple/violet-blue AI gradients, zero neon cyber glow, zero over-engineered layout churn.

## Evidence on Hand

- Existing frontend implementation in `app/`, `components/`, `store/`, `hooks/`, `types/`, and `README.md`.
- Existing FastAPI DAG execution engine in `backend/`.

## Product Principles

- **Calm clarity under complexity:** Pipeline structure, node state, and latency read at a glance without visual noise.
- **Human tactile craft:** Surfaces, borders, typography, and motion feel grounded and intentional rather than synthetic AI chrome.
- **Familiarity & restraint:** Standard IDE/canvas ergonomics stay predictable; the interface recedes so the workflow graph leads.
- **Responsive honesty:** Every control gives immediate tactile feedback and states errors, progress, and operational health plainly.
