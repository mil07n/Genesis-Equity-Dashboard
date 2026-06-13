# Genesis 2.0 Context

## Project State
The project is structurally complete regarding the primary analytics modules. 

**Completed Core Features:**
- ✅ **Authentication**: Firebase Google + Email Auth with protected routes.
- ✅ **Database**: PostgreSQL (Neon.tech) with tables for `portfolio_entries`, `watchlist`, `notes`, `ml_forecasts`, and `structural_events`.
- ✅ **Market Data**: Yahoo Finance `/api/market` proxy integration providing OHLCV data.
- ✅ **News & AI**: RSS feed parser + Gemini AI structured briefing.
- ✅ **Dashboard**: Core summary, allocation charting, news matrix, and AI brief.
- ✅ **Portfolio**: Full ledger tracking, value calculation, and CRUD operations against PostgreSQL.
- ✅ **Macrostructure Module**: Complete overlay system (EMA, BOS, ChoCh, FVG, OB) rendering on top of lightweight-charts with interactive toggles and event logging.
- ✅ **Microstructure Module**: VPVR volume distribution panel, delta order-flow ledger, and 0-100 composite health scoring gauge.
- ✅ **ML Lab Module**: Client-configured linear regression engine generating 5-day predictive curves and simulated hold-out backtest validation metrics (Win Rate, Profit Factor, Drawdown).

## Outstanding Polish (Phase 8)
- Implement application-wide error boundaries.
- Fine-tune responsive layouts for mobile viewports (currently desktop-first).
- Vercel production deployment and environment variable validation.
- Potentially swap the simplified TS linear regression for the actual Python serverless scikit-learn model once deployed.
