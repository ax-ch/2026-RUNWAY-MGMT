# Assignment 11-1: Objective 1 — High-Fidelity Wireframe Design Specification

## 1. Design Specification Table (Victoria's Secret Palette)

| Component | Answer |
| :--- | :--- |
| **Main Color & Secondary Color** | **Main Colors:**<br>• VS Runway Noir (Background): `#0B0A0E`<br>• Backstage Velvet (Card / Surface): `#16131D`<br>• VS Signature Pink (Primary CTA & Active Tab): `#E6007E`<br><br>**Secondary Colors:**<br>• VS Blush Pink (Soft Accent / Hover / Subtitles): `#F9B4D0`<br>• Angel Gold (Wings & VIP Highlights): `#D4AF37`<br>• Silk White (Primary Text): `#FAF8FB`<br>• Muted Rose-Gray / Velvet Border: `#9E95A8` / `#2D2638`<br><br>**Status Badges (NFR-3):**<br>• Ready / Free: `#10B981` (Emerald Green)<br>• Live / Walking / On Runway: `#E6007E` (VS Pink)<br>• Dressing / Queued / Upcoming: `#F59E0B` (Amber Gold)<br>• Finished / Done: `#6B7280` (Neutral Gray) |
| **Main Font & Secondary Font** | • **Main Font (Headings, Act Banners, KPIs):** `Plus Jakarta Sans` (with `Playfair Display` for the Victoria's Secret brand title)<br>• **Secondary Font (Body, Tables, Inputs, Badges):** `Inter` |
| **Navigation Flow for Each Use Case** | • **Entry / Authentication:** `Screen 1 (Login & Register)` → Choose Role (`Show Director` or `Wardrobe Stylist`) → `Enter Runway Management` → `Screen 2 (Live Cue Board)`<br>• **UC-1 (Manage Models):** `Screen 2` → Click `Angels` tab → `Screen 5 (Model Management)` → Search / Filter / `+ Add New Angel` / `Edit` / `Delete`<br>• **UC-2 (Manage Wings Inventory):** `Screen 2` → Click `Wings` tab → `Screen 4 (Wings Inventory Vault)` → Search / Filter / `+ Add New Entry` / `Edit` / `Delete`<br>• **UC-3 (Manage Runway Segments):** `Screen 2` → Click `Segments` tab → `Screen 6 (Runway Segment Scheduler)` → Search / Filter / `+ Add New Segment` / `Edit` / `Delete`<br>• **UC-4 (Configure Runway Cues):** `Screen 2 (Live Cue Board)` → Click `+ Add New Cue` or `Edit` / `Delete` on cue card → Updates live cue queue<br>• **UC-5 (Dispatch Model to Runway):** `Screen 2` → Click `DISPATCH` on a `QUEUED` cue → `Screen 3 (Pre-Flight Runway Safety Check Modal)` → Verifies Act Live, Wings Free, Angel Qualified → Click `Dispatch to Runway` → Cue updates to `WALKING`<br>• **UC-6 (Complete Runway Walk):** `Screen 2` → Click `Complete Walk` on a `WALKING` cue → Updates Model to `Finished` and frees Wings (`Free`)<br>• **UC-7 (Reset Live Session):** Any screen header → Click `Reset Session` → `Screen 7 (Session Reset Control Modal)` → Click `Reset Session` → Restores default mock data |
| **Reusable Elements** | • **Buttons:** Primary (`#E6007E`), Secondary (`#1E1928` with `#2D2638` border), Gold Action (`#D4AF37`), Danger (`#EF4444`), Action Pills (`DISPATCH`, `Complete Walk`)<br>• **Cards:** Runway Cue Card (Order `#`, Angel, Wings + weight, Status Badge, Action) & Backstage KPI Summary Card (`Angels Ready / Active`, `Wings in Use`)<br>• **Search Bar & Filters:** Rounded dark search input with icon + status/category dropdown filters<br>• **Status Badges:** Color-coded pills (`Ready`, `Dressing`, `On Runway`, `Finished`, `Live`, `Queued`, `Walking`, `Done`)<br>• **Data Tables:** Bordered dark tables with inline `Edit` / `Delete` buttons<br>• **Modals & Header:** Persistent Header Bar (Current Act banner, Crew Role pill, `Reset Session`) + 4-tab navigation + Safety Check & Reset modals |

## 2. High-Fidelity Wireframes (7 Screens)
All 7 screens from `wireframes/` are implemented with this exact Victoria's Secret design system in `frontend/`:
1. **Screen 1**: Login & Register (`LoginScreen.jsx`)
2. **Screen 2**: Main Dashboard — Live Cue Board (`App.jsx` → `cues` tab)
3. **Screen 3**: Runway Dispatch Modal (`DispatchModal.jsx`)
4. **Screen 4**: Wings Inventory Vault (`App.jsx` → `wings` tab)
5. **Screen 5**: Model (Angel) Management (`App.jsx` → `angels` tab)
6. **Screen 6**: Runway Segment Scheduler (`App.jsx` → `segments` tab)
7. **Screen 7**: Session Reset Control Modal (`ResetModal.jsx`)
