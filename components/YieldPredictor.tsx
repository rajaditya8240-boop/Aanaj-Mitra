
import React, { useState, useEffect } from 'react';
import { predictCropYield } from '../services/geminiService';
import type { YieldPredictionResult } from '../types';
import YieldIcon from './icons/YieldIcon';
import { useLanguage } from '../contexts/LanguageContext';

const YieldGauge: React.FC<{ level: 'High' | 'Medium' | 'Low'; score: number }> = ({ level, score }) => {
    let rotation = 0;
    let color = '#d1d5db';
    let text = '';

    if (level === 'Low') {
        rotation = -60;
        color = '#ef4444';
        text = 'Low';
    } else if (level === 'Medium') {
        rotation = 0;
        color = '#eab308';
        text = 'Medium';
    } else {
        rotation = 60;
        color = '#16a34a';
        text = 'High';
    }

    return (
        <div className="flex flex-col items-center justify-center p-4">
            <div className="relative w-48 h-24 overflow-hidden">
                <div className="absolute top-0 left-0 w-48 h-48 rounded-full border-[20px] border-gray-200 box-border"></div>
                <div 
                    className="absolute top-0 left-0 w-48 h-48 rounded-full border-[20px] border-transparent box-border"
                    style={{
                        borderLeftColor: '#ef4444',
                        borderTopColor: '#eab308',
                        transform: 'rotate(-45deg)',
                        opacity: 0.2
                    }}
                ></div>
                <div 
                    className="absolute left-1/2 bottom-0 w-1 h-20 bg-gray-800 origin-bottom transition-transform duration-1000 ease-out z-10"
                    style={{ transform: `translateX(-50%) rotate(${rotation}deg)` }}
                ></div>
                 <div className="absolute left-1/2 bottom-0 w-4 h-4 bg-gray-800 rounded-full transform -translate-x-1/2 translate-y-1/2 z-20"></div>
            </div>
            <div className="mt-2 text-center">
                <p className="text-2xl font-bold" style={{ color }}>{text}</p>
                <p className="text-xs text-gray-500">{score}%</p>
            </div>
        </div>
    );
};

const YieldPredictor: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [landSize, setLandSize] = useState('1');
    const [soil, setSoil] = useState(t.soilTypes[0]);
    const [weather, setWeather] = useState(t.weatherOpts[1]);
    const [fertilizer, setFertilizer] = useState(t.fertilizerOpts[0]);
    const [pest, setPest] = useState(t.pestOpts[1]);

    const [result, setResult] = useState<YieldPredictionResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setSoil(t.soilTypes[0]);
        setWeather(t.weatherOpts[1]);
        setFertilizer(t.fertilizerOpts[0]);
        setPest(t.pestOpts[1]);
    }, [language, t]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!crop) {
            setError(t.error);
            return;
        }

        const size = parseFloat(landSize);
        if (isNaN(size) || size <= 0) {
            setError(t.error);
            return;
        }

        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const output = await predictCropYield(crop, size, soil, weather, fertilizer, pest, language);
            const cleanJson = output.replace(/```json/g, '').replace(/```/g, '').trim();
            setResult(JSON.parse(cleanJson));
        } catch (e: any) {
            console.error(e);
            setError(t.error);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
             <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                    <YieldIcon className="w-10 h-10 mr-3 text-yellow-600"/>
                    {t.yieldTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.yieldDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                        <input 
                            type="text"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500"
                            placeholder="e.g. Wheat"
                        />
                    </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'hi' ? 'मिट्टी की स्थिति' : 'Soil Condition'}</label>
                        <select 
                            value={soil}
                            onChange={e => setSoil(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500"
                        >
                            {t.soilTypes.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.weatherOutlook}</label>
                        <select 
                            value={weather}
                            onChange={e => setWeather(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500"
                        >
                            {t.weatherOpts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.fertInput}</label>
                        <select 
                            value={fertilizer}
                            onChange={e => setFertilizer(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500"
                        >
                            {t.fertilizerOpts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.pestStatus}</label>
                        <select 
                            value={pest}
                            onChange={e => setPest(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-yellow-500 focus:border-yellow-500"
                        >
                            {t.pestOpts.map(o => <option key={o} value={o}>{o}</option>)}
                        </select>
                    </div>

                    <div className="lg:col-span-3 text-center mt-4">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-yellow-600 text-white px-8 py-3 rounded-md font-bold hover:bg-yellow-700 transition disabled:bg-yellow-300 shadow-md"
                        >
                            {loading ? t.analyzing : t.predict}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{t.analyzing}</p>
                </div>
            )}

            {result && (
                <div className="animate-fade-in space-y-8">
                    
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden border-t-4 border-yellow-500">
                        <div className="grid grid-cols-1 md:grid-cols-2">
                             <div className="p-8 flex items-center justify-center bg-yellow-50 border-b md:border-b-0 md:border-r border-yellow-100">
                                <YieldGauge level={result.level} score={result.confidenceScore} />
                             </div>
                             <div className="p-8 flex flex-col justify-center">
                                 <div className="mb-6">
                                    <p className="text-gray-500 text-sm font-medium uppercase mb-1">{language === 'hi' ? 'प्रति एकड़ अनुमान' : 'Est. per Acre'}</p>
                                    <p className="text-3xl font-bold text-gray-800">{result.quantityPerAcre}</p>
                                 </div>
                                 <div>
                                    <p className="text-gray-500 text-sm font-medium uppercase mb-1">{language === 'hi' ? 'कुल अनुमान' : 'Total Expected'}</p>
                                    <p className="text-3xl font-bold text-green-700">{result.totalYield}</p>
                                 </div>
                             </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h4 className="font-bold text-gray-800 mb-4 border-b pb-2">{language === 'hi' ? 'मुख्य कारक' : 'Key Factors'}</h4>
                            <ul className="space-y-3">
                                {result.keyFactors.map((factor, i) => (
                                    <li key={i} className="flex items-start">
                                        <span className="text-yellow-500 mr-2 mt-1">●</span>
                                        <span className="text-gray-700">{factor}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>

                        <div className="bg-green-50 p-6 rounded-lg shadow-md border border-green-200">
                             <h4 className="font-bold text-green-800 mb-4 flex items-center">
                                 <YieldIcon className="w-5 h-5 mr-2"/> {language === 'hi' ? 'सुधार के उपाय' : 'Tips'}
                             </h4>
                             <ul className="space-y-3">
                                {result.improvementTips.map((tip, i) => (
                                    <li key={i} className="flex items-start">
                                        <span className="text-green-600 font-bold mr-2">✓</span>
                                        <span className="text-green-800">{tip}</span>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default YieldPredictor;
