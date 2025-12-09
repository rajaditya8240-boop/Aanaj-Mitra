
import React, { useState } from 'react';
import { getFruitPlan } from '../services/geminiService';
import type { FruitPlan } from '../types';
import { INDIAN_STATES } from '../constants';
import AppleIcon from './icons/AppleIcon';
import LeafIcon from './icons/LeafIcon';
import SunIcon from './icons/SunIcon';
import ChartIcon from './icons/ChartIcon';
import { useLanguage } from '../contexts/LanguageContext';

const FruitDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const [fruit, setFruit] = useState(t.popularFruits[0].split('(')[0].trim());
    const [state, setState] = useState('Maharashtra');
    const [landSize, setLandSize] = useState('1');
    
    const [plan, setPlan] = useState<FruitPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setPlan(null);

        try {
            const result = await getFruitPlan(fruit, state, parseFloat(landSize), language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            setPlan(JSON.parse(cleanJson));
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
                <h2 className="text-3xl md:text-4xl font-bold text-red-700 flex items-center justify-center">
                    <AppleIcon className="w-10 h-10 mr-3 text-red-500"/>
                    {t.fruitTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.fruitDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.select} {language === 'hi' ? 'फल' : 'Fruit'}</label>
                         <input 
                            list="fruit-list"
                            value={fruit}
                            onChange={e => setFruit(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                            placeholder={language === 'hi' ? 'लिखें या चुनें...' : 'Type or select...'}
                        />
                        <datalist id="fruit-list">
                            {t.popularFruits.map(f => (
                                <option key={f} value={f.split('(')[0].trim()}>{f}</option>
                            ))}
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="bg-red-600 text-white px-8 py-3 rounded-md font-bold hover:bg-red-700 transition disabled:bg-red-300 shadow-sm"
                    >
                        {loading ? t.analyzing : t.calcPlan}
                    </button>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'जलवायु उपयुक्तता और बाजार के रुझानों की जांच...' : 'Checking climate suitability and market trends...'}</p>
                </div>
            )}

            {plan && (
                <div className="animate-fade-in space-y-6">
                    {/* Hero Section */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-red-500 to-orange-600 text-white p-6 rounded-lg shadow-lg">
                            <div className="flex justify-between items-start">
                                <div>
                                    <span className="bg-white/20 px-2 py-1 rounded text-xs uppercase font-bold tracking-wider">{plan.type} Crop</span>
                                    <h3 className="text-3xl font-bold mt-2">{plan.cropName}</h3>
                                    <p className="text-lg opacity-90">{plan.variety}</p>
                                </div>
                                <AppleIcon className="w-16 h-16 text-white opacity-20"/>
                            </div>
                            
                            <div className="mt-6 grid grid-cols-2 gap-4">
                                <div className="bg-white/10 p-3 rounded">
                                    <p className="text-xs opacity-75 uppercase">Temp</p>
                                    <p className="font-semibold">{plan.climate.temperature}</p>
                                </div>
                                <div className="bg-white/10 p-3 rounded">
                                    <p className="text-xs opacity-75 uppercase">Best Season</p>
                                    <p className="font-semibold">{plan.climate.bestSeason}</p>
                                </div>
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-yellow-500">
                             <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                 <SunIcon className="w-5 h-5 mr-2 text-yellow-500"/> {t.climateSoil}
                             </h4>
                             <ul className="space-y-3 text-sm">
                                <li className="flex justify-between border-b pb-2">
                                    <span className="text-gray-500">Soil pH:</span>
                                    <span className="font-semibold">{plan.climate.soilPh}</span>
                                </li>
                                <li className="flex justify-between border-b pb-2">
                                    <span className="text-gray-500">Rainfall:</span>
                                    <span className="font-semibold">{plan.climate.rainfall}</span>
                                </li>
                                <li className="pt-1">
                                    <span className="text-gray-500 block mb-1">Requirement:</span>
                                    <span className="font-medium text-gray-700">Suitable for {plan.climate.temperature} climate with {plan.climate.rainfall} rainfall.</span>
                                </li>
                             </ul>
                        </div>
                    </div>

                    {/* Plantation & Market Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        {/* Plantation */}
                        <div className="bg-white p-6 rounded-lg shadow-md md:col-span-2">
                            <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                <LeafIcon className="w-5 h-5 mr-2 text-green-600"/> {t.plantationGuide} ({landSize} {language === 'hi' ? 'एकड़' : 'Acres'})
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                                <div className="bg-green-50 p-3 rounded border border-green-100">
                                    <p className="text-xs text-gray-500 mb-1">Spacing</p>
                                    <p className="font-bold text-green-800">{plan.plantation.spacing}</p>
                                </div>
                                <div className="bg-green-50 p-3 rounded border border-green-100">
                                    <p className="text-xs text-gray-500 mb-1">Pit Size</p>
                                    <p className="font-bold text-green-800">{plan.plantation.pitSize}</p>
                                </div>
                                <div className="bg-green-50 p-3 rounded border border-green-100">
                                    <p className="text-xs text-gray-500 mb-1">Method</p>
                                    <p className="font-bold text-green-800">{plan.plantation.method}</p>
                                </div>
                                <div className="bg-green-50 p-3 rounded border border-green-100">
                                    <p className="text-xs text-gray-500 mb-1">Total Plants</p>
                                    <p className="font-bold text-green-800">{plan.plantation.plantsPerAcre}</p>
                                </div>
                            </div>
                        </div>

                        {/* Market */}
                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                                <ChartIcon className="w-5 h-5 mr-2 text-blue-500"/> {t.marketTrend}
                            </h4>
                            <div className="space-y-4">
                                <div>
                                    <p className="text-xs text-gray-500">Current Market Price</p>
                                    <p className="text-2xl font-bold text-gray-800">{plan.market.currentPrice}</p>
                                </div>
                                <div className="flex items-center">
                                    <span className={`px-2 py-1 rounded text-xs font-bold ${
                                        plan.market.trend === 'Rising' ? 'bg-green-100 text-green-700' :
                                        plan.market.trend === 'Falling' ? 'bg-red-100 text-red-700' : 'bg-yellow-100 text-yellow-700'
                                    }`}>
                                        Trend: {plan.market.trend}
                                    </span>
                                    <span className="ml-2 text-xs text-gray-500">Demand: {plan.market.demand}</span>
                                </div>
                                <div className="bg-blue-50 p-3 rounded text-xs text-blue-800">
                                    <strong>Export:</strong> {plan.market.exportPotential}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Timeline & Diseases */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-md">
                             <h4 className="font-bold text-gray-800 mb-4 border-b pb-2">{t.fertSchedule}</h4>
                             <ul className="space-y-4">
                                {plan.fertilizerTimeline.map((step, idx) => (
                                    <li key={idx} className="relative pl-6 border-l-2 border-green-300">
                                        <div className="absolute -left-[5px] top-1.5 w-2 h-2 rounded-full bg-green-500"></div>
                                        <p className="text-sm text-gray-700">{step}</p>
                                    </li>
                                ))}
                             </ul>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-md">
                            <h4 className="font-bold text-gray-800 mb-4 border-b pb-2 text-red-600">{t.diseases}</h4>
                            <div className="space-y-4">
                                {plan.diseases.map((d, idx) => (
                                    <div key={idx} className="bg-red-50 p-3 rounded border border-red-100">
                                        <p className="font-bold text-red-800 text-sm">{d.name}</p>
                                        <p className="text-xs text-gray-600 mt-1"><strong className="text-gray-700">Sym:</strong> {d.symptoms}</p>
                                        <p className="text-xs text-gray-600 mt-1"><strong className="text-gray-700">Sol:</strong> {d.solution}</p>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default FruitDashboard;
