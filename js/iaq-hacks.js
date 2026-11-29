/**
 * Prana Saarthi - Indoor Air Quality (IAQ) Hacks & DIY Lab
 * Interactive DIY Purifier Calculator (CADR, Room Size, Cost Comparison), Plant Estimator & Sealing Guide.
 */

class IAQHacksLab {
  constructor() {
    this.specs = window.PRANA_DATA?.diyPurifierSpecs || {
      fanCostINR: 1100,
      filterCostINR: 450,
      tapeAndCardboardINR: 150,
      totalCostINR: 1700,
      commercialPurifierCostINR: 11500,
      savingsPercentage: 85,
      cadrCFM: 220,
      roomCoverageSqFt: 280
    };
  }

  /**
   * Calculates DIY Corsi-Rosenthal Purifier performance based on room dimensions
   */
  calculatePurifierPerformance(lengthFt, widthFt, heightFt = 10) {
    const length = parseFloat(lengthFt) || 15;
    const width = parseFloat(widthFt) || 12;
    const height = parseFloat(heightFt) || 10;

    const floorAreaSqFt = Math.round(length * width);
    const roomVolumeCuFt = Math.round(floorAreaSqFt * height);

    // DIY Box fan with MERV 13 delivers ~220 CFM CADR (Cubic Feet per Minute)
    const cadr = 220; 
    // Air Changes per Hour (ACH) = (CADR * 60) / Room Volume
    const ach = Math.round(((cadr * 60) / roomVolumeCuFt) * 10) / 10;

    // Time to clean 90% of indoor PM2.5 in minutes: ~ (2.3 / ACH) * 60
    const timeToCleanMin = Math.round((2.3 / Math.max(ach, 1)) * 60);

    const commercialPrice = 11500;
    const diyPrice = 1700;
    const savings = commercialPrice - diyPrice;

    return {
      floorAreaSqFt,
      roomVolumeCuFt,
      cadr,
      ach,
      timeToCleanMin,
      diyPrice,
      commercialPrice,
      savings,
      isAdequate: ach >= 3.0 // Recommended minimum for smog defense is 3-5 ACH
    };
  }

  /**
   * NASA Plant Estimator based on room size
   */
  calculatePlantRequirements(sqFt) {
    const area = parseFloat(sqFt) || 200;
    // NASA recommendation: 1 medium-sized plant per 100 sq ft for basic air detox
    const recommendedPlants = Math.max(2, Math.round(area / 80));
    
    return {
      totalRecommended: recommendedPlants,
      breakdown: [
        { type: "Snake Plant (Sansevieria)", count: Math.ceil(recommendedPlants * 0.4), role: "Night Oxygen & PM2.5 surface trapping" },
        { type: "Areca Palm", count: Math.ceil(recommendedPlants * 0.3), role: "Natural Humidity & VOC absorption" },
        { type: "Peace Lily / Spider Plant", count: Math.max(1, Math.floor(recommendedPlants * 0.3)), role: "CO & Formaldehyde neutralizer" }
      ]
    };
  }
}

// Attach to window
if (typeof window !== 'undefined') {
  window.IAQHacksLab = IAQHacksLab;
}
