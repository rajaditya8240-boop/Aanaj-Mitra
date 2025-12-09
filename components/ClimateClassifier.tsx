
import React, { useState, useEffect } from 'react';
import { classifyClimate, getLocationFromCoordinates } from '../services/geminiService';
import type { ClimateZoneResult } from '../types';
import { INDIAN_STATES } from '../constants';
import MapIcon from './icons/MapIcon';
import SunIcon from './icons/SunIcon';
import LeafIcon from './icons/LeafIcon';
import WarningIcon from './icons/WarningIcon';
import LocationIcon from './icons/LocationIcon';
import { useLanguage } from '../contexts/LanguageContext';

const ClimateClassifier: React.FC = () => {
    const { t, language } = useLanguage();
    const [state, setState] = useState('Rajasthan');
    const [district, setDistrict] = useState('Jaipur');
    const [village, setVillage] = useState('');
    const [districts, setDistricts] = useState<string[]>([]);
    
    const [result, setResult] = useState<ClimateZoneResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [locating, setLocating] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setDistricts(INDIAN_STATES[state] || []);
        if (!locating && INDIAN_STATES[state]?.length > 0) {
            setDistrict(INDIAN_STATES[state][0]);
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
        setResult(null);

        try {
            const output = await classifyClimate(state, district, village, language);
            const cleanJson = output.replace(/```json/g, '').replace(/```/g, '').trim();
            setResult(JSON.parse(cleanJson));
        } catch (e: any) {
            console.error(e);
            setError(t.error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to determine color theme based on zone keywords
    const getZoneColor = (zoneName: string) => {
        const lower = zoneName.toLowerCase();
        if (lower.includes('arid') || lower.includes('dry') || lower.includes('hot')) return 'bg-orange-500 text-white';
        if (lower.includes('humid') || lower.includes('coastal') || lower.includes('rain')) return 'bg-blue-500 text-white';
        if (lower.includes('hilly') || lower.includes('cold') || lower.includes('temperate')) return 'bg-teal-600 text-white';
        return 'bg-green-600 text-white';
    };

    return (
        <div className="max-w-6xl mx-auto">
             <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-teal-800 flex items-center justify-center">
                    <MapIcon className="w-10 h-10 mr-3 text-teal-600"/>
                    {t.climTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.climDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                    <div>
                        <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">{t.state}</label>
                            <button 
                                type="button"
                                onClick={handleDetectLocation}
                                disabled={locating}
                                className="text-xs text-teal-600 hover:text-teal-800 flex items-center font-medium"
                            >
                                <LocationIcon className={`w-3 h-3 mr-1 ${locating ? 'animate-bounce' : ''}`} />
                                {locating ? t.detecting : t.detectLocation}
                            </button>
                        </div>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.district}</label>
                        <select 
                            value={district}
                            onChange={e => setDistrict(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                        >
                             {districts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.village} ({t.optional})</label>
                        <input 
                            type="text"
                            value={village}
                            onChange={e => setVillage(e.target.value)}
                            placeholder={language === 'hi' ? 'गाँव का नाम' : 'Village Name'}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-teal-500 focus:border-teal-500"
                        />
                    </div>

                    <div>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-teal-600 text-white px-8 py-3 rounded-md font-bold hover:bg-teal-700 transition disabled:bg-teal-300 shadow-sm"
                        >
                            {loading ? t.analyzing : t.classify}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-teal-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'भौगोलिक डेटा और जलवायु पैटर्न का विश्लेषण...' : 'Analyzing geographical data and climate patterns...'}</p>
                </div>
            )}

            {result && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Hero Zone Card */}
                    <div className={`p-8 rounded-lg shadow-lg text-center transform transition hover:scale-[1.01] ${getZoneColor(result.zoneName)}`}>
                         <div className="inline-block p-4 rounded-full bg-white/20 mb-4">
                            <MapIcon className="w-12 h-12 text-white" />
                         </div>
                         <h3 className="text-4xl font-extrabold mb-2">{result.zoneName}</h3>
                         <p className="text-xl opacity-90 font-medium max-w-2xl mx-auto">{result.zoneDescription}</p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        
                        {/* Characteristics */}
                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-yellow-500">
                             <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                 <SunIcon className="w-5 h-5 mr-2 text-yellow-500"/> {t.keyChar}
                             </h4>
                             <ul className="space-y-2">
                                {result.characteristics.map((c, i) => (
                                    <li key={i} className="flex items-start text-sm text-gray-700">
                                        <span className="text-yellow-500 mr-2">●</span>
                                        {c}
                                    </li>
                                ))}
                             </ul>
                        </div>

                         {/* Suitable Crops */}
                         <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
                             <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                 <LeafIcon className="w-5 h-5 mr-2 text-green-600"/> {t.suitableCrops}
                             </h4>
                             <div className="flex flex-wrap gap-2">
                                {result.suitableCrops.map((crop, i) => (
                                    <span key={i} className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-semibold shadow-sm">
                                        {crop}
                                    </span>
                                ))}
                             </div>
                        </div>

                        {/* Challenges */}
                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-red-500">
                             <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                 <WarningIcon className="w-5 h-5 mr-2 text-red-500"/> {t.majorChallenges}
                             </h4>
                             <ul className="space-y-2">
                                {result.majorChallenges.map((c, i) => (
                                    <li key={i} className="flex items-start text-sm text-gray-700">
                                        <span className="text-red-500 mr-2 font-bold">!</span>
                                        {c}
                                    </li>
                                ))}
                             </ul>
                        </div>
                    </div>

                    {/* Techniques */}
                    <div className="bg-teal-50 p-6 rounded-lg border border-teal-200 shadow-sm">
                        <h4 className="font-bold text-teal-900 mb-4 text-lg">{t.farmTech}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {result.farmingTechniques.map((tech, i) => (
                                <div key={i} className="bg-white p-3 rounded shadow-sm flex items-center">
                                     <div className="w-2 h-2 rounded-full bg-teal-500 mr-3"></div>
                                     <span className="text-gray-800 font-medium">{tech}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClimateClassifier;
