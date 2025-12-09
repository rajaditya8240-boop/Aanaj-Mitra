
import React, { useState, useEffect, useCallback } from 'react';
import { findAgriShops, getLocationFromCoordinates } from '../services/geminiService';
import { INDIAN_STATES } from '../constants';
import StoreLocatorIcon from './icons/StoreLocatorIcon';
import LocationIcon from './icons/LocationIcon';
import MapIcon from './icons/MapIcon';
import { useLanguage } from '../contexts/LanguageContext';

const ShopLocator: React.FC = () => {
    const { t, language } = useLanguage();
    const [state, setState] = useState('Maharashtra');
    const [district, setDistrict] = useState('Pune');
    const [area, setArea] = useState('');
    const [category, setCategory] = useState(t.shopCategories[0]);
    
    const [districts, setDistricts] = useState<string[]>([]);
    const [result, setResult] = useState<{ text: string, chunks: any[] } | null>(null);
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
            const data = await findAgriShops(state, district, area, category, language);
            setResult(data);
        } catch (e: any) {
            console.error(e);
            setError(t.error);
        } finally {
            setLoading(false);
        }
    };

    const parseMarkdown = useCallback((text: string) => {
        const lines = text.split('\n');
        const elements: React.ReactElement[] = [];
        let listItems: React.ReactElement[] = [];
    
        const flushList = () => {
          if (listItems.length > 0) {
            elements.push(<ul key={`ul-${elements.length}`} className="list-disc ml-5 space-y-1 mb-2">{listItems}</ul>);
            listItems = [];
          }
        };
    
        lines.forEach((line, index) => {
          if (line.trim().startsWith('* ') || line.trim().startsWith('- ')) {
            listItems.push(<li key={index}>{line.replace(/^[\*\-]\s/, '')}</li>);
          } else if (line.trim().startsWith('**') && line.trim().endsWith('**')) {
               flushList();
               elements.push(<strong key={index} className="block mt-2 mb-1 text-lg text-gray-800">{line.replace(/\*\*/g, '')}</strong>);
          } else if (line.trim().startsWith('##')) {
              flushList();
              elements.push(<h3 key={index} className="text-xl font-bold mt-4 mb-2 text-green-800">{line.replace(/##/g, '')}</h3>);
          } else if (line.trim() !== '') {
            flushList();
            const parts = line.split(/(\*\*.*?\*\*)/g);
            const parsedLine = parts.map((part, i) => {
                if (part.startsWith('**') && part.endsWith('**')) {
                    return <strong key={i}>{part.slice(2, -2)}</strong>;
                }
                return part;
            });
            elements.push(<p key={index} className="mb-2 text-gray-700">{parsedLine}</p>);
          }
        });
    
        flushList();
        return elements;
    }, []);

    return (
        <div className="max-w-6xl mx-auto">
             <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                    <StoreLocatorIcon className="w-10 h-10 mr-3 text-red-600"/>
                    {t.shopLocatorTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.shopLocatorDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-green-100">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
                    <div>
                         <div className="flex justify-between items-center mb-1">
                            <label className="block text-sm font-medium text-gray-700">{t.state}</label>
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
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.district}</label>
                        <select 
                            value={district}
                            onChange={e => setDistrict(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        >
                             {districts.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.village} ({t.optional})</label>
                        <input 
                            type="text"
                            value={area}
                            onChange={e => setArea(e.target.value)}
                            placeholder="Tehsil / Area"
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.shopCategory}</label>
                        <select 
                            value={category}
                            onChange={e => setCategory(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        >
                             {t.shopCategories.map(c => <option key={c} value={c}>{c}</option>)}
                        </select>
                    </div>

                    <div>
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-red-600 text-white px-4 py-3 rounded-md font-bold hover:bg-red-700 transition disabled:bg-red-300 shadow-md flex items-center justify-center"
                        >
                            {loading ? t.analyzing : t.findShops}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{t.findingShops}</p>
                </div>
            )}

            {result && (
                <div className="animate-fade-in grid grid-cols-1 lg:grid-cols-3 gap-6">
                    
                    {/* Main List */}
                    <div className="lg:col-span-2 bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
                        <div className="prose prose-green max-w-none">
                            {parseMarkdown(result.text)}
                        </div>
                    </div>

                    {/* Google Maps Cards */}
                    <div className="space-y-4">
                        <h3 className="font-bold text-gray-700 flex items-center">
                            <MapIcon className="w-5 h-5 mr-2 text-blue-500"/> {t.nearbyShops}
                        </h3>
                        
                        {result.chunks.map((chunk: any, i: number) => {
                            if (!chunk.web?.uri) return null;
                            
                            return (
                                <a 
                                    key={i} 
                                    href={chunk.web.uri} 
                                    target="_blank" 
                                    rel="noopener noreferrer"
                                    className="block bg-white p-4 rounded-lg shadow-sm border border-gray-200 hover:shadow-md hover:border-blue-300 transition group"
                                >
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <h4 className="font-bold text-blue-700 group-hover:underline">
                                                {chunk.web.title || "View on Map"}
                                            </h4>
                                            <p className="text-xs text-gray-500 mt-1 flex items-center">
                                                <StoreLocatorIcon className="w-3 h-3 mr-1"/> {t.viewMap}
                                            </p>
                                        </div>
                                        <div className="bg-blue-50 p-2 rounded-full">
                                            <MapIcon className="w-5 h-5 text-blue-600" />
                                        </div>
                                    </div>
                                </a>
                            );
                        })}

                        {result.chunks.length === 0 && (
                            <div className="bg-gray-50 p-4 rounded text-center text-sm text-gray-500">
                                {language === 'hi' ? 'मानचित्र लिंक पाठ में उपलब्ध हो सकते हैं।' : 'Map links might be available in the text description.'}
                            </div>
                        )}
                    </div>

                </div>
            )}
        </div>
    );
};

export default ShopLocator;
