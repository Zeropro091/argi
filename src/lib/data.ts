import { format, subDays } from 'date-fns';

export interface Region {
  id: string;
  name: string;
  lat: number;
  lon: number;
  soil: {
    type: string;
    ph: string;
    organicMatter: string;
    suitable: string[];
    unsuitable: string[];
    notes: string;
  };
}

export const REGIONS: Region[] = [
  {
    id: 'bali-kintamani',
    name: 'Bali (Kintamani)',
    lat: -8.1500,
    lon: 115.3700,
    soil: {
      type: 'Andisol (Volcanic)',
      ph: '6.0 - 6.5',
      organicMatter: 'Very High',
      suitable: ['Coffee (Arabica)', 'Citrus / Oranges', 'Horticulture', 'Cabbage'],
      unsuitable: ['Lowland Rice', 'Sugarcane'],
      notes: 'Highland volcanic soil. Ideal for specialty coffee and citrus.'
    }
  },
  {
    id: 'bali-tabanan',
    name: 'Bali (Kab. Tabanan)',
    lat: -8.4500,
    lon: 115.0500,
    soil: {
      type: 'Regosol & Latosol',
      ph: '6.0 - 6.5',
      organicMatter: 'High',
      suitable: ['Rice (Subak)', 'Cocoa', 'Coffee (Robusta)', 'Cloves'],
      unsuitable: ['Dryland crops'],
      notes: 'Subak irrigation system dominant. Excellent fertility.'
    }
  },
  {
    id: 'jatim-malang',
    name: 'Jawa Timur (Kab. Malang)',
    lat: -8.1333,
    lon: 112.5667,
    soil: {
      type: 'Andosol',
      ph: '5.5 - 6.5',
      organicMatter: 'Very High (Volcanic)',
      suitable: ['Apples', 'Horticulture', 'Coffee (Arabica)', 'Sugarcane'],
      unsuitable: ['Lowland Rice (in upper elevations)'],
      notes: 'Cooler climate, highly fertile volcanic soil.'
    }
  },
  {
    id: 'jabar-bandung',
    name: 'Jawa Barat (Kab. Bandung)',
    lat: -7.0253,
    lon: 107.5307,
    soil: {
      type: 'Andosol & Latosol',
      ph: '5.5 - 6.5',
      organicMatter: 'High (Volcanic)',
      suitable: ['Tea', 'Coffee (Arabica)', 'Horticulture', 'Rice'],
      unsuitable: ['Sugarcane', 'Tobacco'],
      notes: 'High rainfall area. Excellent drainage required for non-paddy crops.'
    }
  },
  {
    id: 'jateng-demak',
    name: 'Jawa Tengah (Kab. Demak)',
    lat: -6.8944,
    lon: 110.6386,
    soil: {
      type: 'Alluvial',
      ph: '6.0 - 7.5',
      organicMatter: 'Medium',
      suitable: ['Rice', 'Corn', 'Green Beans', 'Shallots'],
      unsuitable: ['Highland crops', 'Deep-rooted perennials'],
      notes: 'Coastal lowland. Prone to tidal flooding (Rob) and salinity issues.'
    }
  }
];

export function generateCustomRegion(lat: number, lon: number): Region {
  // Hardcoded heuristics for known regions to improve credibility
  
  // Kintamani / Mount Batur area heuristic
  // Lat: ~ -8.1 to -8.35, Lon: ~ 115.25 to 115.45
  if (lat >= -8.35 && lat <= -8.05 && lon >= 115.25 && lon <= 115.45) {
    return {
      id: `custom-${lat}-${lon}`,
      name: `CUSTOM_COORD [${lat.toFixed(4)}, ${lon.toFixed(4)}] (Kintamani Area)`,
      lat,
      lon,
      soil: {
        type: 'Andisol (Volcanic)',
        ph: '6.0 - 6.5',
        organicMatter: 'Very High',
        suitable: ['Coffee (Arabica)', 'Citrus / Oranges', 'Horticulture', 'Cabbage'],
        unsuitable: ['Lowland Rice', 'Sugarcane'],
        notes: 'Highland volcanic soil detected. Ideal for specialty coffee and citrus.'
      }
    };
  }

  // Malang area heuristic
  // Lat: ~ -8.4 to -7.7, Lon: ~ 112.4 to 112.8
  if (lat >= -8.4 && lat <= -7.7 && lon >= 112.4 && lon <= 112.8) {
    return {
      id: `custom-${lat}-${lon}`,
      name: `CUSTOM_COORD [${lat.toFixed(4)}, ${lon.toFixed(4)}] (Malang Area)`,
      lat,
      lon,
      soil: {
        type: 'Andosol & Regosol',
        ph: '5.5 - 6.5',
        organicMatter: 'High (Volcanic)',
        suitable: ['Apples', 'Horticulture', 'Coffee (Arabica)', 'Sugarcane'],
        unsuitable: ['Palm Oil', 'Rubber', 'Lowland Rice (in upper elevations)'],
        notes: 'Cooler climate, highly fertile volcanic soil. Rubber and Palm Oil are unsuitable due to elevation and temperature.'
      }
    };
  }

  return {
    id: `custom-${lat}-${lon}`,
    name: `CUSTOM_COORD [${lat.toFixed(4)}, ${lon.toFixed(4)}]`,
    lat,
    lon,
    soil: {
      type: 'NO DATA FOUND',
      ph: 'NO DATA FOUND',
      organicMatter: 'NO DATA FOUND',
      suitable: [],
      unsuitable: [],
      notes: 'No regional heuristic available. Live SoilGrids telemetry required.'
    }
  };
}

export interface WeatherData {
  time: string[];
  temperature_2m: number[];
  relative_humidity_2m: number[];
  precipitation_probability: number[];
  wind_speed_10m: number[];
  soil_moisture_0_to_10cm: number[];
  soil_moisture_10_to_40cm: number[];
  elevation?: number;
}

export async function fetchWeather(lat: number, lon: number): Promise<WeatherData | null> {
  try {
    const res = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&hourly=temperature_2m,relative_humidity_2m,precipitation_probability,wind_speed_10m,soil_moisture_0_to_10cm,soil_moisture_10_to_40cm&timezone=Asia%2FJakarta&forecast_days=3&elevation=nan`);
    if (!res.ok) throw new Error('Weather fetch failed');
    const data = await res.json();
    return { ...data.hourly, elevation: data.elevation };
  } catch (error) {
    console.error("Failed to fetch weather:", error);
    return null;
  }
}

export async function fetchSoilGrids(lat: number, lon: number) {
  try {
    const res = await fetch(`/api/soilgrids?lat=${lat}&lon=${lon}`);
    if (!res.ok) throw new Error('SoilGrids fetch failed');
    return await res.json();
  } catch (error) {
    // Silently fallback to procedural data if ISRIC API is down
    return null;
  }
}

export interface SavedPlot {
  id: string;
  name: string;
  lat: number;
  lon: number;
}

export function getSavedPlots(): SavedPlot[] {
  try {
    const saved = localStorage.getItem('agri_saved_plots');
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
}

export function savePlot(plot: SavedPlot) {
  const plots = getSavedPlots();
  const existingIdx = plots.findIndex(p => p.id === plot.id);
  if (existingIdx >= 0) {
    plots[existingIdx] = plot;
  } else {
    plots.push(plot);
  }
  localStorage.setItem('agri_saved_plots', JSON.stringify(plots));
}

export function deletePlot(id: string) {
  const plots = getSavedPlots();
  const filtered = plots.filter(p => p.id !== id);
  localStorage.setItem('agri_saved_plots', JSON.stringify(filtered));
}

export interface NdviData {
  average: number;
  status: string;
  distribution: { range: string; value: number }[];
}

export function generateNdviData(lat: number, lon: number): NdviData {
  const seed = Math.abs(lat * lon);
  // Base NDVI between 0.3 and 0.8
  const baseNdvi = 0.3 + (seed % 0.5);
  
  let status = 'UNKNOWN';
  if (baseNdvi > 0.6) status = 'OPTIMAL // DENSE_VEGETATION';
  else if (baseNdvi > 0.4) status = 'MODERATE // HEALTHY_CROPS';
  else if (baseNdvi > 0.2) status = 'SPARSE // EARLY_STAGE_OR_STRESS';
  else status = 'BARREN // NO_VEGETATION';

  // Generate a bell curve-like distribution around the baseNdvi
  const distribution = [];
  for (let i = -2; i <= 8; i += 2) {
    const rangeVal = i / 10; // -0.2 to 0.8
    const distance = Math.abs(baseNdvi - rangeVal);
    const density = Math.max(0, 100 - (distance * 200)) + (seed % 10);
    distribution.push({
      range: rangeVal.toFixed(1),
      value: Math.round(density)
    });
  }

  return {
    average: Number(baseNdvi.toFixed(2)),
    status,
    distribution
  };
}

// Mocking commodity prices (IDR/kg) with some realistic trends
export function generateCommodityData(days: number = 30) {
  const today = new Date();
  const data = [];
  
  let rice = 14500;
  let coffee = 45000;
  let cocoa = 120000;
  let palmOil = 11500;

  for (let i = 0; i <= days; i++) {
    const date = subDays(today, i);
    
    data.push({
      date: format(date, 'dd MMM yyyy'),
      Rice: Math.round(rice),
      Coffee: Math.round(coffee),
      Cocoa: Math.round(cocoa),
      PalmOil: Math.round(palmOil),
    });

    // Reverse walk for the *previous* day
    rice -= (Math.random() - 0.4) * 200; // Slight upward trend over time
    coffee -= (Math.random() - 0.5) * 1000;
    cocoa -= (Math.random() - 0.3) * 2000; // Strong upward trend recently
    palmOil -= (Math.random() - 0.5) * 300;
  }
  return data.reverse();
}

export function getAlerts(regionId: string) {
  const alerts = [
    { id: 1, type: 'WARN', message: 'El Niño pattern detected. Expect 20% lower rainfall next month.', region: 'all' },
    { id: 2, type: 'CRIT', message: 'Cocoa prices spiked 15% WoW due to West African supply shortages.', region: 'all' },
    { id: 3, type: 'INFO', message: 'Fertilizer subsidy quota for Q3 released by Kementan.', region: 'all' },
    { id: 4, type: 'WARN', message: 'High humidity alert: Risk of leaf rust in Arabica plantations.', region: 'jabar' },
    { id: 5, type: 'CRIT', message: 'Irrigation water level at Waduk Jatiluhur below normal threshold.', region: 'jabar' },
    { id: 6, type: 'WARN', message: 'Pest alert: Wereng Coklat (Brown Planthopper) reported in Demak.', region: 'jateng' },
    { id: 7, type: 'INFO', message: 'Optimal planting window for dry-season corn opens next week.', region: 'jatim' },
  ];

  return alerts.filter(a => a.region === 'all' || a.region === regionId);
}
