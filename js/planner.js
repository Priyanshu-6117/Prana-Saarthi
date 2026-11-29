/**
 * Prana Saarthi - GenAI Routine Optimizer ("Prana Planner")
 * Generates dynamic, smog-safe, low-emission 24-hour daily schedules tailored to family profiles.
 */

class PranaPlanner {
  constructor() {
    this.currentSchedule = null;
  }

  /**
   * Generates a 24-hour optimized routine based on family inputs and real-time AQI
   */
  generateRoutine(config) {
    const {
      city = "Delhi (NCR)",
      aqi = 398,
      hasInfant = false,
      hasElderly = false,
      hasAsthmatic = false,
      commuteMode = "car",
      heatingMode = "electric",
      workStyle = "office"
    } = config;

    // Vulnerability Weight
    let vulnerabilityScore = 1;
    if (hasInfant) vulnerabilityScore += 1.5;
    if (hasElderly) vulnerabilityScore += 1.2;
    if (hasAsthmatic) vulnerabilityScore += 2.0;

    const timeline = [
      {
        time: "06:00 AM - 08:00 AM",
        period: "Morning Inversion Peak",
        riskLevel: aqi > 250 ? "Severe" : "High",
        badgeColor: "badge-severe",
        headline: "Severe Ground Inversion — Seal Home & Run Purifiers",
        actions: [
          "Do NOT open windows or doors; cold overnight inversion traps heavy particulates at breathing level.",
          hasInfant || hasAsthmatic 
            ? "⚠️ High Risk: Keep bedroom air purifier running on medium/high speed. Ensure nebulizer/inhalers are accessible."
            : "Run indoor air purifier in active bedrooms.",
          "Avoid outdoor jogging, cycling, or morning walks. Substitute with indoor stretching or gentle yoga."
        ],
        emissionTip: "Prepare warm beverages using electric kettle instead of biomass or unvented gas."
      },
      {
        time: "08:00 AM - 09:30 AM",
        period: "Morning Commute Rush",
        riskLevel: aqi > 300 ? "Severe" : "Caution",
        badgeColor: "badge-caution",
        headline: "Low-Emission Commute & Mask Protocol",
        actions: [
          workStyle === "wfh" 
            ? "✅ Work From Home mode active: Zero outdoor exposure during peak diesel truck and car congestion."
            : commuteMode === "metro" 
              ? "🚇 Metro commute selected: Air-filtered coaches offer lower exposure than roadside traffic. Wear fitted N95 mask on platforms."
              : commuteMode === "carpool"
                ? "🚗 Carpool active: Recirculate cabin air (AC on recirculation mode with HEPA cabin filter if available)."
                : "⚠️ Solo car/two-wheeler: Set vehicle ventilation to internal recirculation. Two-wheeler riders MUST wear tight N95 mask and protective eye-wear.",
          hasInfant ? "School commute: Ensure child wears a pediatric-sized certified mask or travels in closed, filtered transport." : null
        ].filter(Boolean),
        emissionTip: commuteMode === "metro" ? "Saves 1.95 kg CO2 and 150 mg of toxic PM2.5 per commute." : "Avoid idling vehicle in drop-off zones."
      },
      {
        time: "09:30 AM - 12:00 PM",
        period: "Morning Work / Study Hours",
        riskLevel: "Moderate",
        badgeColor: "badge-safe",
        headline: "Purified Workspace & Hydration Rhythm",
        actions: [
          "Maintain closed indoor environment with NASA-certified plants (Snake plant, Areca Palm) at desks.",
          "Hydration check: Sip warm water regularly to keep mucosal throat lining moist and resilient against microscopic particulates.",
          hasAsthmatic ? "Keep peak flow meter and preventive inhaler at desk." : "Perform 2-minute deep breathing exercises in purified air."
        ],
        emissionTip: "Switch office workstations to eco-power mode to minimize grid coal emissions."
      },
      {
        time: "12:00 PM - 03:00 PM",
        period: "Golden Solar Ventilation Window",
        riskLevel: "Optimal Window",
        badgeColor: "badge-safe",
        headline: "Solar Heating Dispersion — Safe 20-Min Ventilation",
        actions: [
          "🌟 **Golden Window**: Peak sunlight raises the boundary inversion layer, dispersing ground-level particulate stagnation.",
          "Open cross-ventilating windows for **15-20 minutes** to replenish fresh oxygen and lower indoor CO2.",
          "Ideal time for essential outdoor errands, grocery shopping, or hanging laundry in direct sunlight.",
          "After closing windows, run air purifiers on high for 15 minutes to scrub residual dust."
        ],
        emissionTip: "Harness natural solar warmth; turn off space heaters during these peak warm afternoon hours."
      },
      {
        time: "03:00 PM - 05:30 PM",
        period: "Afternoon Activity & Indoor Fitness",
        riskLevel: "Moderate",
        badgeColor: "badge-caution",
        headline: "Indoor Cardio & Children's Play",
        actions: [
          "Seal windows as the sun begins to lower and ground temperature drops.",
          hasInfant 
            ? "Children's playtime: Keep play sessions strictly indoors in rooms with verified air purifiers." 
            : "Opt for indoor gym workouts, treadmill, or bodyweight exercises rather than outdoor sports.",
          "Wet-mop floors with a damp microfiber cloth to pick up settled fine dust without kicking it into the air."
        ],
        emissionTip: "Avoid dry sweeping or broom dusting, which aerosolizes toxic settled heavy metals."
      },
      {
        time: "05:30 PM - 08:30 PM",
        period: "Evening Smog Spike & Return Rush",
        riskLevel: aqi > 300 ? "Severe" : "High",
        badgeColor: "badge-severe",
        headline: "Secondary Smog Peak & Community Shield",
        actions: [
          "Heavy vehicular emissions and regional cooling trigger the second thermal inversion peak.",
          "Wear an N95 mask when returning home. Immediately change out of outdoor clothes upon arrival.",
          "Wash eyes, face, and rinse nasal passages with saline water to eliminate accumulated soot.",
          "Check neighborhood for illegal leaf/garbage burning; report incidents via the Community Smog Shield."
        ],
        emissionTip: "Coordinate carpools or take mass transit for return journeys."
      },
      {
        time: "08:30 PM - 10:30 PM",
        period: "Family Dinner & Dietary Lung Detox",
        riskLevel: "Moderate Indoor",
        badgeColor: "badge-safe",
        headline: "Nutritional Lung Defense & Clean Heating",
        actions: [
          "Serve foods rich in antioxidants: Warm turmeric milk (curcumin), natural jaggery (gur), and ginger-tulsi tea.",
          heatingMode === "biomass"
            ? "⚠️ CRITICAL WARNING: Do not burn wood, coal, or charcoal indoors. Deadly carbon monoxide and PM2.5 spike immediately. Switch to electric or thermal quilts!"
            : "Use electric oil-radiator or heat pump set at optimal 20-22°C with door draft seals installed.",
          "5-minute steam inhalation before bed to promote mucociliary clearance."
        ],
        emissionTip: "Close heavy thermal curtains over windows to trap room warmth without running high-wattage heaters."
      },
      {
        time: "10:30 PM - 06:00 AM",
        period: "Overnight Deep Sleep & Purification",
        riskLevel: "Controlled Indoor",
        badgeColor: "badge-safe",
        headline: "Bedroom Air-Lock & Restorative Sleep",
        actions: [
          "Set bedroom air purifier to quiet/night mode (CADR ~80-120 CFM for silent, continuous filtration).",
          "Place a Snake Plant in the bedroom (releases oxygen overnight through CAM photosynthesis).",
          "Ensure door draft stopper (or rolled damp towel) is placed at the bedroom door base to maintain clean air pressure."
        ],
        emissionTip: "Programmable timer for room heaters to turn off after 2 hours once blankets are warmed."
      }
    ];

    // Calculate Personal Metrics
    const hoursSaved = 6.5;
    const exposureReductionPercent = Math.min(85, Math.round(55 + (vulnerabilityScore * 6)));
    const pm25AvoidedUg = Math.round((aqi * 0.7) * (exposureReductionPercent / 100) * 12);
    const co2SavedKg = commuteMode === "metro" ? 3.8 : commuteMode === "carpool" ? 2.4 : 1.1;

    this.currentSchedule = {
      city,
      aqi,
      generatedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      timeline,
      metrics: {
        exposureReductionPercent,
        hoursSaved,
        pm25AvoidedUg,
        co2SavedKg,
        vulnerabilityLevel: vulnerabilityScore > 3 ? "Critical" : vulnerabilityScore > 2 ? "High" : "Standard"
      }
    };

    return this.currentSchedule;
  }
}

// Attach to window
if (typeof window !== 'undefined') {
  window.PranaPlanner = PranaPlanner;
}
