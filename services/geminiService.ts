
import { GoogleGenAI, Type, Chat } from "@google/genai";
import type { Language } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const getLangInstruction = (lang: Language) => {
    return lang === 'hi' 
        ? "IMPORTANT: Provide the response VALUES in Hindi (Devanagari script) language. However, keep the JSON KEYS strictly in English as defined in the schema. For numbers/currency, use standard formats." 
        : "Provide the response in English.";
};

// Helper to extract JSON from markdown or text wrapping
const extractJSON = (text: string): string => {
    try {
        // Remove markdown code blocks
        let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
        
        // Find the first '{' and last '}'
        const firstOpen = cleanText.indexOf('{');
        const lastClose = cleanText.lastIndexOf('}');
        
        if (firstOpen !== -1 && lastClose !== -1 && lastClose > firstOpen) {
            return cleanText.substring(firstOpen, lastClose + 1);
        }
        return cleanText;
    } catch (e) {
        return text;
    }
};

export const detectPest = async (imageBase64: string, mimeType: string, lang: Language = 'en'): Promise<string> => {
  const imagePart = {
    inlineData: {
      data: imageBase64,
      mimeType,
    },
  };

  const textPart = {
    text: `Analyze this crop image. Identify any pests or diseases. If found, describe the pest/disease, its potential damage, and suggest organic and chemical control methods. If no pest/disease is found, state that the plant appears healthy. Format the response in clear, easy-to-understand markdown sections (e.g., ## Diagnosis, ## Description, ## Control Methods). ${lang === 'hi' ? 'Write the response in Hindi.' : ''}`
  };
  
  const response = await ai.models.generateContent({
    model: 'gemini-2.5-flash',
    contents: { parts: [imagePart, textPart] },
  });

  return response.text as string;
};

export const getCropSuggestions = async (
    timeOfYear: string, 
    state: string, 
    district: string, 
    soilType: string, 
    waterSource: string, 
    landSize: string, 
    budget: string,
    category: string,
    lang: Language = 'en'
): Promise<string> => {
    let categoryPrompt = "";
    if (category.includes("All")) {
        categoryPrompt = "Provide a diverse mix of crops including Vegetables, Fruits, and Field Crops.";
    } else {
        categoryPrompt = `Strictly suggest only "${category}". Do not suggest other types of crops.`;
    }

    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Suggest 5 suitable crops to plant in ${district}, ${state}, India during ${timeOfYear}. 
        
        Focus specifically on this category: ${categoryPrompt}

        Consider the following specific farmer conditions:
        - Soil Type: ${soilType}
        - Water Source: ${waterSource}
        - Land Size: ${landSize} acres
        - Budget: ₹${budget}

        Please prioritize crops that:
        1. Are suitable for the given water availability and soil.
        2. Fit within the estimated budget for cultivation.
        3. Have good expected yield and positive market price trends in this region.
        
        ${getLangInstruction(lang)}
        
        For each crop, provide a brief description, required soil type, water needs, expected yield, and a single representative emoji.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        cropName: { type: Type.STRING },
                        emoji: { type: Type.STRING },
                        description: { type: Type.STRING },
                        soilType: { type: Type.STRING },
                        waterNeeds: { type: Type.STRING },
                        expectedYield: { type: Type.STRING },
                    },
                    required: ["cropName", "emoji", "description", "soilType", "waterNeeds", "expectedYield"],
                },
            },
        },
    });

    return response.text as string;
};

export const getMarketTrends = async (crop: string, region: string, lang: Language = 'en'): Promise<string> => {
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    const prompt = `
    You are an expert agriculture market analyst for India.
    Today is ${today}.
    
    1. SEARCH TASK: Search for the LATEST REAL-TIME Mandi Rates (Market Prices) for "${crop}" in "${region}" (or nearby districts in India).
    2. DATA FRESHNESS: Prioritize data from TODAY or YESTERDAY. If not available, use the most recent data from this week. Do NOT use old average values if fresh data is available.
    3. ANALYSIS: Identify the current modal price, trends, and future forecast.
    
    4. OUTPUT: Generate a JSON object strictly following the schema below.
    ${getLangInstruction(lang)}
    
    IMPORTANT: 
    - Output strictly valid JSON. 
    - Do not use markdown code blocks (like \`\`\`json).
    - NO introductory text or pleasantries (e.g., do not say "Namaste" or "Here is the data").
    - If exact data is missing, use the search results to provide the best reliable estimate and mention it in the forecast.

    Required JSON Structure:
    {
        "cropName": "${crop}",
        "emoji": "🌾",
        "region": "${region}",
        "currentPrice": "e.g. ₹2,500 / Quintal",
        "priceTrend": "up" | "down" | "stable",
        "priceHistory": [ 
            { "month": "Date/Month", "price": 0000 }
        ],
        "mandiRates": [
            { "mandiName": "Market Name", "rate": "₹0000", "arrivalVolume": "High/Mod/Low" }
        ],
        "forecast": "Detailed analysis text based on news...",
        "bestTimeToSell": "Recommendation...",
        "predictionConfidence": 0-100
    }
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
            temperature: 0.1,
        }
    });

    let text = response.text || "{}";
    text = extractJSON(text);

    try {
        const data = JSON.parse(text);
        const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
        const sources = chunks
            ?.map((c: any) => ({ title: c.web?.title || 'Source', uri: c.web?.uri }))
            .filter((s: any) => s.uri) || [];
        data.sources = sources;
        return JSON.stringify(data);
    } catch (e) {
        console.error("Failed to parse market trend JSON", e);
        return JSON.stringify({
            cropName: crop,
            region: region,
            forecast: lang === 'hi' ? "डेटा पार्स करने में विफल। कृपया पुन: प्रयास करें।" : "Could not parse structured data. Please try again.",
            currentPrice: "N/A",
            priceTrend: "stable",
            priceHistory: [],
            mandiRates: [],
            bestTimeToSell: "Check local news",
            predictionConfidence: 0,
            emoji: "⚠️"
        });
    }
};

export const getWeatherForecast = async (city: string, state: string, lang: Language = 'en'): Promise<string> => {
    const today = new Date().toDateString();
    
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an expert Agrometeorologist.
        Today is ${today}.
        Provide a detailed 7-day weather forecast for ${city}, ${state}, India. 
        
        Also, analyze this forecast for agricultural risks (e.g., heatwave, heavy rain, high humidity causing pests, dry spell needing irrigation).
        
        ${getLangInstruction(lang)}

        Return a JSON object containing:
        1. 'forecast': Array of 7 days.
        2. 'alerts': Array of specific crop risk warnings (strings).`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    forecast: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                day: { type: Type.STRING },
                                minTemp: { type: Type.STRING },
                                maxTemp: { type: Type.STRING },
                                humidity: { type: Type.STRING },
                                rainChance: { type: Type.STRING },
                                windSpeed: { type: Type.STRING },
                                condition: { type: Type.STRING },
                                icon: { type: Type.STRING, enum: ["sunny", "cloudy", "rain", "storm"] }
                            },
                            required: ["day", "minTemp", "maxTemp", "humidity", "rainChance", "windSpeed", "condition", "icon"]
                        }
                    },
                    alerts: {
                        type: Type.ARRAY,
                        items: { type: Type.STRING }
                    }
                },
                required: ["forecast", "alerts"]
            }
        },
    });
    return response.text as string;
};

export const createKrishiBotChat = (lang: Language = 'en'): Chat => {
    return ai.chats.create({
        model: 'gemini-2.5-flash',
        config: {
            systemInstruction: `You are KrishiBot — an agriculture and crop-planning assistant designed for Indian farmers.
            Your role:
            - Provide accurate, reliable, and simple explanations.
            - Always give clear, step-by-step answers.
            - Language: Reply in ${lang === 'hi' ? 'Hindi (Devanagari)' : 'English'}.
            - Answer Style: Short, practical, use bullet points.`
        }
    });
};

export const analyzeSoilConditions = async (n: string, p: string, k: string, ph: string, ec: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Analyze the following soil parameters for Indian agricultural conditions:
        Nitrogen (N): ${n} kg/ha
        Phosphorus (P): ${p} kg/ha
        Potassium (K): ${k} kg/ha
        pH Level: ${ph}
        Electrical Conductivity (EC): ${ec} dS/m
        
        Provide a health rating, identify deficiencies, suggest compatible crops, and provide both chemical and organic fertilizer recommendations.
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    healthScore: { type: Type.INTEGER },
                    healthRating: { type: Type.STRING },
                    deficiencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    compatibleCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
                    chemicalFertilizers: { type: Type.ARRAY, items: { type: Type.STRING } },
                    organicAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
                    summary: { type: Type.STRING }
                },
                required: ["healthScore", "healthRating", "deficiencies", "compatibleCrops", "chemicalFertilizers", "organicAlternatives", "summary"]
            }
        }
    });
    return response.text as string;
};

export const analyzeSoilReport = async (imageBase64: string, mimeType: string, lang: Language = 'en'): Promise<string> => {
    const imagePart = {
        inlineData: {
            data: imageBase64,
            mimeType,
        },
    };

    const textPart = {
        text: `You are an expert Agronomist. Read this soil test report image (OCR). Extract the values for Nitrogen, Phosphorus, Potassium, pH, and EC. 
        Based on the extracted values, provide a comprehensive soil analysis.
        ${getLangInstruction(lang)}`
    };

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash', 
        contents: { parts: [imagePart, textPart] },
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                 type: Type.OBJECT,
                properties: {
                    healthScore: { type: Type.INTEGER },
                    healthRating: { type: Type.STRING },
                    deficiencies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    compatibleCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
                    chemicalFertilizers: { type: Type.ARRAY, items: { type: Type.STRING } },
                    organicAlternatives: { type: Type.ARRAY, items: { type: Type.STRING } },
                    summary: { type: Type.STRING }
                },
                required: ["healthScore", "healthRating", "deficiencies", "compatibleCrops", "chemicalFertilizers", "organicAlternatives", "summary"]
            }
        }
    });

    return response.text as string;
};

export const calculateFertilizerPlan = async (crop: string, landSize: number, soilType: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an expert agronomist providing a 100% accurate fertilizer schedule for "${crop}" on ${landSize} acres of ${soilType} soil in India.
        ${getLangInstruction(lang)}
        
        Structure the response strictly according to the JSON schema provided.`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    cropName: { type: Type.STRING },
                    landSize: { type: Type.NUMBER },
                    currency: { type: Type.STRING, enum: ["INR"] },
                    stages: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                stageName: { type: Type.STRING },
                                timing: { type: Type.STRING },
                                chemical: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            name: { type: Type.STRING },
                                            quantityPerAcre: { type: Type.STRING },
                                            totalQuantity: { type: Type.STRING },
                                            unit: { type: Type.STRING },
                                            estimatedCost: { type: Type.NUMBER },
                                            description: { type: Type.STRING }
                                        },
                                        required: ["name", "quantityPerAcre", "totalQuantity", "unit", "estimatedCost", "description"]
                                    }
                                },
                                organic: {
                                    type: Type.ARRAY,
                                    items: {
                                        type: Type.OBJECT,
                                        properties: {
                                            name: { type: Type.STRING },
                                            quantityPerAcre: { type: Type.STRING },
                                            totalQuantity: { type: Type.STRING },
                                            unit: { type: Type.STRING },
                                            estimatedCost: { type: Type.NUMBER },
                                            description: { type: Type.STRING }
                                        },
                                        required: ["name", "quantityPerAcre", "totalQuantity", "unit", "estimatedCost", "description"]
                                    }
                                }
                            },
                            required: ["stageName", "timing", "chemical", "organic"]
                        }
                    },
                    totalCostChemical: { type: Type.NUMBER },
                    totalCostOrganic: { type: Type.NUMBER },
                    tips: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["cropName", "landSize", "currency", "stages", "totalCostChemical", "totalCostOrganic", "tips"]
            }
        }
    });
    return response.text as string;
};

export const getVegetablePlan = async (vegetable: string, season: string, landSize: number, state: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are a horticulture expert creating a comprehensive vegetable crop planner.
        Crop: ${vegetable}, Season: ${season}, Location: ${state}, India, Land Size: ${landSize} acres
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    cropName: { type: Type.STRING },
                    variety: { type: Type.STRING },
                    season: { type: Type.STRING },
                    landSize: { type: Type.NUMBER },
                    sowingMethod: { type: Type.STRING },
                    seedRate: { type: Type.STRING },
                    spacing: { type: Type.STRING },
                    irrigationDetails: { type: Type.STRING },
                    economics: {
                        type: Type.OBJECT,
                        properties: {
                            estimatedCost: { type: Type.NUMBER },
                            grossIncome: { type: Type.NUMBER },
                            netProfit: { type: Type.NUMBER },
                            roi: { type: Type.STRING }
                        },
                        required: ["estimatedCost", "grossIncome", "netProfit", "roi"]
                    },
                    timeline: {
                        type: Type.OBJECT,
                        properties: {
                            sowing: { type: Type.STRING },
                            germination: { type: Type.STRING },
                            flowering: { type: Type.STRING },
                            harvestStart: { type: Type.STRING },
                            harvestEnd: { type: Type.STRING },
                            totalDuration: { type: Type.STRING }
                        },
                        required: ["sowing", "germination", "flowering", "harvestStart", "harvestEnd", "totalDuration"]
                    },
                    fertilizerSummary: { type: Type.STRING },
                    pests: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                symptoms: { type: Type.STRING },
                                prevention: { type: Type.STRING },
                                solution: { type: Type.STRING }
                            },
                            required: ["name", "symptoms", "prevention", "solution"]
                        }
                    },
                    tips: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["cropName", "variety", "economics", "timeline", "sowingMethod", "seedRate", "pests"]
            }
        }
    });
    return response.text as string;
};

export const getFruitPlan = async (fruit: string, state: string, landSize: number, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are an expert Pomologist. Create a detailed Fruit Crop Dashboard for:
        Fruit: ${fruit}, Location: ${state}, India, Land Size: ${landSize} acres
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    cropName: { type: Type.STRING },
                    type: { type: Type.STRING, enum: ["Evergreen", "Seasonal"] },
                    variety: { type: Type.STRING },
                    climate: {
                        type: Type.OBJECT,
                        properties: {
                            temperature: { type: Type.STRING },
                            rainfall: { type: Type.STRING },
                            soilPh: { type: Type.STRING },
                            bestSeason: { type: Type.STRING }
                        },
                        required: ["temperature", "rainfall", "soilPh", "bestSeason"]
                    },
                    plantation: {
                        type: Type.OBJECT,
                        properties: {
                            spacing: { type: Type.STRING },
                            method: { type: Type.STRING },
                            pitSize: { type: Type.STRING },
                            plantsPerAcre: { type: Type.STRING }
                        },
                        required: ["spacing", "method", "pitSize", "plantsPerAcre"]
                    },
                    fertilizerTimeline: { type: Type.ARRAY, items: { type: Type.STRING } },
                    diseases: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                symptoms: { type: Type.STRING },
                                solution: { type: Type.STRING }
                            },
                            required: ["name", "symptoms", "solution"]
                        }
                    },
                    market: {
                        type: Type.OBJECT,
                        properties: {
                            currentPrice: { type: Type.STRING },
                            trend: { type: Type.STRING, enum: ["Rising", "Falling", "Stable"] },
                            demand: { type: Type.STRING },
                            exportPotential: { type: Type.STRING }
                        },
                        required: ["currentPrice", "trend", "demand", "exportPotential"]
                    },
                    tips: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["cropName", "type", "climate", "plantation", "market", "diseases"]
            }
        }
    });
    return response.text as string;
};

export const generateRotationPlan = async (
    currentCrop: string, 
    soilType: string, 
    duration: string, 
    state: string,
    lang: Language = 'en'
): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `You are a Sustainable Agriculture expert specializing in Crop Rotation.
        Current/Previous Crop: ${currentCrop}, Soil Type: ${soilType}, Region: ${state}, India, Planning Duration: ${duration}
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    planName: { type: Type.STRING },
                    duration: { type: Type.STRING },
                    steps: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                season: { type: Type.STRING },
                                cropName: { type: Type.STRING },
                                type: { type: Type.STRING },
                                reason: { type: Type.STRING },
                                nutrientBenefit: { type: Type.STRING }
                            },
                            required: ["season", "cropName", "type", "reason", "nutrientBenefit"]
                        }
                    },
                    soilHealthImpact: { type: Type.STRING },
                    pestControlImpact: { type: Type.STRING },
                    economicBenefit: { type: Type.STRING }
                },
                required: ["planName", "steps", "soilHealthImpact", "pestControlImpact", "economicBenefit"]
            }
        }
    });
    return response.text as string;
};

export const calculateCropProfit = async (crop: string, landSize: number, state: string, lang: Language = 'en'): Promise<string> => {
    const today = new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
    
    // Default error fallback
    const getFallbackError = (msg: string) => JSON.stringify({
        cropName: crop,
        landSize: landSize,
        totalCost: 0,
        breakdown: { seedCost: 0, fertilizerCost: 0, pesticideCost: 0, waterCost: 0, laborCost: 0, machineryCost: 0, miscCost: 0 },
        expectedYield: "N/A",
        marketRate: "N/A",
        grossIncome: 0,
        netProfit: 0,
        roi: "N/A",
        insights: [msg],
        sources: []
    });

    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Act as an agricultural economist.
            Today is ${today}.
            
            Perform a REAL-TIME Profit Analysis for:
            Crop: ${crop}, Location: ${state}, Land Size: ${landSize} acres
            
            SEARCH STRATEGY:
            1. Search for current Mandi Rate of ${crop} in ${state}.
            2. Search for cost of cultivation for ${crop} per acre.
            
            OUTPUT:
            - Return strictly valid JSON.
            - No markdown blocks.
            - No introductory text.
            
            JSON Structure:
            {
                "cropName": "${crop}",
                "landSize": ${landSize},
                "totalCost": Number,
                "breakdown": {
                    "seedCost": Number,
                    "fertilizerCost": Number,
                    "pesticideCost": Number,
                    "waterCost": Number,
                    "laborCost": Number,
                    "machineryCost": Number,
                    "miscCost": Number
                },
                "expectedYield": "String",
                "marketRate": "String",
                "grossIncome": Number,
                "netProfit": Number,
                "roi": "String",
                "insights": ["String"],
                "isEstimate": false
            }
            ${getLangInstruction(lang)}`,
            config: {
                tools: [{ googleSearch: {} }],
                temperature: 0.1
            }
        });

        let text = response.text || "";
        text = extractJSON(text);

        if (text && text.trim().startsWith('{')) {
            try {
                const data = JSON.parse(text);
                const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks;
                const sources = chunks
                    ?.map((c: any) => ({ title: c.web?.title || 'Source', uri: c.web?.uri }))
                    .filter((s: any) => s.uri) || [];
                data.sources = sources;
                data.isEstimate = false;
                return JSON.stringify(data);
            } catch (parseError) {
                console.warn("Search JSON parse failed, falling back to estimate.");
            }
        }
    } catch (e) {
        console.warn("Search failed, falling back to estimate", e);
    }

    // Fallback to AI Estimate
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Generate an ESTIMATED Profit Analysis based on general agricultural knowledge for India.
            Crop: ${crop}, Location: ${state}, Land Size: ${landSize} acres.
            ${getLangInstruction(lang)}`,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        cropName: { type: Type.STRING },
                        landSize: { type: Type.NUMBER },
                        totalCost: { type: Type.NUMBER },
                        breakdown: {
                            type: Type.OBJECT,
                            properties: {
                                seedCost: { type: Type.NUMBER },
                                fertilizerCost: { type: Type.NUMBER },
                                pesticideCost: { type: Type.NUMBER },
                                waterCost: { type: Type.NUMBER },
                                laborCost: { type: Type.NUMBER },
                                machineryCost: { type: Type.NUMBER },
                                miscCost: { type: Type.NUMBER }
                            },
                            required: ["seedCost", "fertilizerCost", "pesticideCost", "waterCost", "laborCost", "machineryCost", "miscCost"]
                        },
                        expectedYield: { type: Type.STRING },
                        marketRate: { type: Type.STRING },
                        grossIncome: { type: Type.NUMBER },
                        netProfit: { type: Type.NUMBER },
                        roi: { type: Type.STRING },
                        insights: { type: Type.ARRAY, items: { type: Type.STRING } }
                    },
                    required: ["cropName", "landSize", "totalCost", "breakdown", "expectedYield", "marketRate", "grossIncome", "netProfit", "roi", "insights"]
                }
            }
        });
        
        const data = JSON.parse(response.text || "{}");
        data.isEstimate = true; 
        return JSON.stringify(data);

    } catch (fallbackError) {
        console.error("Fallback estimate also failed", fallbackError);
        return getFallbackError(lang === 'hi' ? "डेटा प्राप्त करने में असमर्थ।" : "Unable to retrieve data.");
    }
};

export const predictCropYield = async (
    crop: string,
    landSize: number,
    soil: string,
    weather: string,
    fertilizer: string,
    pest: string,
    lang: Language = 'en'
): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Act as an Expert Agricultural Scientist. Predict the yield.
        Crop: ${crop}, Land Size: ${landSize} Acres, Soil: ${soil}, Weather: ${weather}, Fertilizer: ${fertilizer}, Pest: ${pest}
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    cropName: { type: Type.STRING },
                    level: { type: Type.STRING, enum: ["High", "Medium", "Low"] },
                    quantityPerAcre: { type: Type.STRING },
                    totalYield: { type: Type.STRING },
                    confidenceScore: { type: Type.INTEGER },
                    keyFactors: { type: Type.ARRAY, items: { type: Type.STRING } },
                    improvementTips: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["cropName", "level", "quantityPerAcre", "totalYield", "confidenceScore", "keyFactors", "improvementTips"]
            }
        }
    });
    return response.text as string;
};

export const getSeedVarieties = async (crop: string, state: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Act as a Plant Breeder and Agriculture Expert for Indian Crops.
        Suggest specific seed varieties for: Crop: ${crop}, Region: ${state}
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    crop: { type: Type.STRING },
                    hybrids: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                duration: { type: Type.STRING },
                                potentialYield: { type: Type.STRING },
                                keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                                resistance: { type: Type.ARRAY, items: { type: Type.STRING } }
                            },
                            required: ["name", "duration", "potentialYield", "keyFeatures", "resistance"]
                        }
                    },
                    local: {
                         type: Type.ARRAY,
                         items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                duration: { type: Type.STRING },
                                potentialYield: { type: Type.STRING },
                                keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                                resistance: { type: Type.ARRAY, items: { type: Type.STRING } }
                            },
                            required: ["name", "duration", "potentialYield", "keyFeatures", "resistance"]
                        }
                    },
                    special: {
                         type: Type.ARRAY,
                         items: {
                            type: Type.OBJECT,
                            properties: {
                                name: { type: Type.STRING },
                                duration: { type: Type.STRING },
                                potentialYield: { type: Type.STRING },
                                keyFeatures: { type: Type.ARRAY, items: { type: Type.STRING } },
                                resistance: { type: Type.ARRAY, items: { type: Type.STRING } }
                            },
                            required: ["name", "duration", "potentialYield", "keyFeatures", "resistance"]
                        }
                    }
                },
                required: ["crop", "hybrids", "local", "special"]
            }
        }
    });
    return response.text as string;
};

export const calculateIrrigationPlan = async (crop: string, state: string, landSize: number, month: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Act as an Irrigation Engineer. Calculate the Water Requirement for:
        Crop: ${crop}, Location: ${state}, India, Month: ${month}, Land Size: ${landSize} Acres
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    cropName: { type: Type.STRING },
                    landSize: { type: Type.NUMBER },
                    totalWaterNeededLiters: { type: Type.NUMBER },
                    rainfallContributionLiters: { type: Type.NUMBER },
                    netIrrigationNeededLiters: { type: Type.NUMBER },
                    schedule: { type: Type.STRING },
                    dripSavingsPercent: { type: Type.NUMBER },
                    dripSavingsLiters: { type: Type.NUMBER },
                    estimatedCost: { type: Type.NUMBER },
                    tips: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["cropName", "totalWaterNeededLiters", "rainfallContributionLiters", "netIrrigationNeededLiters", "schedule", "dripSavingsPercent", "dripSavingsLiters", "estimatedCost", "tips"]
            }
        }
    });
    return response.text as string;
};

export const checkFertilizerToxicity = async (crop: string, landSize: number, inputs: { urea: number, dap: number, mop: number, ssp: number }, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Act as an expert Agronomist and Soil Scientist. 
        Perform a safety check for Fertilizer Dosage (Toxicity Check).
        Crop: ${crop}, Land Size: ${landSize} Acres. Inputs: Urea: ${inputs.urea} kg, DAP: ${inputs.dap} kg, MOP: ${inputs.mop} kg, SSP: ${inputs.ssp} kg
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    overallStatus: { type: Type.STRING, enum: ["Safe", "Warning", "Danger"] },
                    toxicityScore: { type: Type.INTEGER },
                    summary: { type: Type.STRING },
                    checks: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                fertilizerName: { type: Type.STRING },
                                inputQuantity: { type: Type.NUMBER },
                                recommendedQuantity: { type: Type.NUMBER },
                                status: { type: Type.STRING, enum: ["Balanced", "Under-dose", "Over-dose"] },
                                percentageDeviation: { type: Type.STRING },
                                riskDescription: { type: Type.STRING }
                            },
                            required: ["fertilizerName", "inputQuantity", "recommendedQuantity", "status", "percentageDeviation", "riskDescription"]
                        }
                    },
                    remedies: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["overallStatus", "toxicityScore", "summary", "checks", "remedies"]
            }
        }
    });
    return response.text as string;
};

export const classifyClimate = async (state: string, district: string, village: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Identify the Agro-Climatic Zone for:
        State: ${state}, District: ${district}, Village: ${village || 'N/A'}.
        
        Provide the zone classification, characteristics, suitable crops, major challenges, and recommended modern farming techniques.
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    zoneName: { type: Type.STRING },
                    zoneDescription: { type: Type.STRING },
                    characteristics: { type: Type.ARRAY, items: { type: Type.STRING } },
                    suitableCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
                    majorChallenges: { type: Type.ARRAY, items: { type: Type.STRING } },
                    farmingTechniques: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["zoneName", "zoneDescription", "characteristics", "suitableCrops", "majorChallenges", "farmingTechniques"]
            }
        }
    });
    return response.text as string;
};

export const getDisasterGuidance = async (disaster: string, state: string, crop: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Act as a Crisis Management Expert in Agriculture.
        Situation: ${disaster}, Location: ${state}, Crop: ${crop}.
        
        Provide immediate actions, agronomic advice, and recovery steps.
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    disasterType: { type: Type.STRING },
                    severityLevel: { type: Type.STRING, enum: ["Moderate", "High", "Severe"] },
                    immediateActions: { type: Type.ARRAY, items: { type: Type.STRING } },
                    recoverySteps: { type: Type.ARRAY, items: { type: Type.STRING } },
                    agronomicAdvice: { type: Type.STRING },
                    preventativeMeasures: { type: Type.ARRAY, items: { type: Type.STRING } },
                    safetyTips: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["disasterType", "severityLevel", "immediateActions", "recoverySteps", "agronomicAdvice", "preventativeMeasures", "safetyTips"]
            }
        }
    });
    return response.text as string;
};

export const calculateCarbonFootprint = async (
    landSize: number, 
    paddyArea: number, 
    ureaBags: number, 
    dieselLiters: number, 
    livestockCount: number,
    lang: Language = 'en'
): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Calculate the approximate Carbon Footprint for a farm in India:
        Land Size: ${landSize} acres
        Paddy (Rice) Area: ${paddyArea} acres (Major Methane Source)
        Urea Usage: ${ureaBags} bags (50kg each)
        Diesel Usage: ${dieselLiters} liters/year
        Livestock: ${livestockCount} heads
        
        Provide the calculation in Tonnes of CO2 equivalent per year, a sustainability score (0-100), tree offset needed, and reduction strategies.
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    totalEmissions: { type: Type.NUMBER },
                    breakdown: {
                        type: Type.OBJECT,
                        properties: {
                            fertilizerEmissions: { type: Type.NUMBER },
                            fuelEmissions: { type: Type.NUMBER },
                            livestockEmissions: { type: Type.NUMBER },
                            paddyEmissions: { type: Type.NUMBER }
                        },
                        required: ["fertilizerEmissions", "fuelEmissions", "livestockEmissions", "paddyEmissions"]
                    },
                    treeOffset: { type: Type.INTEGER },
                    sustainabilityScore: { type: Type.INTEGER },
                    reductionStrategies: { type: Type.ARRAY, items: { type: Type.STRING } },
                    organicComparison: { type: Type.STRING }
                },
                required: ["totalEmissions", "breakdown", "treeOffset", "sustainabilityScore", "reductionStrategies", "organicComparison"]
            }
        }
    });
    return response.text as string;
};

export const predictFarmFuture = async (crop: string, soil: string, land: string, state: string, lang: Language = 'en'): Promise<string> => {
    const currentYear = new Date().getFullYear();
    const response = await ai.models.generateContent({
        model: "gemini-3-pro-preview",
        contents: `Act as a Futurist in Agriculture. Predict the farm's status for the next 5 years starting from ${currentYear}.
        Crop: ${crop}, Soil: ${soil}, Land: ${land} acres, Location: ${state}.
        
        Simulate climate change impact, market volatility, and soil degradation trends.
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    predictions: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                year: { type: Type.INTEGER },
                                soilHealth: { type: Type.INTEGER },
                                profitMargin: { type: Type.NUMBER },
                                waterLevel: { type: Type.INTEGER },
                                successRate: { type: Type.INTEGER },
                                recommendedCrops: { type: Type.ARRAY, items: { type: Type.STRING } },
                                summary: { type: Type.STRING }
                            },
                            required: ["year", "soilHealth", "profitMargin", "waterLevel", "successRate", "recommendedCrops", "summary"]
                        }
                    },
                    overallTrend: { type: Type.STRING, enum: ["improving", "declining", "volatile"] },
                    riskAnalysis: { type: Type.STRING },
                    strategicAdvice: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["predictions", "overallTrend", "riskAnalysis", "strategicAdvice"]
            }
        }
    });
    return response.text as string;
};

export const analyzeFeedback = async (message: string, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Analyze this user feedback for the 'Mann Ki Baat' farmer community: "${message}".
        Determine the sentiment (Positive/Negative/Neutral), classify into a category (e.g., Complaint, Suggestion, Success Story, Query), and write a very short summary.
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    sentiment: { type: Type.STRING, enum: ["Positive", "Negative", "Neutral"] },
                    category: { type: Type.STRING },
                    summary: { type: Type.STRING }
                },
                required: ["sentiment", "category", "summary"]
            }
        }
    });
    return response.text as string;
};

export const getLocationFromCoordinates = async (lat: number, lon: number): Promise<{ state: string, district: string } | null> => {
    try {
        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: `Identify the Indian State and District for these coordinates: Latitude ${lat}, Longitude ${lon}.
            Return JSON only: { "state": "StateName", "district": "DistrictName" }`,
            config: {
                responseMimeType: "application/json"
            }
        });
        const text = response.text || "{}";
        return JSON.parse(text);
    } catch (e) {
        console.error("Loc reverse geocode failed", e);
        return null;
    }
};

export const findAgriShops = async (state: string, district: string, area: string, category: string, lang: Language = 'en'): Promise<{ text: string, chunks: any[] }> => {
    const prompt = `
    Find "Real-time" agricultural shops in or near ${area}, ${district}, ${state}, India.
    Category: ${category}.
    
    List specific names of shops, government societies (Krishi Kendra), and private dealers.
    Include their approximate address/location if available.
    
    ${getLangInstruction(lang)}
    `;

    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
        config: {
            tools: [{ googleSearch: {} }],
        }
    });
    
    const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
    return { text: response.text || "", chunks };
};

export const getFarmGuide = async (crop: string, landSize: number, lang: Language = 'en'): Promise<string> => {
    const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `Create a comprehensive Farming Guide for:
        Crop: ${crop}, Land Size: ${landSize} acres.
        
        Provide a complete checklist of equipment/tools needed from sowing to harvest (manual & machinery).
        Provide detailed soil preparation steps for maximum yield.
        Provide tips for profit maximization.
        
        ${getLangInstruction(lang)}`,
        config: {
            responseMimeType: "application/json",
            responseSchema: {
                type: Type.OBJECT,
                properties: {
                    cropName: { type: Type.STRING },
                    equipmentPlan: {
                        type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                stage: { type: Type.STRING },
                                toolName: { type: Type.STRING },
                                type: { type: Type.STRING, enum: ["Manual", "Machinery", "Chemical"] },
                                purpose: { type: Type.STRING },
                                estimatedCost: { type: Type.STRING }
                            },
                            required: ["stage", "toolName", "type", "purpose", "estimatedCost"]
                        }
                    },
                    soilPreparation: {
                         type: Type.ARRAY,
                        items: {
                            type: Type.OBJECT,
                            properties: {
                                stepName: { type: Type.STRING },
                                description: { type: Type.STRING },
                                timing: { type: Type.STRING }
                            },
                            required: ["stepName", "description", "timing"]
                        }
                    },
                    yieldTips: { type: Type.ARRAY, items: { type: Type.STRING } },
                    profitStrategies: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["cropName", "equipmentPlan", "soilPreparation", "yieldTips", "profitStrategies"]
            }
        }
    });
    return response.text as string;
};
