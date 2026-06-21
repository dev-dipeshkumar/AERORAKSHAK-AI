# AeroRakshak AI — Satellite-Powered Air Quality Intelligence for India

AeroRakshak AI is a production-quality, satellite-powered air quality intelligence dashboard designed for the **Bhartiya Antariksh Challenge PS3: Surface AQI & HCHO Hotspots**. 

The application fuses simulated **INSAT-3D sounder telemetry** and **TROPOMI satellite column gas densities** with **CPCB ground sensor measurements** to generate real-time surface-level AQI contours and Formaldehyde (HCHO) chemical anomaly warning maps.

---

## 🛰️ System Architecture

The project consists of a high-fidelity React frontend dashboard and a lightweight Python Flask microservice backend.

```
┌────────────────────────────────────────────────────────────────────────┐
│                              AERORAKSHAK AI                            │
│                              (React Frontend)                          │
├────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────┐            ┌──────────────────────────┐  │
│  │   National Spatial Map   │◄──────────►│  Active Hotspots Sidebar │  │
│  │  (Leaflet Radar Overlay) │            │  (Top 5 Threat Regions)  │  │
│  └─────────────▲────────────┘            └──────────────────────────┘  │
│                │                                                       │
│  ┌─────────────▼────────────┐            ┌──────────────────────────┐  │
│  │   Live AI Calibration    │            │  Incident Command Panel  │  │
│  │    Simulator Console     │            │  (Emergency Directives)  │  │
│  └─────────────▲────────────┘            └─────────────▲────────────┘  │
└────────────────┼───────────────────────────────────────┼───────────────┘
                 │ (REST API / CORS)                     │
                 ▼                                       ▼
┌────────────────────────────────────────────────────────────────────────┐
│                       LIGHTWEIGHT FLASK BACKEND                        │
├────────────────────────────────────────────────────────────────────────┤
│  ┌──────────────────────────┐            ┌──────────────────────────┐  │
│  │  /api/cities & hotspots  │            │      /api/predict        │  │
│  │   (Observational Feeds)  │            │   (ML Regressive Model)  │  │
│  └──────────────────────────┘            └──────────────────────────┘  │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack & Dependencies

### Frontend (React Dashboard)
* **Vite + React JS**: Core UI engine.
* **Leaflet JS**: Geospatial radar map display.
* **Lucide Icons**: Futuristic telemetry iconography.
* **Custom SVG Charting**: Responsive data visualization.
* **CSS3 Custom Variables**: Dark glassmorphic ISRO-style styling.

### Backend (Python Server)
* **Python 3.13**: Runtime.
* **Flask & Flask-CORS**: API microservices.

---

## 🚀 Getting Started

To run AeroRakshak AI locally, follow the steps below to start both the Python backend and Vite frontend:

### 1. Launch the Python Backend
1. Open a terminal and navigate to the project directory:
   ```bash
   cd "e:\Space Mission\backend"
   ```
2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```
3. Run the Flask server:
   ```bash
   python app.py
   ```
   *The backend will boot on `http://127.0.0.1:5000`.*

### 2. Launch the React Frontend
1. Open a second terminal and navigate to the root directory:
   ```bash
   cd "e:\Space Mission"
   ```
2. Install Node packages:
   ```bash
   npm install
   ```
3. Start the Vite development server:
   ```bash
   npm run dev
   ```
   *Open **[http://localhost:5173/](http://localhost:5173/)** in your browser.*

---

## 🔮 Telemetry Calibration & ML Logic

The `/api/predict` endpoint simulates a Random Forest regression calibrating satellite columnar densities to breathing-zone surface AQI:

$$\text{AQI}_{\text{predicted}} = 0.45 \times \text{AQI}_{\text{baseline}} + 4.2 \times \text{HCHO} + 3.6 \times \text{NO}_2 + 0.4 \times \text{Temp} - 1.5 \times \text{Wind} + 0.12 \times \text{Humidity}$$

### Threat State Parameters
* **AQI $\ge 300$**: **Critical** (Triggers GRAP Stage IV Emergency Actions).
* **AQI $200$ to $299$**: **High** (Triggers GRAP Stage III Heavy Vehicle diversion & industrial halts).
* **AQI $100$ to $199$**: **Moderate** (Triggers GRAP Stage II Road mist sprays).
* **AQI $< 100$**: **Low** (Triggers GRAP Stage I General monitoring).

---

## 🎯 Hackathon Presentation Demo Script

Use this step-by-step script to deliver a premium demonstration to hackathon judges:

### ⏱️ Stage 1: The ISRO Mission Control Vibe (0 - 30 seconds)
1. Open the page and showcase the dark-theme layout. Point out the glowing indicators:
   - "Satellite Link Active", "INSAT-3D Orbit Angle", and the **"API: Online"** indicator showing live communication with our Flask server.
2. Explain the mission statement: AeroRakshak AI fuses satellite gas retrievals with ground monitors to solve Bhartiya Antariksh Challenge PS3.

### ⏱️ Stage 2: Geospatial Radar & Sidebar Synchronization (30s - 1m 15s)
1. Show the India map. Point out the pulsing pins. Explain that pin colors dynamically represent risk levels (Green=Low, Yellow=Moderate, Orange=High, Red=Critical).
2. Click the **Delhi (NCR)** pin. Show the custom popup details. Notice how the Incident Command dropdown and coordinates telemetry at the bottom right immediately snap to Delhi.
3. Click the **"Patna - Danapur Brick Kiln Belt"** card in the Active Hotspots sidebar. Show the map executing a smooth `flyTo` animation, zooming in on Patna's coordinates and opening its popup.

### ⏱️ Stage 3: Dynamic Incident Command Directives (1m 15s - 2m)
1. Select **Bengaluru** in the Focus City dropdown. Point out that the Threat state is "Low" and all Emergency directives (Health, Traffic, Industrial, School) show **"NORMAL CONDITIONS"**.
2. Select **Delhi (NCR)**. Show how the Threat state updates to "Critical" and emergency orders immediately flip to **"ACTIVE DIRECTIVES"**, showcasing actions like converting schools online, banning diesel generators, and implementing heavy truck detours.

### ⏱️ Stage 4: Live AI Calibration Simulator (2m - 2m 45s)
1. Scroll to the **Model Validation Engine**. Explain the statistical verification panel (MAE, RMSE, $R^2$ correlation) and point to the custom SVG chart comparing predicted vs ground readings.
2. Focus on the **Live AI Calibration Simulator** sliders. 
3. Move the **Sat HCHO** slider up to `65 ppb` and the **Sat NO2** slider up to `80 ppb`. Watch the predicted AQI gauge recalculate instantly in real-time. Show how the risk badge shifts to crimson "Critical" and updates the executive directive text dynamically.

### ⏱️ Stage 5: Executive Dossier PDF Export (2m 45s - 3m 30s)
1. Under the Incident Command panel, click **Generate Mission Report**.
2. Show the official "Bhartiya Antariksh Technical Dossier" modal overlay. Showcase the structured meteorological details, the signature from the Chief Scientist, and the "Approved for Action" stamp.
3. Click **Print / Save PDF** to trigger the browser printing layout.

### ⏱️ Stage 6: Enterprise Robustness Check (3m 30s - 4m)
1. Terminate the Flask server in your backend terminal.
2. Refresh the React dashboard. Show that the app loads instantly, and the header indicator changes to **"API: Offline (Local)"** in orange.
3. Show that all map interactions, sidebar syncing, and the AI Calibration Simulator continue to calculate and operate seamlessly using local fallback variables, proving production-level stability.
