
import type { Language } from './types';

interface Translation {
  // Navigation & General
  appTitle: string;
  subtitle: string;
  dashboard: string;
  mandiConnect: string;
  shopLocator: string;
  farmGuide: string;
  disasterMode: string;
  futureFarm: string;
  carbonFootprint: string;
  vegPlan: string;
  fruitPlan: string;
  climateZone: string;
  irrigation: string;
  seeds: string;
  profitCalc: string;
  yieldPred: string;
  toxicity: string;
  rotation: string;
  fertilizers: string;
  soilTest: string;
  cropPlanner: string;
  pestDetect: string;
  marketTrends: string;
  krishiBot: string;
  mannKiBaat: string;
  more: string;
  footerRights: string;
  footerEmpower: string;
  welcome: string;
  welcomeSub: string;
  refresh: string;
  analyzing: string;
  calculate: string;
  submit: string;
  cropName: string;
  state: string;
  district: string;
  village: string;
  landSize: string;
  select: string;
  loading: string;
  error: string;
  optional: string;
  
  // Location
  detectLocation: string;
  detecting: string;
  locationError: string;
  useCurrentLoc: string;

  // Lists
  seasons: string[];
  months: string[];
  soilTypes: string[];
  waterSources: string[];
  cropCategories: string[];
  weatherOpts: string[];
  fertilizerOpts: string[];
  pestOpts: string[];
  
  // New Lists
  popularVegetables: string[];
  popularFruits: string[];
  kharifCrops: string[];
  rabiCrops: string[];
  zaidCrops: string[];
  disasterTypesList: string[];
  durations: string[];
  shopCategories: string[];

  // Component Specific
  plannerTitle: string;
  plannerDesc: string;
  budget: string;
  
  pestTitle: string;
  pestDesc: string;
  uploadImage: string;
  detect: string;

  marketTitle: string;
  marketDesc: string;
  checkRates: string;
  region: string;

  soilTitle: string;
  soilDesc: string;
  manualEntry: string;
  uploadReport: string;
  nVal: string;
  pVal: string;
  kVal: string;
  phVal: string;
  ecVal: string;
  generateAnalysis: string;
  healthScore: string;
  deficiencies: string;
  recommendations: string;
  chemical: string;
  organic: string;
  summary: string;

  fertTitle: string;
  fertDesc: string;
  calcPlan: string;
  estChemCost: string;
  estOrgCost: string;
  fertSchedule: string;
  tips: string;

  vegTitle: string;
  vegDesc: string;
  variety: string;
  sowingMethod: string;
  projectedProfit: string;
  financialBreakdown: string;
  grossIncome: string;
  netProfit: string;
  timeline: string;
  sowing: string;
  germination: string;
  flowering: string;
  harvestStart: string;
  harvestEnd: string;
  pestSolutions: string;

  fruitTitle: string;
  fruitDesc: string;
  orchardGuide: string;
  climateSoil: string;
  plantationGuide: string;
  marketTrend: string;
  diseases: string;
  
  rotTitle: string;
  rotDesc: string;
  currentCrop: string;
  duration: string;
  soilHealth: string;
  pestControl: string;
  economicBenefit: string;
  why: string;
  benefit: string;

  yieldTitle: string;
  yieldDesc: string;
  weatherOutlook: string;
  fertInput: string;
  pestStatus: string;
  predict: string;
  estPerAcre: string;
  totalExpected: string;
  keyFactors: string;
  improvementTips: string;

  seedTitle: string;
  seedDesc: string;
  findSeeds: string;
  highYieldHybrid: string;
  localVariety: string;
  resistantVariety: string;
  keyFeatures: string;

  irrTitle: string;
  irrDesc: string;
  calcWater: string;
  netIrrigation: string;
  waterBalance: string;
  rainfallContrib: string;
  techSavings: string;
  energyCost: string;
  waterTips: string;

  toxTitle: string;
  toxDesc: string;
  checkToxicity: string;
  proposedQty: string;
  overallStatus: string;
  toxicityScore: string;
  correctiveActions: string;
  input: string;
  recommended: string;

  climTitle: string;
  climDesc: string;
  classify: string;
  keyChar: string;
  suitableCrops: string;
  majorChallenges: string;
  farmTech: string;

  disasterTitle: string;
  disasterDesc: string;
  disasterType: string;
  getHelp: string;
  affectedCrop: string;
  severity: string;
  immediateActions: string;
  agronomicAdvice: string;
  recoverySteps: string;
  preventativeMeasures: string;
  farmerSafety: string;

  carbonTitle: string;
  carbonDesc: string;
  paddyArea: string;
  livestock: string;
  ureaUsage: string;
  fuelUsage: string;
  calcFootprint: string;
  totalFootprint: string;
  sustainScore: string;
  natureSolution: string;
  treesNeeded: string;
  emissionBreakdown: string;
  organicImpact: string;
  reductionStrat: string;

  futureTitle: string;
  futureDesc: string;
  predictFuture: string;
  overallOutlook: string;
  riskAnalysis: string;
  keyTrends: string;
  yearlyForecast: string;
  stratRoadmap: string;
  successRate: string;

  marketPlaceTitle: string;
  login: string;
  signup: string;
  username: string;
  password: string;
  fullName: string;
  createId: string;
  accessDash: string;
  sellProduce: string;
  quantity: string;
  price: string;
  listItem: string;
  yourListings: string;
  yourPrice: string;
  comparePrice: string;
  marketAvg: string;
  otherFarmers: string;
  edit: string;
  delete: string;
  noListings: string;

  mkbTitle: string;
  mkbSubtitle: string;
  mkbDesc: string;
  shareYourVoice: string;
  recentVoices: string;
  feedbackForm: string;
  name: string;
  message: string;
  submitFeedback: string;
  category: string;
  aiAnalysis: string;
  processingFeedback: string;
  noFeedback: string;

  shopLocatorTitle: string;
  shopLocatorDesc: string;
  shopCategory: string;
  findShops: string;
  findingShops: string;
  nearbyShops: string;
  viewMap: string;
  address: string;

  // Farm Guide
  farmGuideTitle: string;
  farmGuideDesc: string;
  generateGuide: string;
  equipmentChecklist: string;
  soilPrep: string;
  profitTips: string;
  step: string;
  tool: string;
  purpose: string;
  estimatedCost: string;
}

export const translations: Record<Language, Translation> = {
  en: {
    appTitle: "Aanaj Mitra",
    subtitle: "Smart Crop Planner",
    dashboard: "Dashboard",
    mandiConnect: "🏪 Mandi Connect",
    shopLocator: "📍 Agri Shops",
    farmGuide: "🚜 Farm Guide",
    disasterMode: "🚨 Disaster Mode",
    futureFarm: "🔮 Future Farm",
    carbonFootprint: "Carbon Footprint",
    vegPlan: "Veg Plan",
    fruitPlan: "Fruit Plan",
    climateZone: "Climate Zone",
    irrigation: "Irrigation",
    seeds: "Seeds",
    profitCalc: "Profit",
    yieldPred: "Yield",
    toxicity: "Toxicity Check",
    rotation: "Rotation",
    fertilizers: "Fertilizer",
    soilTest: "Soil",
    cropPlanner: "Planner",
    pestDetect: "Pest",
    marketTrends: "Market",
    krishiBot: "Bot",
    mannKiBaat: "Mann Ki Baat",
    more: "More...",
    footerRights: "Aanaj Mitra. All rights reserved.",
    footerEmpower: "Empowering Farmers with Technology",
    welcome: "Welcome to Aanaj Mitra",
    welcomeSub: "Your AI-powered partner in modern farming.",
    refresh: "Refresh",
    analyzing: "Analyzing...",
    calculate: "Calculate",
    submit: "Submit",
    cropName: "Crop Name",
    state: "State",
    district: "District / City",
    village: "Village",
    landSize: "Land Size (Acres)",
    select: "Select",
    loading: "Loading...",
    error: "An error occurred. Please try again.",
    optional: "Optional",
    
    detectLocation: "Detect Location",
    detecting: "Detecting...",
    locationError: "Could not detect location.",
    useCurrentLoc: "Use Current Location",

    seasons: ["Kharif (Monsoon)", "Rabi (Winter)", "Zaid (Summer)"],
    months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
    soilTypes: ["Alluvial Soil", "Black Soil (Regur)", "Red Soil", "Laterite Soil", "Desert / Sandy Soil", "Mountain / Forest Soil", "Loamy Soil", "Clayey Soil", "Silt Soil"],
    waterSources: ["Rainfed (Monsoon)", "Well / Borewell", "Canal Irrigation", "Drip / Sprinkler", "River / Stream", "Limited Water"],
    cropCategories: ["All Types (Mixed)", "Vegetables", "Fruits", "Field Crops (Grains)", "Cash Crops", "Flowers"],
    weatherOpts: ["Excellent / Favorable", "Average / Seasonal", "Drought / Low Rain", "Heavy Rain / Flood Risk", "Variable / Unpredictable"],
    fertilizerOpts: ["Optimal Standard Dose", "Low / Insufficient", "High / Excessive", "Organic Only", "Chemical Only"],
    pestOpts: ["None / Healthy", "Low Incidence", "Moderate Infestation", "Severe Attack"],

    popularVegetables: ["Tomato", "Onion", "Potato", "Brinjal", "Okra", "Cauliflower", "Cabbage", "Spinach", "Chili", "Cucumber", "Bottle Gourd", "Bitter Gourd", "Carrot", "Radish", "Peas"],
    popularFruits: ["Mango", "Banana", "Papaya", "Guava", "Pomegranate", "Watermelon", "Muskmelon", "Orange", "Lemon", "Apple", "Grapes", "Custard Apple", "Pineapple", "Dragon Fruit"],
    kharifCrops: ["Rice (Paddy)", "Maize", "Sorghum (Jowar)", "Pearl Millet (Bajra)", "Finger Millet (Ragi)", "Cotton", "Sugarcane", "Soybean", "Groundnut", "Tur (Arhar)", "Urad", "Moong"],
    rabiCrops: ["Wheat", "Barley", "Chickpea (Gram)", "Mustard", "Masoor (Lentil)", "Peas (Field)", "Oats", "Linseed", "Potato (Field)"],
    zaidCrops: ["Watermelon", "Muskmelon", "Cucumber", "Bitter Gourd", "Pumpkin", "Moong (Summer)", "Sunflower", "Fodder Maize", "Cowpea"],
    disasterTypesList: ["Flood / Heavy Rain", "Drought / Dry Spell", "Cyclone / High Winds", "Hailstorm", "Heatwave / High Temp", "Cold Wave / Frost", "Pest Outbreak"],
    durations: ["Next Season Only", "1 Year (2-3 Seasons)", "2 Years (Long Term)", "3 Years (Complete Cycle)"],
    shopCategories: ["Seeds & Saplings", "Fertilizers & Pesticides", "Farm Machinery", "Govt. Krishi Kendra / Society", "Organic Inputs", "All Categories"],

    plannerTitle: "Seasonal Crop Recommendation",
    plannerDesc: "Personalized farming plan based on location, soil, water, and budget.",
    budget: "Estimated Budget (₹)",

    pestTitle: "AI Pest & Disease Detector",
    pestDesc: "Upload a photo of your crop to get an instant diagnosis.",
    uploadImage: "Upload Image",
    detect: "Detect Pest",

    marketTitle: "Market Price Dashboard",
    marketDesc: "Real-time mandi rates, price history, and selling predictions.",
    checkRates: "Check Rates",
    region: "Region/Mandi",

    soilTitle: "Soil Analysis Dashboard",
    soilDesc: "Check soil health, get fertilizer plans, and crop suggestions.",
    manualEntry: "Manual Entry",
    uploadReport: "Upload Report (OCR)",
    nVal: "Nitrogen (N)",
    pVal: "Phosphorus (P)",
    kVal: "Potassium (K)",
    phVal: "pH Level",
    ecVal: "EC (dS/m)",
    generateAnalysis: "Generate Analysis",
    healthScore: "Health Score",
    deficiencies: "Deficiencies",
    recommendations: "Recommendations",
    chemical: "Chemical",
    organic: "Organic",
    summary: "Summary:",

    fertTitle: "Smart Fertilizer Planner",
    fertDesc: "Accurate quantity calculator & cost estimator.",
    calcPlan: "Calculate Plan",
    estChemCost: "Est. Chemical Cost",
    estOrgCost: "Est. Organic Cost",
    fertSchedule: "Fertilizer Schedule",
    tips: "Tips",

    vegTitle: "Vegetable Crop Planner",
    vegDesc: "Specialized dashboard for vegetables and horticulture.",
    variety: "Variety",
    sowingMethod: "Sowing Method",
    projectedProfit: "Projected Net Profit",
    financialBreakdown: "Financial Breakdown",
    grossIncome: "Gross Income",
    netProfit: "Net Profit",
    timeline: "Crop Cycle Timeline",
    sowing: "Sowing",
    germination: "Germination",
    flowering: "Flowering",
    harvestStart: "Harvest Start",
    harvestEnd: "Harvest End",
    pestSolutions: "Pest Solutions",

    fruitTitle: "Fruit Crop Planner",
    fruitDesc: "Specialized guide for Orchards & Seasonal Fruits.",
    orchardGuide: "Plantation Guide",
    climateSoil: "Climate & Soil",
    plantationGuide: "Plantation Guide",
    marketTrend: "Market Trend",
    diseases: "Common Diseases",

    rotTitle: "AI Crop Rotation Planner",
    rotDesc: "Plan sustainable cycles to boost soil health and reduce pests.",
    currentCrop: "Current / Previous Crop",
    duration: "Planning Duration",
    soilHealth: "Soil Health",
    pestControl: "Pest Control",
    economicBenefit: "Economic Benefit",
    why: "Why?",
    benefit: "Benefit:",

    yieldTitle: "AI Yield Predictor",
    yieldDesc: "Forecast your harvest based on soil, weather, and inputs.",
    weatherOutlook: "Weather Outlook",
    fertInput: "Fertilizer Input",
    pestStatus: "Pest Status",
    predict: "Predict Yield",
    estPerAcre: "Est. per Acre",
    totalExpected: "Total Expected",
    keyFactors: "Key Factors",
    improvementTips: "Tips",

    seedTitle: "Smart Seed Selector",
    seedDesc: "Find the best Hybrid, Desi, and Resistant seeds.",
    findSeeds: "Find Seeds",
    highYieldHybrid: "High-Yielding Hybrids",
    localVariety: "Local / Desi Varieties",
    resistantVariety: "Special Resistant",
    keyFeatures: "Key Features",

    irrTitle: "Smart Irrigation Planner",
    irrDesc: "Optimize water usage, subtract rainfall, and estimate pumping costs.",
    calcWater: "Calculate Needs",
    netIrrigation: "Net Irrigation Needed",
    waterBalance: "Water Balance Sheet",
    rainfallContrib: "Rainfall Contribution",
    techSavings: "Smart Tech Savings",
    energyCost: "Estimated Energy Cost",
    waterTips: "Water Conservation Tips",

    toxTitle: "Fertilizer Toxicity Checker",
    toxDesc: "Prevent chemical overdose and crop burning risk.",
    checkToxicity: "Check Toxicity",
    proposedQty: "Proposed Quantities (kg)",
    overallStatus: "Status:",
    toxicityScore: "Toxicity Score",
    correctiveActions: "Corrective Actions",
    input: "Your Input",
    recommended: "Recommended",

    climTitle: "Climate Zone Classifier",
    climDesc: "Identify your agro-climatic zone specifically by village/district.",
    classify: "Classify Zone",
    keyChar: "Key Characteristics",
    suitableCrops: "Best Suitable Crops",
    majorChallenges: "Major Challenges",
    farmTech: "Recommended Farming Techniques",

    disasterTitle: "Disaster Mode Alerts",
    disasterDesc: "Emergency guidance for floods, drought, and extreme weather.",
    disasterType: "Disaster Type",
    getHelp: "Get Emergency Help",
    affectedCrop: "Affected Crop",
    severity: "Severity Assessment",
    immediateActions: "IMMEDIATE ACTIONS (Do this NOW)",
    agronomicAdvice: "Agronomic / Chemical Advice",
    recoverySteps: "Recovery Steps",
    preventativeMeasures: "Preventative Measures",
    farmerSafety: "Farmer Safety First",

    carbonTitle: "Farm Carbon Footprint",
    carbonDesc: "Measure your environmental impact.",
    paddyArea: "Paddy/Rice Area (Acres)",
    livestock: "Livestock Count",
    ureaUsage: "Urea Usage (Bags)",
    fuelUsage: "Diesel Usage (Liters)",
    calcFootprint: "Calculate Footprint",
    totalFootprint: "Total Carbon Footprint",
    sustainScore: "Sustainability Score",
    natureSolution: "Nature's Solution",
    treesNeeded: "Trees Needed",
    emissionBreakdown: "Emission Sources Breakdown",
    organicImpact: "Chemical vs Organic Impact",
    reductionStrat: "Reduction Strategies",

    futureTitle: "Future Farm Predictor",
    futureDesc: "AI-powered 5-Year forecast for soil, water, and profitability.",
    predictFuture: "Predict Future",
    overallOutlook: "Overall Outlook",
    riskAnalysis: "Risk Analysis",
    keyTrends: "Key Metric Trends",
    yearlyForecast: "Yearly Forecast",
    stratRoadmap: "Strategic Roadmap",
    successRate: "Success",

    marketPlaceTitle: "Mandi Connect",
    login: "Login",
    signup: "Create ID",
    username: "Username",
    password: "Password",
    fullName: "Full Name",
    createId: "Create Farmer ID",
    accessDash: "Access Dashboard",
    sellProduce: "Sell Your Produce",
    quantity: "Quantity (Qt)",
    price: "Price (₹/Qt)",
    listItem: "List Item",
    yourListings: "Your Listings",
    yourPrice: "Your Price",
    comparePrice: "Compare Price",
    marketAvg: "Market Avg",
    otherFarmers: "Other Farmers",
    edit: "Edit",
    delete: "Delete",
    noListings: "No listings",

    mkbTitle: "Mann Ki Baat",
    mkbSubtitle: "Community Feedback",
    mkbDesc: "Share your thoughts, challenges, and success stories with the farming community.",
    shareYourVoice: "Share Your Voice",
    recentVoices: "Community Voices",
    feedbackForm: "Feedback Form",
    name: "Name",
    message: "Your Message",
    submitFeedback: "Submit Feedback",
    category: "Category",
    aiAnalysis: "AI Analysis",
    processingFeedback: "Analyzing feedback sentiment...",
    noFeedback: "No feedback yet. Be the first to share!",
    
    shopLocatorTitle: "Agri Shop Locator",
    shopLocatorDesc: "Find nearest seeds, fertilizers, government societies and equipment shops.",
    shopCategory: "Shop Category",
    findShops: "Find Shops",
    findingShops: "Searching real-time locations via Google Maps...",
    nearbyShops: "Nearby Shops",
    viewMap: "View on Map",
    address: "Address",

    farmGuideTitle: "Complete Farm Guide",
    farmGuideDesc: "Complete checklist for tools, soil prep, and maximum yield.",
    generateGuide: "Generate Farm Guide",
    equipmentChecklist: "Equipment Checklist",
    soilPrep: "Soil Preparation Steps",
    profitTips: "Profit & Yield Maximization",
    step: "Step",
    tool: "Tool/Equipment",
    purpose: "Purpose",
    estimatedCost: "Est. Cost",
  },
  hi: {
    appTitle: "अनाज मित्र",
    subtitle: "स्मार्ट फसल योजना",
    dashboard: "डैशबोर्ड",
    mandiConnect: "🏪 मंडी कनेक्ट",
    shopLocator: "📍 कृषि दुकानें",
    farmGuide: "🚜 फार्म गाइड",
    disasterMode: "🚨 आपदा मोड",
    futureFarm: "🔮 भविष्य की खेती",
    carbonFootprint: "कार्बन फुटप्रिंट",
    vegPlan: "सब्जी योजना",
    fruitPlan: "फल योजना",
    climateZone: "जलवायु क्षेत्र",
    irrigation: "सिंचाई",
    seeds: "बीज",
    profitCalc: "मुनाफा",
    yieldPred: "उपज",
    toxicity: "विषाक्तता जांच",
    rotation: "फसल चक्र",
    fertilizers: "उर्वरक",
    soilTest: "मिट्टी जांच",
    cropPlanner: "योजना",
    pestDetect: "कीट पहचान",
    marketTrends: "बाज़ार मूल्य",
    krishiBot: "बॉट",
    mannKiBaat: "मन की बात",
    more: "अधिक...",
    footerRights: "अनाज मित्र। सर्वाधिकार सुरक्षित।",
    footerEmpower: "तकनीक के साथ किसानों को सशक्त बनाना",
    welcome: "अनाज मित्र में आपका स्वागत है",
    welcomeSub: "आधुनिक खेती में आपका एआई साथी।",
    refresh: "ताज़ा करें",
    analyzing: "विश्लेषण हो रहा है...",
    calculate: "गणना करें",
    submit: "जमा करें",
    cropName: "फसल का नाम",
    state: "राज्य",
    district: "जिला / शहर",
    village: "गाँव",
    landSize: "जमीन (एकड़)",
    select: "चुनें",
    loading: "लोड हो रहा है...",
    error: "त्रुटि हुई। कृपया पुनः प्रयास करें।",
    optional: "वैकल्पिक",

    detectLocation: "स्थान का पता लगाएं",
    detecting: "खोज रहा है...",
    locationError: "स्थान का पता नहीं चल सका।",
    useCurrentLoc: "वर्तमान स्थान का प्रयोग करें",

    seasons: ["खरीफ (मानसून)", "रबी (सर्दी)", "ज़ैद (गर्मी)"],
    months: ["जनवरी", "फरवरी", "मार्च", "अप्रैल", "मई", "जून", "जुलाई", "अगस्त", "सितंबर", "अक्टूबर", "नवंबर", "दिसंबर"],
    soilTypes: ["जलोढ़ मिट्टी", "काली मिट्टी", "लाल मिट्टी", "लेटराइट मिट्टी", "रेतीली मिट्टी", "पहाड़ी मिट्टी", "दोमट मिट्टी", "चिकनी मिट्टी", "गाद मिट्टी"],
    waterSources: ["बारिश पर निर्भर", "कुआँ / बोरवेल", "नहर सिंचाई", "ड्रिप / स्प्रिंकलर", "नदी / नाला", "पानी की कमी"],
    cropCategories: ["सभी प्रकार (मिश्रित)", "सब्जियाँ", "फल", "अनाज / दालें", "नकदी फसलें", "फूल"],
    weatherOpts: ["उत्कृष्ट / अनुकूल", "औसत / मौसमी", "सूखा / कम बारिश", "भारी बारिश / बाढ़", "परिवर्तनशील"],
    fertilizerOpts: ["इष्टतम मानक खुराक", "कम / अपर्याप्त", "उच्च / अत्यधिक", "केवल जैविक", "केवल रासायनिक"],
    pestOpts: ["कोई नहीं / स्वस्थ", "कम प्रभाव", "मध्यम संक्रमण", "गंभीर हमला"],

    popularVegetables: ["टमाटर", "प्याज", "आलू", "बैंगन", "भिंडी", "गोभी", "पत्ता गोभी", "पालक", "मिर्च", "खीरा", "लौकी", "करेला", "गाजर", "मूली", "मटर"],
    popularFruits: ["आम", "केला", "पपीता", "अमरूद", "अनार", "तरबूज", "खरबूजा", "संतरा", "नींबू", "सेब", "अंगूर", "सीताफल", "अनानास", "ड्रैगन फ्रूट"],
    kharifCrops: ["धान (चावल)", "मक्का", "ज्वार", "बाजरा", "रागी", "कपास", "गन्ना", "सोयाबीन", "मूंगफली", "अरहर (तूर)", "उड़द", "मूंग"],
    rabiCrops: ["गेहूं", "जौ", "चना", "सरसों", "मसूर", "मटर (खेत)", "जई", "अलसी", "आलू"],
    zaidCrops: ["तरबूज", "खरबूजा", "खीरा", "करेला", "कद्दू", "मूंग (ग्रीष्मकालीन)", "सूरजमुखी", "चारा मक्का", "लोबिया"],
    disasterTypesList: ["बाढ़ / भारी बारिश", "सूखा / जल संकट", "चक्रवात / तेज हवा", "ओलावृष्टि", "लू / उच्च तापमान", "शीत लहर / पाला", "कीट प्रकोप (टिड्डी)"],
    durations: ["केवल अगला मौसम", "1 वर्ष (2-3 मौसम)", "2 वर्ष (दीर्घकालिक)", "3 वर्ष (पूर्ण चक्र)"],
    shopCategories: ["बीज और पौधे", "उर्वरक और कीटनाशक", "कृषि मशीनरी", "सरकारी कृषि केंद्र / सोसायटी", "जैविक खाद", "सभी श्रेणियां"],

    plannerTitle: "मौसमी फसल सिफारिश",
    plannerDesc: "स्थान, मिट्टी, पानी और बजट के आधार पर व्यक्तिगत खेती की योजना।",
    budget: "अनुमानित बजट (₹)",

    pestTitle: "AI कीट और रोग पहचान",
    pestDesc: "तत्काल निदान पाने के लिए अपनी फसल की फोटो अपलोड करें।",
    uploadImage: "फोटो अपलोड करें",
    detect: "कीट पहचानें",

    marketTitle: "बाज़ार मूल्य डैशबोर्ड",
    marketDesc: "वास्तविक समय मंडी दरें, मूल्य इतिहास और बिक्री भविष्यवाणियां।",
    checkRates: "भाव देखें",
    region: "क्षेत्र / मंडी",

    soilTitle: "मिट्टी विश्लेषण डैशबोर्ड",
    soilDesc: "मिट्टी की सेहत जांचें, उर्वरक योजना और फसल सुझाव प्राप्त करें।",
    manualEntry: "मैनुअल प्रविष्टि",
    uploadReport: "रिपोर्ट अपलोड करें",
    nVal: "नाइट्रोजन (N)",
    pVal: "फॉस्फोरस (P)",
    kVal: "पोटेशियम (K)",
    phVal: "pH स्तर",
    ecVal: "EC (dS/m)",
    generateAnalysis: "विश्लेषण करें",
    healthScore: "स्वास्थ्य स्कोर",
    deficiencies: "कमियाँ",
    recommendations: "सिफारिशें",
    chemical: "रासायनिक",
    organic: "जैविक",
    summary: "सारांश:",

    fertTitle: "स्मार्ट उर्वरक योजनाकार",
    fertDesc: "सटीक मात्रा कैलकुलेटर और लागत अनुमान।",
    calcPlan: "योजना बनाएं",
    estChemCost: "अनुमानित रासायनिक लागत",
    estOrgCost: "अनुमानित जैविक लागत",
    fertSchedule: "उर्वरक अनुसूची",
    tips: "टिप्स",

    vegTitle: "सब्जी फसल योजनाकार",
    vegDesc: "सब्जियों और बागवानी के लिए विशेष डैशबोर्ड।",
    variety: "किस्म",
    sowingMethod: "बुवाई की विधि",
    projectedProfit: "अनुमानित शुद्ध लाभ",
    financialBreakdown: "वित्तीय विवरण",
    grossIncome: "सकल आय",
    netProfit: "शुद्ध लाभ",
    timeline: "फसल चक्र समयरेखा",
    sowing: "बुवाई",
    germination: "अंकुरण",
    flowering: "फूल आना",
    harvestStart: "कटाई शुरू",
    harvestEnd: "कटाई समाप्त",
    pestSolutions: "कीट समाधान",

    fruitTitle: "फल फसल योजनाकार",
    fruitDesc: "बागों और मौसमी फलों के लिए विशेष गाइड।",
    orchardGuide: "बागवानी गाइड",
    climateSoil: "जलवायु और मिट्टी",
    plantationGuide: "रोपण गाइड",
    marketTrend: "बाज़ार रुझान",
    diseases: "सामान्य रोग",

    rotTitle: "AI फसल चक्र योजनाकार",
    rotDesc: "मिट्टी की सेहत बढ़ाने और कीटों को कम करने के लिए टिकाऊ चक्र।",
    currentCrop: "वर्तमान / पिछली फसल",
    duration: "योजना अवधि",
    soilHealth: "मिट्टी स्वास्थ्य",
    pestControl: "कीट नियंत्रण",
    economicBenefit: "आर्थिक लाभ",
    why: "क्यों?",
    benefit: "लाभ:",

    yieldTitle: "AI उपज अनुमानक",
    yieldDesc: "मिट्टी, मौसम और इनपुट के आधार पर अपनी फसल का पूर्वानुमान लगाएं।",
    weatherOutlook: "मौसम का पूर्वानुमान",
    fertInput: "उर्वरक इनपुट",
    pestStatus: "कीट स्थिति",
    predict: "उपज अनुमान लगाएं",
    estPerAcre: "प्रति एकड़ अनुमान",
    totalExpected: "कुल अनुमान",
    keyFactors: "मुख्य कारक",
    improvementTips: "सुधार के सुझाव",

    seedTitle: "स्मार्ट बीज चयनकर्ता",
    seedDesc: "अपनी खेती के लिए सर्वोत्तम हाइब्रिड और देसी बीज खोजें।",
    findSeeds: "बीज खोजें",
    highYieldHybrid: "अधिक उपज वाले हाइब्रिड",
    localVariety: "स्थानीय / देसी किस्में",
    resistantVariety: "विशेष प्रतिरोधी",
    keyFeatures: "मुख्य विशेषताएं",

    irrTitle: "स्मार्ट सिंचाई योजनाकार",
    irrDesc: "पानी का उपयोग अनुकूलित करें, वर्षा घटाएं और पंपिंग लागत का अनुमान लगाएं।",
    calcWater: "गणना करें",
    netIrrigation: "शुद्ध सिंचाई आवश्यकता",
    waterBalance: "जल संतुलन शीट",
    rainfallContrib: "वर्षा का योगदान",
    techSavings: "स्मार्ट तकनीक बचत",
    energyCost: "अनुमानित ऊर्जा लागत",
    waterTips: "जल संरक्षण युक्तियाँ",

    toxTitle: "उर्वरक विषाक्तता जांच",
    toxDesc: "रासायनिक ओवरडोज और फसल जलने के जोखिम को रोकें।",
    checkToxicity: "जांच करें",
    proposedQty: "प्रस्तावित मात्रा (किग्रा)",
    overallStatus: "स्थिति:",
    toxicityScore: "विषाक्तता स्कोर",
    correctiveActions: "सुधारात्मक उपाय",
    input: "आपका इनपुट",
    recommended: "अनुशंसित",

    climTitle: "जलवायु क्षेत्र क्लासिफायर",
    climDesc: "गाँव/जिले के आधार पर अपने कृषि-जलवायु क्षेत्र की पहचान करें।",
    classify: "क्षेत्र पहचानें",
    keyChar: "मुख्य विशेषताएं",
    suitableCrops: "सर्वोत्तम फसलें",
    majorChallenges: "प्रमुख चुनौतियां",
    farmTech: "अनुशंसित खेती तकनीकें",

    disasterTitle: "आपदा मोड अलर्ट",
    disasterDesc: "बाढ़, सूखा और खराब मौसम के लिए आपातकालीन मार्गदर्शन।",
    disasterType: "आपदा का प्रकार",
    getHelp: "मदद प्राप्त करें",
    affectedCrop: "प्रभावित फसल",
    severity: "गंभीरता आकलन",
    immediateActions: "तत्काल कार्रवाई (अभी करें)",
    agronomicAdvice: "कृषि / रासायनिक सलाह",
    recoverySteps: "पुनर्प्राप्ति चरण",
    preventativeMeasures: "निवारक उपाय",
    farmerSafety: "किसान सुरक्षा पहले",

    carbonTitle: "कृषि कार्बन फुटप्रिंट",
    carbonDesc: "अपने पर्यावरणीय प्रभाव को मापें।",
    paddyArea: "धान/चावल क्षेत्र (एकड़)",
    livestock: "पशुधन संख्या",
    ureaUsage: "यूरिया उपयोग (बैग)",
    fuelUsage: "डीजल उपयोग (लीटर)",
    calcFootprint: "फुटप्रिंट गणना",
    totalFootprint: "कुल कार्बन फुटप्रिंट",
    sustainScore: "स्थिरता स्कोर",
    natureSolution: "प्रकृति का समाधान",
    treesNeeded: "पेड़ चाहिए",
    emissionBreakdown: "उत्सर्जन स्रोत विवरण",
    organicImpact: "रासायनिक बनाम जैविक प्रभाव",
    reductionStrat: "कमी की रणनीतियाँ",

    futureTitle: "भविष्य की खेती का अनुमान",
    futureDesc: "मिट्टी, पानी और मुनाफे के लिए AI द्वारा 5 साल का पूर्वानुमान।",
    predictFuture: "भविष्य देखें",
    overallOutlook: "समग्र दृष्टिकोण",
    riskAnalysis: "जोखिम विश्लेषण",
    keyTrends: "मुख्य मीट्रिक रुझान",
    yearlyForecast: "वार्षिक पूर्वानुमान",
    stratRoadmap: "रणनीतिक रोडमैप",
    successRate: "सफलता",

    marketPlaceTitle: "मंडी कनेक्ट",
    login: "लॉगिन",
    signup: "आईडी बनाएं",
    username: "यूज़रनेम",
    password: "पासवर्ड",
    fullName: "पूरा नाम",
    createId: "किसान आईडी बनाएं",
    accessDash: "डैशबोर्ड खोलें",
    sellProduce: "अपनी उपज बेचें",
    quantity: "मात्रा (क्विंटल)",
    price: "कीमत (₹/क्विंटल)",
    listItem: "लिस्ट करें",
    yourListings: "आपकी लिस्टिंग",
    yourPrice: "आपकी कीमत",
    comparePrice: "भाव तुलना करें",
    marketAvg: "बाजार औसत",
    otherFarmers: "अन्य किसान",
    edit: "संपादित करें",
    delete: "हटाएं",
    noListings: "कोई लिस्टिंग नहीं",

    mkbTitle: "मन की बात",
    mkbSubtitle: "सामुदायिक सुझाव",
    mkbDesc: "अपने विचार, चुनौतियाँ और सफलता की कहानियाँ किसान समुदाय के साथ साझा करें।",
    shareYourVoice: "अपने विचार साझा करें",
    recentVoices: "सामुदायिक आवाज़ें",
    feedbackForm: "फीडबैक फॉर्म",
    name: "नाम",
    message: "आपका संदेश",
    submitFeedback: "सुझाव भेजें",
    category: "श्रेणी",
    aiAnalysis: "AI विश्लेषण",
    processingFeedback: "फीडबैक भावना का विश्लेषण...",
    noFeedback: "अभी तक कोई सुझाव नहीं। सबसे पहले साझा करें!",

    shopLocatorTitle: "कृषि दुकान खोजें",
    shopLocatorDesc: "निकटतम बीज, उर्वरक, सरकारी सोसायटी और उपकरण की दुकानें खोजें।",
    shopCategory: "दुकान श्रेणी",
    findShops: "दुकानें खोजें",
    findingShops: "Google Maps के माध्यम से वास्तविक समय के स्थानों को खोज रहा है...",
    nearbyShops: "आस-पास की दुकानें",
    viewMap: "मैप पर देखें",
    address: "पता",

    farmGuideTitle: "संपूर्ण फार्म गाइड",
    farmGuideDesc: "उपकरण, मिट्टी की तैयारी और अधिकतम उपज के लिए पूरी चेकलिस्ट।",
    generateGuide: "गाइड तैयार करें",
    equipmentChecklist: "उपकरण चेकलिस्ट",
    soilPrep: "मिट्टी की तैयारी के चरण",
    profitTips: "मुनाफा और उपज अधिकतम करें",
    step: "चरण",
    tool: "उपकरण / मशीन",
    purpose: "उद्देश्य",
    estimatedCost: "अनुमानित लागत",
  }
};