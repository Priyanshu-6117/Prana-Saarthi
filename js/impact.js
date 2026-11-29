/**
 * Prana Saarthi - Sustainable Alternatives & Direct Impact Engine
 * Quantifies avoided emissions, particulate exposure prevention, and translates actions into tangible health metrics.
 */

class ImpactEngine {
  constructor() {
    this.factors = window.PRANA_DATA?.emissionFactors || {
      transport: {
        petrolCar: { co2Kg: 2.1, pm25Grams: 0.18, costINR: 110 },
        metroTrain: { co2Kg: 0.15, pm25Grams: 0.005, costINR: 30 },
        carpoolFour: { co2Kg: 0.55, pm25Grams: 0.045, costINR: 28 },
        evCar: { co2Kg: 0.65, pm25Grams: 0.03, costINR: 20 },
        bicycleWalk: { co2Kg: 0.0, pm25Grams: 0.0, costINR: 0 }
      },
      heating: {
        woodFire: { co2Kg: 8.5, pm25Grams: 42.0 },
        oilRadiator: { co2Kg: 3.2, pm25Grams: 0.0 },
        heatPumpAC: { co2Kg: 1.8, pm25Grams: 0.0 }
      }
    };
  }

  /**
   * Calculates total 30-day impact of switching to sustainable smog alternatives
   */
  calculateMonthlyImpact(userChoices) {
    const {
      commuteDistanceKm = 20, // daily round trip
      baselineCommute = 'petrolCar',
      alternativeCommute = 'metroTrain',
      heatingBaseline = 'woodFire',
      heatingAlternative = 'oilRadiator',
      usesAirPurifier = true,
      usesDoorSeals = true,
      reportedBurnIncidents = 1
    } = userChoices;

    const baseTransport = this.factors.transport[baselineCommute] || this.factors.transport.petrolCar;
    const altTransport = this.factors.transport[alternativeCommute] || this.factors.transport.metroTrain;

    // Transport calculation (22 working days/month)
    const commuteScale = commuteDistanceKm / 10;
    const monthlyCo2SavedTransport = Math.max(0, (baseTransport.co2Kg - altTransport.co2Kg) * commuteScale * 22);
    const monthlyPm25SavedTransport = Math.max(0, (baseTransport.pm25Grams - altTransport.pm25Grams) * commuteScale * 22);
    const monthlyMoneySavedTransport = Math.max(0, (baseTransport.costINR - altTransport.costINR) * commuteScale * 22);

    // Heating calculation (30 days of winter)
    const baseHeat = this.factors.heating[heatingBaseline] || this.factors.heating.woodFire;
    const altHeat = this.factors.heating[heatingAlternative] || this.factors.heating.oilRadiator;
    const monthlyCo2SavedHeating = Math.max(0, (baseHeat.co2Kg - altHeat.co2Kg) * 30);
    const monthlyPm25SavedHeating = Math.max(0, (baseHeat.pm25Grams - altHeat.pm25Grams) * 30);

    // Waste reporting impact (prevented open burn pile: ~14kg CO2 & 85g PM2.5 per incident halted)
    const co2SavedCommunity = reportedBurnIncidents * 14.0;
    const pm25SavedCommunity = reportedBurnIncidents * 85.0;

    // Total environmental metrics
    const totalCo2SavedKg = Math.round((monthlyCo2SavedTransport + monthlyCo2SavedHeating + co2SavedCommunity) * 10) / 10;
    const totalPm25SavedGrams = Math.round((monthlyPm25SavedTransport + monthlyPm25SavedHeating + pm25SavedCommunity) * 10) / 10;
    const totalMoneySavedINR = Math.round(monthlyMoneySavedTransport);

    // Tangible Equivalencies
    // 1 Tree absorbs ~21 kg of CO2 per year (~1.75 kg/month)
    const treeEquivalents = Math.round((totalCo2SavedKg / 1.75) * 10) / 10;
    // 1 Car Kilometer produces ~0.19 kg CO2
    const carKmEliminated = Math.round(totalCo2SavedKg / 0.19);
    // Cigarette smoke equivalent: In severe smog (AQI ~350), 24h outdoor exposure equals smoking ~14 cigarettes.
    // Clean indoor sealing & purifiers reduce lung dose by ~85%, saving ~12 cigarette equivalents daily.
    const cigaretteEquivalentsPrevented = usesAirPurifier ? 360 : (usesDoorSeals ? 120 : 0);

    return {
      totalCo2SavedKg,
      totalPm25SavedGrams,
      totalMoneySavedINR,
      treeEquivalents,
      carKmEliminated,
      cigaretteEquivalentsPrevented,
      details: {
        transportCo2: Math.round(monthlyCo2SavedTransport),
        heatingCo2: Math.round(monthlyCo2SavedHeating),
        communityCo2: Math.round(co2SavedCommunity)
      }
    };
  }
}

// Attach to window
if (typeof window !== 'undefined') {
  window.ImpactEngine = ImpactEngine;
}
