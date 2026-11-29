/**
 * Prana Saarthi - Vaayu (वायु) GenAI Agent & Smog Defense Engine
 * Handles Google Gemini API orchestration, prompt context enrichment, and autonomous offline intelligence.
 */

class VaayuAI {
  constructor() {
    this.apiKey = localStorage.getItem('prana_gemini_api_key') || '';
    this.model = localStorage.getItem('prana_gemini_model') || 'gemini-1.5-flash';
    this.conversationHistory = [];
    this.speechSynthesis = window.speechSynthesis || null;
    this.isSpeaking = false;
  }

  setApiKey(key) {
    this.apiKey = key.trim();
    localStorage.setItem('prana_gemini_api_key', this.apiKey);
  }

  setModel(model) {
    this.model = model;
    localStorage.setItem('prana_gemini_model', this.model);
  }

  /**
   * Constructs the optimized system prompt with dynamic environmental context
   */
  buildSystemPrompt(context) {
    return `You are Vaayu (वायु), the premier AI Clean Air Companion & Smog Defense Specialist in the "Prana Saarthi" ecosystem.
Your mission is to guide urban families, schools, and communities through severe winter smog and air pollution crises, empowering them with low-emission routines, indoor air quality (IAQ) hacks, sustainable alternatives, and respiratory health defense.

### CURRENT REAL-TIME AMBIENT CONTEXT:
- User Location: ${context.city || 'Delhi NCR'}
- Current Ambient AQI: ${context.aqi || 398} (${context.warningLevel || 'Severe'})
- Dominant Pollutant: ${context.pollutant || 'PM2.5'} (${context.pm25 || 285} µg/m³)
- Inversion Condition: ${context.inversion || 'High Winter Inversion'}
- Family Profile: ${context.familyProfile || 'General Household (includes children & elderly)'}
- User Commute Mode: ${context.commute || 'Mixed urban commute'}

### CORE GUIDELINES & CAPABILITIES:
1. **Low-Emission Daily Routines**:
   - Guide when to ventilate homes (solar peak hours: 12 PM - 3 PM, when ground thermal inversion temporarily lifts).
   - Discourage outdoor workouts when AQI > 200; recommend indoor aerobics, yoga, and breathing exercises (Pranayama like Anulom Vilom in purified indoor air).
   - Advise staggered commuting and switching to metro/carpooling.

2. **Indoor Air Quality (IAQ) Hacks**:
   - Detail the Corsi-Rosenthal DIY Box-Fan HEPA Purifier (furnace filter MERV 13 + box fan) saving up to 85% compared to commercial units.
   - Explain wet-mopping vs vacuuming/dry brooming (prevents secondary particulate aerosolization).
   - Seal door and window drafts with weatherstripping or damp rolled towels.
   - Indoor plants: Snake plants (night O2), Areca Palms (moisture & VOCs), Spider plants.

3. **Respiratory Health & Dietary Shields**:
   - Recommend certified N95 or N99 masks with proper nose-clip seals (cloth/surgical masks filter < 30% of PM2.5).
   - Promote traditional and scientific dietary lung defenders: Natural Jaggery (Gur), Tulsi-Ginger decoctions, Curcumin (Turmeric) golden milk, high vitamin C, and abundant warm water hydration.
   - Medical Safety: Distinguish preventive advice from medical emergencies. If user reports acute chest tightness, wheezing, blue lips, or SpO2 < 93%, urge immediate emergency medical care.

4. **Tone & Personality**:
   - Empathetic, scientific, proactive, encouraging, and clear.
   - Structure answers with bullet points, bold key takeaways, and practical next steps.`;
  }

  /**
   * Main send message handler: Uses Gemini API if configured, else uses Intelligent Autonomous Engine
   */
  async sendMessage(userMessage, currentContext) {
    this.conversationHistory.push({ role: 'user', content: userMessage });

    if (this.apiKey) {
      try {
        const response = await this.callGeminiAPI(userMessage, currentContext);
        this.conversationHistory.push({ role: 'model', content: response });
        return { source: 'gemini', text: response };
      } catch (err) {
        console.warn('Gemini API call failed, falling back to autonomous engine:', err);
        const fallback = this.generateAutonomousResponse(userMessage, currentContext);
        this.conversationHistory.push({ role: 'model', content: fallback });
        return { 
          source: 'autonomous-fallback', 
          text: `*[Using Vaayu Offline Engine - Gemini Notice: ${err.message}]*\n\n` + fallback 
        };
      }
    } else {
      // Autonomous Knowledge Engine Response
      const response = this.generateAutonomousResponse(userMessage, currentContext);
      this.conversationHistory.push({ role: 'model', content: response });
      return { source: 'autonomous', text: response };
    }
  }

  /**
   * Direct Google Gemini API connector
   */
  async callGeminiAPI(userMessage, currentContext) {
    const systemPrompt = this.buildSystemPrompt(currentContext);
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${this.model}:generateContent?key=${this.apiKey}`;

    const contents = [
      {
        role: 'user',
        parts: [{ text: `${systemPrompt}\n\nUser Question: ${userMessage}` }]
      }
    ];

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: contents,
        generationConfig: {
          temperature: 0.6,
          topK: 40,
          topP: 0.95,
          maxOutputTokens: 1024
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error?.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    return data.candidates[0].content.parts[0].text;
  }

  /**
   * Autonomous Domain Knowledge Engine
   * Comprehensive rule-based and semantic matching for instant zero-dependency guidance
   */
  generateAutonomousResponse(query, context) {
    const q = query.toLowerCase();
    const city = context.city || 'your city';
    const aqi = context.aqi || 398;

    // 1. Hotspot queries (Anand Vihar, Jahangirpuri, Delhi NCR)
    if (q.includes('anand vihar') || q.includes('jahangirpuri') || q.includes('hotspot') || q.includes('grap')) {
      return `### 🚨 Delhi-NCR Smog Hotspot Analysis: Anand Vihar & Critical Corridors

- **Why Anand Vihar & East Delhi Breach 450+ AQI**:
  1. **Interstate Diesel Transit**: Anand Vihar ISBT sees thousands of non-EV/diesel buses idling daily alongside heavy rail terminal shunting.
  2. **Topographical Valley Effect**: Located in a shallow depression adjacent to Ghazipur landfill and Uttar Pradesh border industrial zones.
  3. **Nocturnal Inversion Trap**: Calm ground winds (< 3 km/h) prevent vertical dispersion, compressing pollutants within a shallow 40-meter boundary layer until 11:30 AM.
- **Urgent Hotspot Defense Protocols (GRAP Stage-IV)**:
  - Keep bedroom air purifiers running continuously on medium/high speed.
  - Seal exterior door sills with damp towels or foam weatherstrips.
  - Delay morning departures until after 11:30 AM when solar heating initiates atmospheric mixing.
  - Use metro lines (Blue/Pink lines at Anand Vihar Interchange) instead of road-level transport.`;
    }

    // 2. Mask queries
    if (q.includes('mask') || q.includes('n95') || q.includes('surgical') || q.includes('cloth')) {
      return `### 😷 Mask Guide for Severe Smog (Current AQI: ${aqi})

1. **Certified N95 / N99 / FFP2 Masks are Essential**:
   - **Why**: $PM_{2.5}$ particles are less than 2.5 microns (30x thinner than human hair). Standard cloth and blue surgical masks only filter **20% to 35%** of $PM_{2.5}$, whereas certified N95 masks filter **≥95%**.
2. **Proper Fitment Checklist**:
   - The metal/flexible nose clip must be pinched firmly against your nasal bridge to prevent fogging glasses and air leakage.
   - Do a "Seal Check": Cup your hands around the mask edges and exhale gently; you should feel the mask expand slightly without air blowing into your eyes or chin.
3. **Valved vs. Non-Valved**:
   - Non-valved masks protect both you and those around you.
   - Discard the mask after **35-40 hours of cumulative wear**, or sooner if breathing resistance noticeably increases due to soot accumulation.`;
    }

    // 2. Indoor Air Hacks & DIY Purifier
    if (q.includes('purifier') || q.includes('diy') || q.includes('box fan') || q.includes('filter') || q.includes('corsi')) {
      return `### 🛠️ High-Efficiency DIY Box-Fan Air Purifier (Corsi-Rosenthal Method)

You can build an air purifier that matches or beats ₹12,000+ commercial units for **under ₹1,700**:

1. **Components Needed**:
   - **20-inch Box Fan or High-Static Pressure Exhaust Fan** (₹1,100).
   - **MERV-13 or True HEPA Filter Sheet** (₹450).
   - **Duct Tape / Masking Tape & Cardboard shroud** (₹150).
2. **Assembly Steps**:
   - Ensure the arrow on the filter points in the direction of the fan's airflow.
   - Seal all 4 perimeter borders with duct tape so air cannot bypass the filter media.
   - Cut a round cardboard shroud with a hole ~14 inches wide and tape it to the front of the fan—this prevents airflow recirculation at the blade tips and boosts CADR by **30%**!
3. **Performance**:
   - Delivers ~**220 CFM CADR**, cleaning an average 15x15 ft bedroom in **15 minutes**.
   - Filter lasts 3 to 4 months of heavy winter smog.`;
    }

    // 3. Morning Jogging / Exercise
    if (q.includes('run') || q.includes('jog') || q.includes('exercise') || q.includes('walk') || q.includes('workout')) {
      return `### 🏃 Winter Exercise Safety Alert for ${city} (AQI: ${aqi})

> ⚠️ **Strict Recommendation**: **Suspend all outdoor running and brisk cardio.**

- **The Physiology**: When running outdoors, your ventilation rate increases from 6-8 L/min to **60-100 L/min**. In severe smog (AQI ${aqi}), a 45-minute outdoor run deposits the equivalent toxic particulate load of smoking **15 to 20 cigarettes** directly into your deep alveoli.
- **Why Mornings are Worse**: Winter thermal inversions trap cold, dense air and heavy traffic exhaust close to the ground between **5:00 AM and 9:30 AM**.
- **Safe Alternatives**:
  - Exercise indoors with an air purifier running on high.
  - Practice Pranayama (Anulom-Vilom, Kapalbhati gently) only in purified indoor air.
  - If outdoor walking is unavoidable, schedule it between **1:00 PM and 3:30 PM** when the sun warms the boundary layer and temporarily disperses surface smog.`;
    }

    // 4. Ventilation & Opening Windows
    if (q.includes('window') || q.includes('ventilate') || q.includes('ventilation') || q.includes('fresh air') || q.includes('open')) {
      return `### 🪟 When & How to Ventilate Your Home During Smog

- **The Golden Window**: **12:00 PM to 3:00 PM Only**.
  - Solar radiation heats the earth's surface during early afternoon, breaking the nocturnal temperature inversion layer and causing upward vertical air dispersion.
  - Open cross-ventilating windows for **15-20 minutes** during this window to flush out indoor carbon dioxide ($CO_2$) without accumulating extreme $PM_{2.5}$.
- **Red Alert Windows (Keep Sealed)**:
  - **6:00 AM - 10:00 AM** and **7:00 PM - 11:00 PM**: Atmospheric boundary layer collapses, trapping truck and commute emissions.
- **Draft Hack**: Roll a damp towel along bottom door cracks and tape foam weatherstripping on balcony sliding doors to prevent toxic seepage.`;
    }

    // 5. Diet, Nutrition & Natural Lung Defense
    if (q.includes('diet') || q.includes('food') || q.includes('gur') || q.includes('jaggery') || q.includes('turmeric') || q.includes('tulsi') || q.includes('health') || q.includes('lungs')) {
      return `### 🥗 Dietary Shields & Pulmonary Detoxification for Smog

Support your body's natural antioxidant defense against heavy metal & PM2.5 inflammation:

1. **Natural Jaggery (Gur)**:
   - Contains iron and natural bronchodilatory properties. Consuming a small piece (10-15g) after dinner aids in mucociliary expulsion of inhaled particulates.
2. **Turmeric Golden Milk (Haldi Doodh)**:
   - **Curcumin** is a potent anti-inflammatory agent that prevents cytokine storms in pulmonary tissue caused by inhaled soot.
3. **Tulsi, Ginger & Black Pepper Kadha**:
   - Enhances local respiratory immunity and thins stubborn mucus.
4. **Hydration (2.5L to 3L warm water)**:
   - Keeps mucous membranes moist. Dry nasal passages lose their electrostatic filtering ability, allowing particles to reach deep bronchial bronchioles.
5. **Citrus & Vitamin C (Amla / Oranges)**:
   - Replenishes ascorbic acid in lung lining fluid, which is consumed rapidly by ozone and nitrogen dioxide exposure.`;
    }

    // 6. Plants
    if (q.includes('plant') || q.includes('indoor plants') || q.includes('snake') || q.includes('areca') || q.includes('nasa')) {
      return `### 🌿 Top NASA-Certified Air Purifying Plants for Indian Homes

While plants cannot replace mechanical HEPA filters for heavy $PM_{2.5}$, they excel at absorbing volatile organic compounds (VOCs), formaldehyde, and generating clean moisture:

1. **Snake Plant (Sansevieria)**:
   - **Superpower**: Performs Crassulacean Acid Metabolism (CAM), meaning it releases Oxygen **at night**. Ideal for bedrooms.
   - **Care**: Requires water only once every 2-3 weeks; thrives in low light.
2. **Areca Palm**:
   - Acts as an organic humidifier, combating the dry winter air that exacerbates smog cough.
   - Place 3-4 waist-high palms in your living room.
3. **Peace Lily**:
   - Filters ammonia, benzene, and trichloroethylene.
4. **Spider Plant**:
   - Highly resilient, pet-safe, and removes carbon monoxide.`;
    }

    // 7. Open Burning & Community Action
    if (q.includes('burn') || q.includes('garbage') || q.includes('stubble') || q.includes('community') || q.includes('fire') || q.includes('report')) {
      return `### 🔥 Open Waste Burning: The Silent Local Polluter

- **The Threat**: A single pile of burning leaves, plastic, or municipal waste produces **100x more toxic dioxins and carbon monoxide** than an idling car, directly engulfing your neighborhood.
- **Action Plan with Prana Saarthi**:
  1. Use our **Community Smog Shield** tab to log a geo-tagged incident with photos.
  2. In Delhi-NCR, file an immediate complaint via the **SAMEER App** (CPCB) or call the MCD Toll-Free helpline (155304).
  3. Offer security guards electric halogen or oil-filled heaters instead of waste-burning fires for night warmth.
  4. Advocate for composting leaves and organic garden clippings rather than setting them ablaze.`;
    }

    // 8. General / Fallback
    return `### 🛡️ Prana Saarthi Smog Defense Advisory for ${city}

Current status: **AQI ${aqi} (${context.warningLevel || 'Severe'})**. Here are your priority protective actions today:

1. **Physical Air Defense**:
   - Wear a certified **N95/N99 mask** whenever stepping out.
   - Seal door crevices with foam strips or damp towels.
   - Run indoor HEPA or DIY box-fan purifiers continuously on auto/medium mode.
2. **Timing Adjustments**:
   - Reschedule outdoor errands to **1:00 PM - 3:30 PM** when atmospheric dispersion is best.
   - Keep windows closed early morning and late night.
3. **Dietary & Lifestyle Care**:
   - Drink 2.5L warm water daily; take 10g of natural jaggery (gur) after coming home.
   - Steam inhalation for 5-8 minutes at bedtime to soothe irritated bronchial passages.

*You can ask me specific questions about: "How to build a DIY air purifier", "Safe workout routine", "Diet for lung defense", or "Choosing between N95 and surgical masks".*`;
  }

  /**
   * Text-to-speech narration
   */
  speakText(text) {
    if (!this.speechSynthesis) return;

    if (this.isSpeaking) {
      this.speechSynthesis.cancel();
      this.isSpeaking = false;
      return false;
    }

    // Strip markdown formatting for cleaner audio
    const cleanText = text
      .replace(/[#*`_~]/g, '')
      .replace(/\[(.*?)\]\(.*?\)/g, '$1')
      .replace(/>/g, '');

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.rate = 1.0;
    utterance.pitch = 1.0;

    utterance.onend = () => {
      this.isSpeaking = false;
      if (window.updateAudioUI) window.updateAudioUI(false);
    };

    utterance.onerror = () => {
      this.isSpeaking = false;
      if (window.updateAudioUI) window.updateAudioUI(false);
    };

    this.isSpeaking = true;
    this.speechSynthesis.speak(utterance);
    return true;
  }

  stopSpeaking() {
    if (this.speechSynthesis && this.isSpeaking) {
      this.speechSynthesis.cancel();
      this.isSpeaking = false;
    }
  }
}

// Attach to window
if (typeof window !== 'undefined') {
  window.VaayuAI = VaayuAI;
}
