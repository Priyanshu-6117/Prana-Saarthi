/**
 * Prana Saarthi - Community Smog Shield & Incident Hub
 * Manages open burning reports, neighborhood air alerts, and community carpool matching.
 */

class CommunityShield {
  constructor() {
    this.storageKey = 'prana_community_reports';
    this.carpoolKey = 'prana_community_carpools';
    this.reports = this.loadReports();
    this.carpools = this.loadCarpools();
  }

  loadReports() {
    const saved = localStorage.getItem(this.storageKey);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    // Default seed reports
    return [
      {
        id: "RPT-1042",
        type: "Open Leaf & Garbage Burning",
        location: "Sector 54, Golf Course Road, Gurugram",
        timestamp: "Today at 07:15 AM",
        severity: "Critical",
        status: "Action Initiated (MCD Alerted)",
        description: "Dense white smoke from roadside dry leaves fire. Smog engulfing residential society gate."
      },
      {
        id: "RPT-1039",
        type: "Uncovered Construction Dust",
        location: "Noida Expressway, Sector 137",
        timestamp: "Yesterday at 04:30 PM",
        severity: "Moderate",
        status: "Inspected & Water Sprayed",
        description: "Dry sand unloading without green mesh covering. Fine dust plume affecting main road."
      },
      {
        id: "RPT-1035",
        type: "Night Security Biomass Fire",
        location: "Vasant Kunj Pocket B, New Delhi",
        timestamp: "2 days ago",
        severity: "High",
        status: "Resolved (Electric Heater Provided)",
        description: "Guards burning plastics & wood scraps. RWA provided electric radiant heater."
      }
    ];
  }

  saveReports() {
    localStorage.setItem(this.storageKey, JSON.stringify(this.reports));
  }

  addReport(reportData) {
    const newReport = {
      id: "RPT-" + (1000 + Math.floor(Math.random() * 9000)),
      type: reportData.type || "Open Waste Burning",
      location: reportData.location || "Nearby Local Area",
      timestamp: "Just now",
      severity: reportData.severity || "High",
      status: "Submitted to Central Pollution Portal",
      description: reportData.description || "Observed severe emission source."
    };
    this.reports.unshift(newReport);
    this.saveReports();
    return newReport;
  }

  loadCarpools() {
    const saved = localStorage.getItem(this.carpoolKey);
    if (saved) {
      try { return JSON.parse(saved); } catch (e) { }
    }
    return [
      {
        id: "CP-881",
        host: "Vikram S.",
        route: "Dwarka Sector 10 ➔ Cyber City Gurugram",
        time: "08:15 AM (Return: 06:30 PM)",
        seatsAvailable: 2,
        vehicle: "Electric (Tata Nexon EV)",
        airPurifierInside: "Yes (HEPA Fitted)"
      },
      {
        id: "CP-884",
        host: "Pooja M.",
        route: "Indirapuram, Ghaziabad ➔ Connaught Place, Delhi",
        time: "08:30 AM (Return: 06:00 PM)",
        seatsAvailable: 3,
        vehicle: "CNG Sedan",
        airPurifierInside: "Yes (Xiaomi Car Purifier)"
      }
    ];
  }

  saveCarpools() {
    localStorage.setItem(this.carpoolKey, JSON.stringify(this.carpools));
  }

  addCarpool(carpoolData) {
    const newCarpool = {
      id: "CP-" + (800 + Math.floor(Math.random() * 200)),
      host: carpoolData.host || "Community Member",
      route: carpoolData.route,
      time: carpoolData.time,
      seatsAvailable: parseInt(carpoolData.seatsAvailable) || 2,
      vehicle: carpoolData.vehicle || "Clean Fuel Car",
      airPurifierInside: carpoolData.airPurifier ? "Yes (HEPA Fitted)" : "Standard AC Filter"
    };
    this.carpools.unshift(newCarpool);
    this.saveCarpools();
    return newCarpool;
  }
}

// Attach to window
if (typeof window !== 'undefined') {
  window.CommunityShield = CommunityShield;
}
