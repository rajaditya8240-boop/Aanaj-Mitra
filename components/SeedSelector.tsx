
import React, { useState } from 'react';
import { getSeedVarieties } from '../services/geminiService';
import type { SeedRecommendation, SeedVariety } from '../types';
import { INDIAN_STATES } from '../constants';
import SeedIcon from './icons/SeedIcon';
import LeafIcon from './icons/LeafIcon';
import SunIcon from './icons/SunIcon';
import { useLanguage } from '../contexts/LanguageContext';

const SeedSelector: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [state, setState] = useState('Maharashtra');
    const [data, setData] = useState<SeedRecommendation | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!crop) {
            setError(t.error);
            return;
        }

        setLoading(true);
        setError(null);
        setData(null);

        try {
            const result = await getSeedVarieties(crop, state, language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            setData(JSON.parse(cleanJson));
        } catch (e: any) {
            console.error(e);
            setError(t.error);
        } finally {
            setLoading(false);
        }
    };

    const VarietyCard: React.FC<{ variety: SeedVariety, type: 'Hybrid' | 'Local' | 'Special' }> = ({ variety, type }) => {
        let borderColor = 'border-gray-200';
        let bgColor = 'bg-white';
        let badgeColor = 'bg-gray-100 text-gray-800';

        if (type === 'Hybrid') {
            borderColor = 'border-purple-200';
            badgeColor = 'bg-purple-100 text-purple-800';
        } else if (type === 'Local') {
            borderColor = 'border-green-200';
            badgeColor = 'bg-green-100 text-green-800';
        } else {
            borderColor = 'border-orange-200';
            badgeColor = 'bg-orange-100 text-orange-800';
        }

        return (
            <div className={`p-5 rounded-lg border ${borderColor} ${bgColor} shadow-sm hover:shadow-md transition`}>
                <div className="flex justify-between items-start mb-2">
                    <h4 className="font-bold text-lg text-gray-800">{variety.name}</h4>
                    <span className={`text-xs px-2 py-1 rounded-full font-semibold ${badgeColor}`}>
                        {type}
                    </span>
                </div>
                
                <div className="text-sm space-y-2 mb-3">
                    <div className="flex justify-between">
                        <span className="text-gray-500">{language === 'hi' ? 'अवधि' : 'Duration'}:</span>
                        <span className="font-medium text-gray-700">{variety.duration}</span>
                    </div>
                    <div className="flex justify-between">
                        <span className="text-gray-500">{language === 'hi' ? 'उपज' : 'Yield'}:</span>
                        <span className="font-medium text-gray-700">{variety.potentialYield}</span>
                    </div>
                </div>

                {variety.resistance.length > 0 && (
                     <div className="mb-3">
                        <p className="text-xs font-semibold text-gray-500 uppercase mb-1">{language === 'hi' ? 'प्रतिरोध' : 'Resistance'}</p>
                        <div className="flex flex-wrap gap-1">
                            {variety.resistance.map((r, i) => (
                                <span key={i} className="text-xs bg-red-50 text-red-700 px-2 py-0.5 rounded border border-red-100">{r}</span>
                            ))}
                        </div>
                    </div>
                )}

                 <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase mb-1">{t.keyFeatures}</p>
                    <ul className="text-sm text-gray-600 list-disc ml-4">
                        {variety.keyFeatures.map((f, i) => (
                            <li key={i}>{f}</li>
                        ))}
                    </ul>
                </div>
            </div>
        );
    };

    return (
        <div className="max-w-6xl mx-auto">
             <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                    <SeedIcon className="w-10 h-10 mr-3 text-purple-600"/>
                    {t.seedTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.seedDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                         <input 
                            list="crop-list"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                            placeholder="e.g. Tomato, Mango"
                        />
                         <datalist id="crop-list">
                            {t.popularVegetables.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                            {t.popularFruits.map(f => <option key={f} value={f.split('(')[0].trim()}>{f}</option>)}
                            {t.kharifCrops.map(c => <option key={`k-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                            {t.rabiCrops.map(c => <option key={`r-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-purple-500 focus:border-purple-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <button 
                        type="submit" 
                        disabled={loading}
                        className="bg-purple-600 text-white px-8 py-3 rounded-md font-bold hover:bg-purple-700 transition disabled:bg-purple-300 shadow-sm"
                    >
                        {loading ? t.analyzing : t.findSeeds}
                    </button>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'प्लांट ब्रीडिंग डेटाबेस की जांच...' : 'Consulting plant breeding database...'}</p>
                </div>
            )}

            {data && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Hybrids Section */}
                    {data.hybrids.length > 0 && (
                        <div>
                             <h3 className="text-xl font-bold text-purple-800 mb-4 flex items-center bg-purple-50 p-3 rounded-lg border-l-4 border-purple-500">
                                <span className="mr-2 text-2xl">🧬</span> {t.highYieldHybrid}
                             </h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                 {data.hybrids.map((v, i) => <VarietyCard key={i} variety={v} type="Hybrid" />)}
                             </div>
                        </div>
                    )}

                     {/* Local/Desi Section */}
                     {data.local.length > 0 && (
                        <div>
                             <h3 className="text-xl font-bold text-green-800 mb-4 flex items-center bg-green-50 p-3 rounded-lg border-l-4 border-green-500">
                                <LeafIcon className="w-6 h-6 mr-2 text-green-600"/> {t.localVariety}
                             </h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                 {data.local.map((v, i) => <VarietyCard key={i} variety={v} type="Local" />)}
                             </div>
                        </div>
                    )}

                     {/* Special Resistant Section */}
                     {data.special.length > 0 && (
                        <div>
                             <h3 className="text-xl font-bold text-orange-800 mb-4 flex items-center bg-orange-50 p-3 rounded-lg border-l-4 border-orange-500">
                                <SunIcon className="w-6 h-6 mr-2 text-orange-600"/> {t.resistantVariety}
                             </h3>
                             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                                 {data.special.map((v, i) => <VarietyCard key={i} variety={v} type="Special" />)}
                             </div>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

export default SeedSelector;
