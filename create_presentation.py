import sys
import subprocess

# Auto-install python-pptx if missing
try:
    import pptx
except ImportError:
    print("Installing python-pptx library...")
    try:
        subprocess.check_call([sys.executable, "-m", "pip", "install", "python-pptx"])
        import pptx
    except Exception as e:
        print(f"Could not install python-pptx automatically: {e}")
        print("Please install it manually using: pip install python-pptx")
        sys.exit(1)

from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.text import PP_ALIGN

prs = Presentation()

# Set slide dimensions to widescreen 16:9
prs.slide_width = Inches(13.33)
prs.slide_height = Inches(7.5)

# Color constants (AeroRakshak Dark Theme)
BG_COLOR = RGBColor(6, 10, 19)       # #060a13
TEXT_PRIMARY = RGBColor(248, 250, 252) # #f8fafc
TEXT_MUTED = RGBColor(148, 163, 184)   # #94a3b8
ACCENT_CYAN = RGBColor(0, 245, 255)    # #00f5ff
ACCENT_ORANGE = RGBColor(249, 115, 22) # #f97316

def apply_background(slide):
    background = slide.background
    fill = background.fill
    fill.solid()
    fill.fore_color.rgb = BG_COLOR

# Slide 1: Title
blank_slide_layout = prs.slide_layouts[6]
slide1 = prs.slides.add_slide(blank_slide_layout)
apply_background(slide1)

# Add title box
txBox = slide1.shapes.add_textbox(Inches(1), Inches(2), Inches(11.33), Inches(3.5))
tf = txBox.text_frame
tf.word_wrap = True

p = tf.paragraphs[0]
p.text = "AERORAKSHAK AI"
p.font.name = 'Arial'
p.font.size = Pt(54)
p.font.bold = True
p.font.color.rgb = ACCENT_CYAN
p.alignment = PP_ALIGN.LEFT

p2 = tf.add_paragraph()
p2.text = "Satellite Air Quality Intelligence & Hotspot Tracking Command Center"
p2.font.name = 'Arial'
p2.font.size = Pt(22)
p2.font.color.rgb = TEXT_PRIMARY
p2.alignment = PP_ALIGN.LEFT

p3 = tf.add_paragraph()
p3.text = "\nBhartiya Antariksh Hackathon 2026 — Problem Statement 3 (PS3)"
p3.font.name = 'Arial'
p3.font.size = Pt(16)
p3.font.color.rgb = ACCENT_ORANGE
p3.alignment = PP_ALIGN.LEFT

# Add notes
slide1.notes_slide.notes_text_frame.text = (
    "AeroRakshak AI is a spatial intelligence platform designed for the Bhartiya Antariksh Hackathon PS3.\n\n"
    "Technical: Fuses INSAT-3D sounders, Sentinel-5P TROPOMI columnar data, and CPCB ground feeds.\n"
    "Newbie-Friendly: Like a national security radar, but tracking crop fires and pollution instead of planes."
)

# Function to add standard slides
def add_custom_slide(title, points, notes, accent_points=None):
    slide = prs.slides.add_slide(blank_slide_layout)
    apply_background(slide)
    
    # Title
    txBox = slide.shapes.add_textbox(Inches(0.75), Inches(0.5), Inches(11.83), Inches(1))
    tf = txBox.text_frame
    p = tf.paragraphs[0]
    p.text = title
    p.font.name = 'Arial'
    p.font.size = Pt(36)
    p.font.bold = True
    p.font.color.rgb = ACCENT_CYAN
    
    # Left Content Column (Bullet points)
    contentBox = slide.shapes.add_textbox(Inches(0.75), Inches(1.8), Inches(6.5), Inches(5))
    ctf = contentBox.text_frame
    ctf.word_wrap = True
    
    for i, pt in enumerate(points):
        p_pt = ctf.paragraphs[0] if i == 0 else ctf.add_paragraph()
        p_pt.text = "• " + pt
        p_pt.font.name = 'Arial'
        p_pt.font.size = Pt(18)
        p_pt.font.color.rgb = TEXT_PRIMARY
        p_pt.space_after = Pt(14)
        
    # Right Column (Hackathon Perspective / Highlights)
    if accent_points:
        rightBox = slide.shapes.add_textbox(Inches(7.75), Inches(1.8), Inches(4.83), Inches(5))
        rtf = rightBox.text_frame
        rtf.word_wrap = True
        
        # Title of highlight
        hp = rtf.paragraphs[0]
        hp.text = "HACKATHON PERSPECTIVE"
        hp.font.name = 'Arial'
        hp.font.size = Pt(16)
        hp.font.bold = True
        hp.font.color.rgb = ACCENT_ORANGE
        hp.space_after = Pt(10)
        
        for pt in accent_points:
            p_apt = rtf.add_paragraph()
            p_apt.text = "» " + pt
            p_apt.font.name = 'Arial'
            p_apt.font.size = Pt(14)
            p_apt.font.color.rgb = TEXT_MUTED
            p_apt.space_after = Pt(10)
            
    # Notes
    slide.notes_slide.notes_text_frame.text = notes
    return slide

# Slide 2: Why We Chose PS3
add_custom_slide(
    "Why Choose PS3? (Satellites & Stubble)",
    [
        "PS3 deals with a major seasonal environmental crisis: Stubble Burning.",
        "Other challenges are academic; PS3 has a direct impact on public health.",
        "Abundant datasets: Direct access to INSAT-3D and Sentinel-5P columnar telemetry.",
        "Combines multiple disciplines: Spatial interpolation, deep learning, and atmospheric physics."
    ],
    (
        "Why Choose PS3 over others?\n\n"
        "Technical: Fuses multi-sensor telemetry (INSAT AOD, TROPOMI trace gases) and weather variables.\n"
        "Newbie-Friendly: Other topics are like counting rocks. This helps predict where smoke chokes a city tomorrow."
    ),
    [
        "Targeted Stubble fires & HCHO hotspots.",
        "Calibrates space columns with ground reality.",
        "Provides direct actionable mitigation alerts."
    ]
)

# Slide 3: Spatial Calibration Pipeline
add_custom_slide(
    "Spatial Calibration Pipeline (Objective 1)",
    [
        "Calibrates total atmospheric column measurements with ground-level sensors.",
        "Uses a 9-parameter RandomForestRegressor for surface predictions.",
        "Integrates weather variables (Planetary Boundary Layer Height, Wind, Humidity).",
        "Includes hyperparameter dials representing Conv1D/LSTM spatial-temporal networks."
    ],
    (
        "Objective 1: Spatial Calibration\n\n"
        "Technical: Deduces surface PM2.5 from column AOD and meteorology.\n"
        "Newbie-Friendly: Satellites see the 'total fog'. Our AI calculates how much settles on the streets."
    ),
    [
        "Fuses INSAT-3D AOD & Sentinel gases.",
        "Correlates with CPCB ground monitoring nodes.",
        "Achieves R² = 0.833 correlation score."
    ]
)

# Slide 4: GIS Buffers & Hotspot Overlays
add_custom_slide(
    "Interactive GIS Map & Buffers",
    [
        "Renders Leaflet-based spatial mapping interface.",
        "Draws glowing 40km buffers around CPCB ground monitoring stations.",
        "Plots active crop fire belts and forest hotspots as dotted GIS polygons.",
        "Features tooltips showing active fire counts, wind bearing, and gas densities."
    ],
    (
        "GIS & Mapping Layer\n\n"
        "Technical: Spatial boundary constraints and buffer circle overlays.\n"
        "Newbie-Friendly: Draws safety circles around stations. Alerts color-code depending on risk."
    ),
    [
        "Visualizes Indo-Gangetic stubble belt.",
        "Identifies localized forest fire belts.",
        "Enables quick telemetry tooltips."
    ]
)

# Slide 5: Atmospheric Plume Dispersion Simulator
add_custom_slide(
    "Atmospheric Plume Dispersion Simulator",
    [
        "Solves the steady-state Gaussian Plume Dispersion Model.",
        "Renders rotating downwind dispersion cones directly on the map.",
        "Calculates concentration boundaries (Core, Mid, Outer zones).",
        "Parameters: stack height, wind speed/direction, emission rate, stability classes."
    ],
    (
        "Gaussian Plume Dispersion\n\n"
        "Technical: Rotates coordinates dynamically and calculates downwind drift.\n"
        "Newbie-Friendly: Digital smoke simulator. Input chimney height & wind, get a plume cone."
    ),
    [
        "Tracks point source emissions.",
        "Models transport from high-fire zones.",
        "Supports dynamic slider updates."
    ]
)

# Slide 6: Fire-HCHO Correlation Engine
add_custom_slide(
    "Fire Count & HCHO Correlation",
    [
        "Integrates live MODIS / VIIRS active fire pixel counts.",
        "Correlates biomass burning counts against Sentinel-5P HCHO densities.",
        "Renders SVG line charts comparing fire counts and toxic gas spikes.",
        "Quantifies crop burning's direct contribution to urban pollution."
    ],
    (
        "MODIS & HCHO Correlation\n\n"
        "Technical: Computes temporal correlation coefficient between fire counts and gas density.\n"
        "Newbie-Friendly: Proves crop fires cause gas spikes. Fires go up, toxic formaldehyde follows."
    ),
    [
        "Quantifies biomass burning impact.",
        "Shows time-lagged pollutant transport.",
        "Provides validation statistics."
    ]
)

# Slide 7: Technical Stack & Architecture
add_custom_slide(
    "Technical Architecture & ML Stack",
    [
        "Frontend: React.js, Vite.js, Leaflet GIS, TailwindCSS/Vanilla CSS.",
        "Backend: Flask API, NumPy, Scipy (Gaussian dispersion solvers).",
        "ML Engine: Scikit-learn RandomForestRegressor loading saved model.joblib.",
        "Dossier Layer: Print CSS overrides isolating document container to single-page A4 PDF."
    ],
    (
        "Technical Stack\n\n"
        "Technical: Decoupled client-server API structure with offline fallbacks.\n"
        "Newbie-Friendly: React does the dashboard visuals. Python is the heavy-duty math brain."
    ),
    [
        "Real-time REST API bindings.",
        "Dual-engine dispersion solvers (Py/JS).",
        "Clean ink-friendly PDF print dossier."
    ]
)

# Slide 8: Live Telemetry & Tab Animation
add_custom_slide(
    "Dynamic Telemetry Stream & Tab Animation",
    [
        "Embedded terminal log console displaying scrolling system status updates.",
        "Simulates active ISRO-MOSDAC sounder and TROPOMI decoders.",
        "Dynamic React animated favicon showing orbit and telemetry scans.",
        "0% background CPU consumption: updates throttle automatically when tab is hidden."
    ],
    (
        "Live Telemetry & Favicon\n\n"
        "Technical: UTF-8 Data URL updates on icon links at 120ms intervals.\n"
        "Newbie-Friendly: Blinking lights and running log feeds show the system is alive and working."
    ),
    [
        "Eliminates frozen favicon constraints.",
        "Streams active system calculations.",
        "Optimized for background tab sleep."
    ]
)

prs.save("AeroRakshak_AI_Presentation.pptx")
print("Presentation successfully created as AeroRakshak_AI_Presentation.pptx")
