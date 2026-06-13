<div align="center">
  <br />
  <h1>💠 Genesis 2.0 💠</h1>
  <p>
    <strong>Institutional-Grade Equity Analytics & Algorithmic Trading Dashboard</strong>
  </p>
  <p>
    A high-performance, real-time market intelligence platform built specifically for Indian retail traders and quantitative analysts. Bringing the power of a Bloomberg Terminal into a sleek, web-based OLED interface.
  </p>

  <p align="center">
    <a href="https://nextjs.org"><img src="https://img.shields.io/badge/Next.js-16.2.9-black?style=for-the-badge&logo=next.js" alt="Next.js" /></a>
    <a href="https://react.dev"><img src="https://img.shields.io/badge/React-19-blue?style=for-the-badge&logo=react" alt="React" /></a>
    <a href="https://tailwindcss.com"><img src="https://img.shields.io/badge/Tailwind_CSS-v4-38B2AC?style=for-the-badge&logo=tailwind-css" alt="Tailwind CSS" /></a>
    <a href="https://neon.tech"><img src="https://img.shields.io/badge/PostgreSQL-Neon-336791?style=for-the-badge&logo=postgresql" alt="PostgreSQL" /></a>
  </p>
</div>

<br />

## 📖 Table of Contents
- [The Vision](#-the-vision)
- [Core Modules](#-core-modules)
- [Technology Architecture](#-technology-architecture)
- [Getting Started](#-getting-started)
- [Environment Configuration](#-environment-configuration)
- [Design System](#-design-system)

---

## 👁️ The Vision

Retail traders often rely on fragmented tools: one app for charting, another for news, and complex Python scripts for backtesting. **Genesis 2.0** unifies these workflows. It combines ultra-fast live market data, AI-driven sentiment analysis, order-flow microstructure, and machine learning forecasting into a single, cohesive, terminal-like web application.

---

## ⚡ Core Modules

Genesis 2.0 is divided into 5 distinct analytical engines:

### 1. 📊 Live Market Dashboard
- **Real-Time Telemetry:** Tracks Nifty 50, Sensex, and individual equities via a high-speed Yahoo Finance v8 proxy.
- **Interactive Charting:** Powered by TradingView's `lightweight-charts` for seamless, 60fps candlestick rendering.
- **Live News Matrix:** Aggregates top financial RSS feeds to deliver breaking market news.

### 2. 🧠 Gemini AI Intelligence Brief
- **Automated Analyst:** Integrates Google's **Gemini 1.5 Flash** AI to read live news and your portfolio holdings.
- **Structured Output:** Automatically generates institutional-grade JSON reports detailing market sentiment, sector moves, and actionable trader insights.

### 3. 🔬 Microstructure Engine *(In Development)*
- **Volume Profile (VPVR):** Calculates Point of Control (POC) and Value Area High/Low based on tick data.
- **Delta Ledger:** Tracks order flow imbalances, cumulative delta, and calculates a composite "Market Health Score".

### 4. 🌍 Macrostructure Engine *(In Development)*
- **Smart Money Concepts (SMC):** Programmatic detection of structural market shifts including Break of Structure (BOS), Change of Character (ChoCh), and Fair Value Gaps (FVG).

### 5. 🤖 ML Lab *(In Development)*
- **Predictive Modeling:** Run serverless Random Forest, LSTM, and Linear Regression models to forecast 5-day price trajectories based on technical indicators (RSI, EMA, ATR).

---

## 🏗 Technology Architecture

Genesis 2.0 is built on a modern, edge-ready tech stack designed for zero-latency data processing:

| Layer | Technology | Purpose |
| :--- | :--- | :--- |
| **Frontend Framework** | Next.js 16 (App Router) | Server-side rendering and API routing |
| **UI Library** | React 19 | Component lifecycle and concurrent rendering |
| **Styling** | Tailwind CSS v4 | Utility-first styling with custom OLED-dark variables |
| **State Management** | Zustand | Lightweight global state with localStorage persistence |
| **Database** | PostgreSQL (Neon.tech) | Storing user portfolios, cached ML forecasts, and SMC events |
| **Authentication** | Firebase (Client + Admin) | Secure Google OAuth and email/password login |
| **AI Integration** | Google Generative AI | Powering the Gemini Market Brief engine |
| **Charting** | lightweight-charts v5 | Canvas-based, ultra-fast financial charting |

---

## 🚀 Getting Started

Follow these instructions to set up the project locally on your machine.

### Prerequisites
- Node.js 18.x or higher
- Git
- A Firebase Project (for Authentication)
- A Neon.tech PostgreSQL Database
- A Google Gemini API Key

### 1. Clone the Repository
```bash
git clone https://github.com/yourusername/genesis2.0.git
cd genesis2.0
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a file named `.env.local` in the root of the project and populate it using the table in the [Environment Configuration](#-environment-configuration) section below.

### 4. Run the Development Server
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser to view the application.

---

## 🔐 Environment Configuration

To run the application, you must provide the following environment variables in `.env.local`:

```env
# -----------------------------------------------------------------------------
# 1. GOOGLE AI (Required for Intelligence Briefs)
# -----------------------------------------------------------------------------
GEMINI_API_KEY=your_gemini_api_key_here

# -----------------------------------------------------------------------------
# 2. DATABASE (Required for Portfolio storage)
# -----------------------------------------------------------------------------
DATABASE_URL=postgres://user:password@ep-cool-db-123456.region.aws.neon.tech/neondb

# -----------------------------------------------------------------------------
# 3. FIREBASE SERVER ADMIN (Required for backend token verification)
# -----------------------------------------------------------------------------
FIREBASE_PROJECT_ID=your_firebase_project_id
FIREBASE_CLIENT_EMAIL=your_service_account_email@...
FIREBASE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----\nYourKeyHere\n-----END PRIVATE KEY-----\n"

# -----------------------------------------------------------------------------
# 4. FIREBASE CLIENT (Required for frontend Login UI)
# -----------------------------------------------------------------------------
NEXT_PUBLIC_FIREBASE_API_KEY=your_api_key
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
NEXT_PUBLIC_FIREBASE_PROJECT_ID=your_project_id
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
NEXT_PUBLIC_FIREBASE_APP_ID=your_app_id
```

---

## 🎨 Design System

Genesis uses a strict "OLED Terminal" design language to reduce eye strain for traders staring at screens all day:

- **Backgrounds:** True black (`#000000`) bases with slightly elevated surface panels (`#0a0a0a`).
- **Accents:** High-contrast contextual colors: 
  - 🟢 Bullish/Buy: `#00ff87`
  - 🔴 Bearish/Sell: `#ff3a5c`
  - 🟡 Neutral/Hold: `#f59e0b`
- **Typography:** 
  - `Space Grotesk` for all structural headers and UI labels.
  - `JetBrains Mono` for precise alignment of all numerical market data.
  - `Inter` for highly readable prose and news descriptions.

---

<div align="center">
  <p>Built for the modern quantitative trader.</p>
</div>
