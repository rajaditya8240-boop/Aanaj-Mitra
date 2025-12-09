
export type View = 'dashboard' | 'planner' | 'pest-detector' | 'market-trends' | 'chatbot' | 'soil-testing' | 'fertilizer-planner' | 'vegetable-dashboard' | 'fruit-dashboard' | 'crop-rotation' | 'profit-calculator' | 'yield-predictor' | 'seed-selector' | 'irrigation-planner' | 'fertilizer-toxicity' | 'climate-classifier' | 'disaster-management' | 'carbon-footprint' | 'future-forecaster' | 'farmer-market' | 'mann-ki-baat' | 'shop-locator' | 'farm-guide';

export type Language = 'en' | 'hi';

export interface CropSuggestion {
  cropName: string;
  description: string;
  soilType: string;
  waterNeeds: string;
  expectedYield: string;
  emoji: string;
}

export interface WeatherForecast {
    day: string;
    minTemp: string;
    maxTemp: string;
    humidity: string;
    rainChance: string;
    windSpeed: string;
    condition: string;
    icon: 'sunny' | 'cloudy' | 'rain' | 'storm';
}

export interface WeatherData {
    forecast: WeatherForecast[];
    alerts: string[];
}

export interface SoilAnalysisResult {
    healthScore: number;
    healthRating: string;
    deficiencies: string[];
    compatibleCrops: string[];
    chemicalFertilizers: string[];
    organicAlternatives: string[];
    summary: string;
}

export interface PricePoint {
    month: string;
    price: number;
}

export interface MandiRate {
    mandiName: string;
    rate: string;
    arrivalVolume: string;
}

export interface MarketTrendData {
    cropName: string;
    emoji: string;
    region: string;
    currentPrice: string;
    priceTrend: 'up' | 'down' | 'stable';
    priceHistory: PricePoint[];
    mandiRates: MandiRate[];
    forecast: string;
    bestTimeToSell: string;
    predictionConfidence: number;
    sources?: { title: string; uri: string }[];
}

export interface FertilizerItem {
    name: string;
    quantityPerAcre: string;
    totalQuantity: string;
    unit: string;
    estimatedCost: number;
    description: string;
}

export interface FertilizerStage {
    stageName: string;
    timing: string;
    chemical: FertilizerItem[];
    organic: FertilizerItem[];
}

export interface FertilizerPlan {
    cropName: string;
    landSize: number;
    currency: string;
    stages: FertilizerStage[];
    totalCostChemical: number;
    totalCostOrganic: number;
    tips: string[];
}

// Vegetable Dashboard Types
export interface VegEconomics {
    estimatedCost: number;
    grossIncome: number;
    netProfit: number;
    roi: string;
}

export interface VegTimeline {
    sowing: string;
    germination: string;
    flowering: string;
    harvestStart: string;
    harvestEnd: string;
    totalDuration: string;
}

export interface VegPest {
    name: string;
    symptoms: string;
    prevention: string;
    solution: string;
}

export interface VegetablePlan {
    cropName: string;
    variety: string;
    season: string;
    landSize: number;
    sowingMethod: string;
    seedRate: string;
    spacing: string;
    irrigationDetails: string;
    economics: VegEconomics;
    timeline: VegTimeline;
    fertilizerSummary: string;
    pests: VegPest[];
    tips: string[];
}

// Fruit Dashboard Types
export interface FruitClimate {
    temperature: string;
    rainfall: string;
    soilPh: string;
    bestSeason: string;
}

export interface FruitPlantation {
    spacing: string;
    method: string;
    pitSize: string;
    plantsPerAcre: string;
}

export interface FruitDisease {
    name: string;
    symptoms: string;
    solution: string;
}

export interface FruitMarket {
    currentPrice: string;
    trend: 'Rising' | 'Falling' | 'Stable';
    demand: string;
    exportPotential: string;
}

export interface FruitPlan {
    cropName: string;
    type: 'Evergreen' | 'Seasonal';
    variety: string;
    climate: FruitClimate;
    plantation: FruitPlantation;
    fertilizerTimeline: string[]; // List of timeline steps
    diseases: FruitDisease[];
    market: FruitMarket;
    tips: string[];
}

// Rotation Planner Types
export interface RotationStep {
    season: string;
    cropName: string;
    type: string; // Legume, Cereal, etc.
    reason: string; // Why this crop?
    nutrientBenefit: string;
}

export interface RotationPlan {
    planName: string;
    duration: string;
    steps: RotationStep[];
    soilHealthImpact: string;
    pestControlImpact: string;
    economicBenefit: string;
}

// Profit Calculator Types
export interface CostBreakdown {
    seedCost: number;
    fertilizerCost: number;
    pesticideCost: number;
    waterCost: number;
    laborCost: number;
    machineryCost: number;
    miscCost: number;
}

export interface CostProfitAnalysis {
    cropName: string;
    landSize: number;
    totalCost: number;
    breakdown: CostBreakdown;
    expectedYield: string;
    marketRate: string;
    grossIncome: number;
    netProfit: number;
    roi: string;
    insights: string[];
    sources?: { title: string; uri: string }[];
    isEstimate?: boolean;
}

// Yield Predictor Types
export interface YieldPredictionResult {
    cropName: string;
    level: 'High' | 'Medium' | 'Low';
    quantityPerAcre: string;
    totalYield: string;
    confidenceScore: number;
    keyFactors: string[];
    improvementTips: string[];
}

// Seed Selector Types
export interface SeedVariety {
    name: string;
    duration: string;
    potentialYield: string;
    keyFeatures: string[];
    resistance: string[]; // Diseases/Pests/Drought
}

export interface SeedRecommendation {
    crop: string;
    hybrids: SeedVariety[];
    local: SeedVariety[];
    special: SeedVariety[]; // Drought/Disease resistant focused
}

// Irrigation Planner Types
export interface IrrigationPlan {
    cropName: string;
    landSize: number;
    totalWaterNeededLiters: number;
    rainfallContributionLiters: number;
    netIrrigationNeededLiters: number;
    schedule: string; // e.g., "Every 4 days"
    dripSavingsPercent: number;
    dripSavingsLiters: number;
    estimatedCost: number; // Cost of pumping
    tips: string[];
}

// Toxicity Checker Types
export interface FertilizerCheck {
    fertilizerName: string;
    inputQuantity: number;
    recommendedQuantity: number;
    status: 'Balanced' | 'Under-dose' | 'Over-dose';
    percentageDeviation: string; // "40% Higher"
    riskDescription: string; // "Risk of burning leaves"
}

export interface ToxicityAnalysis {
    overallStatus: 'Safe' | 'Warning' | 'Danger';
    toxicityScore: number; // 0 (Safe) to 100 (Toxic)
    summary: string;
    checks: FertilizerCheck[];
    remedies: string[];
}

// Climate Zone Classifier Types
export interface ClimateZoneResult {
    zoneName: string; // e.g., "Semi-Arid", "Coastal"
    zoneDescription: string;
    characteristics: string[]; // e.g. "Low Rainfall", "High Temp"
    suitableCrops: string[];
    majorChallenges: string[];
    farmingTechniques: string[]; // e.g. "Mulching", "Drip Irrigation"
}

// Disaster Management Types
export interface DisasterGuidance {
    disasterType: string;
    severityLevel: 'Moderate' | 'High' | 'Severe';
    immediateActions: string[];
    recoverySteps: string[];
    agronomicAdvice: string; // Specific chemical/fertilizer usage
    preventativeMeasures: string[];
    safetyTips: string[]; // For the farmer personally
}

// Carbon Footprint Types
export interface CarbonFootprintResult {
    totalEmissions: number; // Tonnes of CO2 equivalent per year
    breakdown: {
        fertilizerEmissions: number;
        fuelEmissions: number;
        livestockEmissions: number;
        paddyEmissions: number; // Methane from rice fields
    };
    treeOffset: number; // Number of trees needed to offset
    sustainabilityScore: number; // 0-100 (100 is best/carbon neutral)
    reductionStrategies: string[];
    organicComparison: string; // Text explaining how organic farming would change this
}

// Future Forecaster Types
export interface FuturePrediction {
    year: number; // 1 to 5
    soilHealth: number; // 0-100 score
    profitMargin: number; // Percentage change (positive or negative)
    waterLevel: number; // 0-100 Availability Index
    successRate: number; // 0-100 Probability
    recommendedCrops: string[];
    summary: string;
}

export interface FarmFutureReport {
    predictions: FuturePrediction[];
    overallTrend: 'improving' | 'declining' | 'volatile';
    riskAnalysis: string;
    strategicAdvice: string[];
}

// Mann Ki Baat Types
export interface FeedbackItem {
    id: string;
    name: string;
    location: string;
    message: string;
    date: string;
    sentiment?: 'Positive' | 'Negative' | 'Neutral';
    category?: string;
    summary?: string;
}

export interface FeedbackAnalysis {
    sentiment: 'Positive' | 'Negative' | 'Neutral';
    category: string;
    summary: string;
}

// Farm Guide Types
export interface FarmEquipment {
    stage: string;
    toolName: string;
    type: 'Manual' | 'Machinery' | 'Chemical';
    purpose: string;
    estimatedCost: string; 
}

export interface SoilPrepStep {
    stepName: string;
    description: string;
    timing: string;
}

export interface FarmGuideResult {
    cropName: string;
    equipmentPlan: FarmEquipment[];
    soilPreparation: SoilPrepStep[];
    yieldTips: string[];
    profitStrategies: string[];
}