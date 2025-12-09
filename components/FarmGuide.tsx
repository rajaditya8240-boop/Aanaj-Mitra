
import React, { useState } from 'react';
import { getFarmGuide } from '../services/geminiService';
import type { FarmGuideResult } from '../types';
import TractorIcon from './icons/TractorIcon';
import LeafIcon from './icons/LeafIcon';
import ChartIcon from './icons/ChartIcon';
import { useLanguage } from '../contexts/LanguageContext';

const FarmGuide: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [landSize, setLandSize] = useState('1');
    
    const [guide, setGuide] = useState<FarmGuideResult | null>(null);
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
        setGuide(null);

        try {
            const result = await getFarmGuide(crop, parseFloat(landSize), language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            setGuide(JSON.parse(cleanJson));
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
                <h2 className="text-3xl md:text-4xl font-bold text-amber-800 flex items-center justify-center">
                    <TractorIcon className="w-10 h-10 mr-3 text-amber-600"/>
                    {t.farmGuideTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.farmGuideDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8 border border-amber-100">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                        <input 
                            list="crop-list"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
                            placeholder="e.g. Wheat, Cotton"
                        />
                         <datalist id="crop-list">
                            {t.popularVegetables.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                            {t.kharifCrops.map(c => <option key={`k-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                            {t.rabiCrops.map(c => <option key={`r-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-amber-500 focus:border-amber-500"
                        />
                    </div>

                    <div className="text-center">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-amber-600 text-white px-8 py-3 rounded-md font-bold hover:bg-amber-700 transition disabled:bg-amber-300 shadow-sm flex items-center justify-center"
                        >
                            <TractorIcon className="w-5 h-5 mr-2" />
                            {loading ? t.analyzing : t.generateGuide}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'बुवाई से लेकर कटाई तक की संपूर्ण योजना बनाना...' : 'Creating end-to-end farming plan...'}</p>
                </div>
            )}

            {guide && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Header */}
                    <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white p-6 rounded-lg shadow-lg flex justify-between items-center">
                        <div>
                            <h3 className="text-3xl font-bold">{guide.cropName}</h3>
                            <p className="opacity-90">{t.farmGuideTitle} • {landSize} {language === 'hi' ? 'एकड़' : 'Acres'}</p>
                        </div>
                        <TractorIcon className="w-16 h-16 text-white opacity-20" />
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        
                        {/* Equipment Checklist */}
                        <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100">
                             <div className="bg-gray-50 p-4 border-b border-gray-200">
                                 <h4 className="font-bold text-gray-800 flex items-center">
                                     <TractorIcon className="w-5 h-5 mr-2 text-blue-600"/> {t.equipmentChecklist}
                                 </h4>
                             </div>
                             <div className="p-4 space-y-4 max-h-[500px] overflow-y-auto">
                                 {guide.equipmentPlan.map((item, i) => (
                                     <div key={i} className="flex flex-col sm:flex-row sm:items-center bg-white border border-gray-200 p-3 rounded-lg hover:shadow-sm transition">
                                         <div className="flex-shrink-0 mr-4 mb-2 sm:mb-0">
                                             <span className={`text-xs font-bold px-2 py-1 rounded uppercase ${
                                                 item.type === 'Machinery' ? 'bg-red-100 text-red-700' :
                                                 item.type === 'Chemical' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                                             }`}>
                                                 {item.type}
                                             </span>
                                         </div>
                                         <div className="flex-grow">
                                             <p className="text-xs text-gray-500 font-semibold uppercase">{item.stage}</p>
                                             <h5 className="font-bold text-gray-800">{item.toolName}</h5>
                                             <p className="text-sm text-gray-600">{item.purpose}</p>
                                         </div>
                                         <div className="text-right mt-2 sm:mt-0">
                                             <p className="text-xs text-gray-400">{t.estimatedCost}</p>
                                             <p className="font-bold text-gray-700">{item.estimatedCost}</p>
                                         </div>
                                     </div>
                                 ))}
                             </div>
                        </div>

                        {/* Soil Preparation */}
                        <div className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100">
                             <div className="bg-amber-50 p-4 border-b border-amber-100">
                                 <h4 className="font-bold text-amber-900 flex items-center">
                                     <LeafIcon className="w-5 h-5 mr-2 text-amber-600"/> {t.soilPrep}
                                 </h4>
                             </div>
                             <div className="p-6">
                                 <ol className="relative border-l-2 border-amber-200 ml-3 space-y-6">
                                     {guide.soilPreparation.map((step, i) => (
                                         <li key={i} className="ml-6">
                                             <span className="absolute flex items-center justify-center w-6 h-6 bg-amber-100 rounded-full -left-[13px] ring-4 ring-white text-amber-600 font-bold text-xs">
                                                 {i + 1}
                                             </span>
                                             <h5 className="font-bold text-gray-800 mb-1">{step.stepName}</h5>
                                             <span className="text-xs font-semibold bg-gray-100 text-gray-600 px-2 py-0.5 rounded mb-2 inline-block">
                                                 {step.timing}
                                             </span>
                                             <p className="text-sm text-gray-600 leading-relaxed">{step.description}</p>
                                         </li>
                                     ))}
                                 </ol>
                             </div>
                        </div>
                    </div>

                    {/* Strategies */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                             <h4 className="font-bold text-green-800 mb-4 flex items-center">
                                 <LeafIcon className="w-5 h-5 mr-2"/> {t.improvementTips} (Yield)
                             </h4>
                             <ul className="space-y-2">
                                 {guide.yieldTips.map((tip, i) => (
                                     <li key={i} className="flex items-start text-sm text-green-900">
                                         <span className="text-green-600 mr-2 font-bold">✓</span>
                                         {tip}
                                     </li>
                                 ))}
                             </ul>
                         </div>

                         <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                             <h4 className="font-bold text-blue-800 mb-4 flex items-center">
                                 <ChartIcon className="w-5 h-5 mr-2"/> {t.profitTips}
                             </h4>
                             <ul className="space-y-2">
                                 {guide.profitStrategies.map((tip, i) => (
                                     <li key={i} className="flex items-start text-sm text-blue-900">
                                         <span className="text-blue-600 mr-2 font-bold">$</span>
                                         {tip}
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

export default FarmGuide;
