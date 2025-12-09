
import React, { useState, useEffect } from 'react';
import { getCropSuggestions, getLocationFromCoordinates } from '../services/geminiService';
import type { CropSuggestion } from '../types';
import { INDIAN_STATES } from '../constants';
import LeafIcon from './icons/LeafIcon';
import LocationIcon from './icons/LocationIcon';
import InfoIcon from './icons/InfoIcon';
import { useLanguage } from '../contexts/LanguageContext';

const CropCard: React.FC<{ crop: CropSuggestion }> = ({ crop }) => (
  <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500 transition-transform transform hover:scale-105 duration-300 relative overflow-hidden group">
    <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
        <LeafIcon className="w-32 h-32 text-green-600" />
    </div>
    <div className="flex justify-between items-start mb-4 relative z-10">
        <h3 className="text-2xl font-bold text-green-800">{crop.cropName}</h3>
        <div className="text-4xl bg-green-50 w-16 h-16 flex items-center justify-center rounded-full shadow-sm border border-green-100">
            {crop.emoji}
        </div>
    </div>
    <p className="text-gray-600 mb-4 relative z-10">{crop.description}</p>
    <div className="space-y-2 text-sm relative z-10 bg-gray-50 p-3 rounded-md">
      <p><strong className="font-semibold text-gray-700">Soil Type:</strong> {crop.soilType}</p>
      <p><strong className="font-semibold text-gray-700">Water Needs:</strong> {crop.waterNeeds}</p>
      <p><strong className="font-semibold text-gray-700">Expected Yield:</strong> {crop.expectedYield}</p>
    </div>
  </div>
);

const FormTooltip: React.FC<{ text: string }> = ({ text }) => (
    <div className="group relative inline-block ml-2 align-middle">
        <InfoIcon className="w-4 h-4 text-gray-400 hover:text-green-600 cursor-help" />
        <div className="invisible group-hover:visible absolute z-50 w-48 p-2 text-xs text-white bg-gray-800 rounded-md opacity-0 group-hover:opacity-100 transition-opacity duration-300 bottom-full left-1/2 transform -translate-x-1/2 mb-2 pointer-events-none shadow-lg">
            {text}
            <div className="absolute top-full left-1/2 transform -translate-x-1/2 -mt-1 border-4 border-transparent border-t-gray-800"></div>
        </div>
    </div>
);

const tips = {
    en: {
      state: "Select your state for localized crop advice.",
      district: "Your district helps us check local weather and soil data.",
      season: "Crops vary by season. Choose when you plan to sow.",
      category: "Filter by crop type (Vegetables, Fruits, Grains, etc.).",
      soil: "Soil texture affects water retention and crop suitability.",
      water: "Irrigation availability determines viable crop options.",
      land: "Total farm area in acres helps estimate production.",
      budget: "Your investment limit for seeds, fertilizers, and labor."
    },
    hi: {
      state: "स्थानीय फसल सलाह के लिए अपना राज्य चुनें।",
      district: "आपका जिला हमें स्थानीय मौसम और मिट्टी के डेटा की जांच करने में मदद करता है।",
      season: "फसलें मौसम के अनुसार बदलती हैं। चुनें कि आप कब बुवाई करना चाहते हैं।",
      category: "फसल के प्रकार (सब्जियां, फल, अनाज, आदि) के अनुसार फ़िल्टर करें।",
      soil: "मिट्टी की बनावट पानी के प्रतिधारण और फसल की उपयुक्तता को प्रभावित करती है।",
      water: "सिंचाई की उपलब्धता व्यवहार्य फसल विकल्पों को निर्धारित करती है।",
      land: "कुल खेत क्षेत्र (एकड़ में) उत्पादन का अनुमान लगाने में मदद करता है।",
      budget: "बीज, उर्वरक और श्रम के लिए आपकी निवेश सीमा।"
    }
};

const Planner: React.FC = () => {
  const { t, language } = useLanguage();
  const [timeOfYear, setTimeOfYear] = useState<string>(t.seasons[0]);
  const [state, setState] = useState<string>('Maharashtra');
  const [district, setDistrict] = useState<string>('Mumbai');
  const [soilType, setSoilType] = useState<string>(t.soilTypes[1]);
  const [waterSource, setWaterSource] = useState<string>(t.waterSources[0]);
  const [category, setCategory] = useState<string>(t.cropCategories[0]);
  const [landSize, setLandSize] = useState<string>('1');
  const [budget, setBudget] = useState<string>('10000');
  
  const [suggestions, setSuggestions] = useState<CropSuggestion[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [locating, setLocating] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const currentTips = tips[language];

  // Update defaults when language changes
  useEffect(() => {
      setTimeOfYear(t.seasons[0]);
      setSoilType(t.soilTypes[1]);
      setWaterSource(t.waterSources[0]);
      setCategory(t.cropCategories[0]);
  }, [language, t]);

  // Update available districts when state changes
  useEffect(() => {
    if (!locating) {
        const cities = INDIAN_STATES[state] || [];
        if (cities.length > 0) {
            setDistrict(cities[0]);
        } else {
            setDistrict('');
        }
    }
  }, [state, locating]);

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
        setError(t.locationError);
        return;
    }
    setLocating(true);
    setError(null);
    
    navigator.geolocation.getCurrentPosition(
        async (position) => {
            try {
                const { latitude, longitude } = position.coords;
                const locationData = await getLocationFromCoordinates(latitude, longitude);
                
                if (locationData && locationData.state && locationData.district) {
                     const stateKey = Object.keys(INDIAN_STATES).find(s => s.toLowerCase() === locationData.state.toLowerCase());
                     
                     if (stateKey) {
                         setState(stateKey);
                         // Small delay to ensure state update before setting district
                         setTimeout(() => {
                             const districtList = INDIAN_STATES[stateKey];
                             const matchedCity = districtList.find(d => d.toLowerCase() === locationData.district.toLowerCase());
                             setDistrict(matchedCity || locationData.district);
                         }, 100);
                     } else {
                         setError(t.locationError);
                     }
                } else {
                    setError(t.locationError);
                }
            } catch (e) {
                setError(t.locationError);
            } finally {
                setLocating(false);
            }
        },
        (err) => {
            console.error(err);
            setError(t.locationError);
            setLocating(false);
        }
    );
};

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setSuggestions([]);
    try {
      const result = await getCropSuggestions(
          timeOfYear, 
          state, 
          district, 
          soilType, 
          waterSource, 
          landSize, 
          budget,
          category,
          language
      );
      const cleanResult = result.replace(/```json/g, '').replace(/```/g, '').trim();
      const parsedResult = JSON.parse(cleanResult);
      setSuggestions(parsedResult);
    } catch (e) {
      setError(t.error);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                <LeafIcon className="w-10 h-10 mr-3"/>{t.plannerTitle}
            </h2>
            <p className="text-lg text-gray-600 mt-2">{t.plannerDesc}</p>
        </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {/* State Selection */}
            <div>
                <div className="flex justify-between items-center mb-1">
                    <label htmlFor="state" className="block text-sm font-medium text-gray-700">
                        {t.state} <FormTooltip text={currentTips.state} />
                    </label>
                    <button 
                        type="button"
                        onClick={handleDetectLocation}
                        disabled={locating}
                        className="text-xs text-green-600 hover:text-green-800 flex items-center font-medium"
                    >
                         <LocationIcon className={`w-3 h-3 mr-1 ${locating ? 'animate-bounce' : ''}`} />
                        {locating ? t.detecting : t.detectLocation}
                    </button>
                </div>
                <select id="state" value={state} onChange={e => setState(e.target.value)} className="block w-full p-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                </select>
            </div>

            {/* District/City Selection */}
            <div>
                <label htmlFor="district" className="block text-sm font-medium text-gray-700 mb-1">
                    {t.district} <FormTooltip text={currentTips.district} />
                </label>
                <select id="district" value={district} onChange={e => setDistrict(e.target.value)} className="block w-full p-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {(INDIAN_STATES[state] || []).map(city => <option key={city} value={city}>{city}</option>)}
                </select>
            </div>

             {/* Season/Month Selection */}
            <div>
                <label htmlFor="timeOfYear" className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'hi' ? 'मौसम / महीना' : 'Season / Month'} <FormTooltip text={currentTips.season} />
                </label>
                <select id="timeOfYear" value={timeOfYear} onChange={e => setTimeOfYear(e.target.value)} className="block w-full p-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    <optgroup label={language === 'hi' ? 'कृषि मौसम' : 'Agricultural Seasons'}>
                        {t.seasons.map(s => <option key={s} value={s}>{s}</option>)}
                    </optgroup>
                    <optgroup label={language === 'hi' ? 'महीने' : 'Calendar Months'}>
                        {t.months.map(m => <option key={m} value={m}>{m}</option>)}
                    </optgroup>
                </select>
            </div>
            
            {/* Crop Category Selection */}
            <div>
                <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'hi' ? 'फसल श्रेणी' : 'Crop Category'} <FormTooltip text={currentTips.category} />
                </label>
                <select id="category" value={category} onChange={e => setCategory(e.target.value)} className="block w-full p-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {t.cropCategories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
            </div>

            {/* Soil Type Selection */}
            <div>
                <label htmlFor="soilType" className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'} <FormTooltip text={currentTips.soil} />
                </label>
                <select id="soilType" value={soilType} onChange={e => setSoilType(e.target.value)} className="block w-full p-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {t.soilTypes.map(typ => <option key={typ} value={typ}>{typ}</option>)}
                </select>
            </div>

             {/* Water Source Selection */}
             <div>
                <label htmlFor="waterSource" className="block text-sm font-medium text-gray-700 mb-1">
                    {language === 'hi' ? 'पानी का स्रोत' : 'Available Water'} <FormTooltip text={currentTips.water} />
                </label>
                <select id="waterSource" value={waterSource} onChange={e => setWaterSource(e.target.value)} className="block w-full p-3 border border-gray-300 bg-white rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500">
                    {t.waterSources.map(w => <option key={w} value={w}>{w}</option>)}
                </select>
            </div>

            {/* Land Size */}
            <div>
                <label htmlFor="landSize" className="block text-sm font-medium text-gray-700 mb-1">
                    {t.landSize} <FormTooltip text={currentTips.land} />
                </label>
                <input 
                    type="number" 
                    id="landSize" 
                    min="0.1" 
                    step="0.1"
                    value={landSize} 
                    onChange={e => setLandSize(e.target.value)} 
                    className="block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g. 2.5"
                />
            </div>

             {/* Budget */}
             <div className="md:col-span-2 lg:col-span-2">
                <label htmlFor="budget" className="block text-sm font-medium text-gray-700 mb-1">
                    {t.budget} <FormTooltip text={currentTips.budget} />
                </label>
                <input 
                    type="number" 
                    id="budget" 
                    min="0"
                    step="500"
                    value={budget} 
                    onChange={e => setBudget(e.target.value)} 
                    className="block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-green-500 focus:border-green-500"
                    placeholder="e.g. 50000"
                />
            </div>
          </div>

          <div className="pt-4 flex justify-center">
            <button type="submit" disabled={loading} className="w-full md:w-1/3 bg-green-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-green-700 transition duration-300 disabled:bg-green-300 shadow-md">
                {loading ? t.analyzing : t.submit}
            </button>
          </div>
        </form>
      </div>

      {loading && (
        <div className="text-center p-8">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">{t.analyzing}</p>
        </div>
      )}

      {error && <div className="text-center p-4 bg-red-100 text-red-700 rounded-md">{error}</div>}

      {!loading && suggestions.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {suggestions.map((crop, index) => <CropCard key={index} crop={crop} />)}
        </div>
      )}
    </div>
  );
};

export default Planner;
