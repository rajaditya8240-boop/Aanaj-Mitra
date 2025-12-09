
import React, { useState } from 'react';
import { getVegetablePlan } from '../services/geminiService';
import type { VegetablePlan } from '../types';
import { INDIAN_STATES } from '../constants';
import CarrotIcon from './icons/CarrotIcon';
import LeafIcon from './icons/LeafIcon';
import BugIcon from './icons/BugIcon';
import ChartIcon from './icons/ChartIcon';
import { useLanguage } from '../contexts/LanguageContext';

const VegetableDashboard: React.FC = () => {
    const { t, language } = useLanguage();
    const [vegetable, setVegetable] = useState(t.popularVegetables[0].split('(')[0].trim());
    const [season, setSeason] = useState(t.seasons[0]);
    const [state, setState] = useState('Maharashtra');
    const [landSize, setLandSize] = useState('1');
    
    const [plan, setPlan] = useState<VegetablePlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!vegetable || !landSize) {
            setError(t.error);
            return;
        }

        setLoading(true);
        setError(null);
        setPlan(null);

        try {
            const result = await getVegetablePlan(vegetable, season, parseFloat(landSize), state, language);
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
                <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                    <CarrotIcon className="w-10 h-10 mr-3 text-orange-500"/>
                    {t.vegTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.vegDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.select} {language === 'hi' ? 'सब्जी' : 'Vegetable'}</label>
                        <input 
                            list="veg-list"
                            value={vegetable}
                            onChange={e => setVegetable(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                            placeholder={language === 'hi' ? 'लिखें या चुनें...' : 'Type or select...'}
                        />
                        <datalist id="veg-list">
                            {t.popularVegetables.map(v => (
                                <option key={v} value={v.split('(')[0].trim()}>{v}</option>
                            ))}
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'hi' ? 'मौसम' : 'Season'}</label>
                        <select 
                            value={season}
                            onChange={e => setSeason(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        >
                            {t.seasons.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        />
                    </div>

                    <div className="lg:col-span-4 text-center">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-green-600 text-white px-8 py-3 rounded-md font-bold hover:bg-green-700 transition disabled:bg-green-300 shadow-sm"
                        >
                            {loading ? t.analyzing : t.calcPlan}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'समयरेखा और लाभ के अनुमान की गणना...' : 'Calculating timeline and profit estimates...'}</p>
                </div>
            )}

            {plan && (
                <div className="animate-fade-in space-y-6">
                    {/* Hero Section: Economics */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white p-6 rounded-lg shadow-lg col-span-1 md:col-span-3 lg:col-span-1">
                            <h3 className="text-xl font-bold mb-1">{plan.cropName} ({plan.variety})</h3>
                            <p className="opacity-90 text-sm mb-4">{language === 'hi' ? 'मौसम' : 'Season'}: {plan.season}</p>
                            <div className="mt-4">
                                <p className="text-xs uppercase opacity-75">{t.projectedProfit}</p>
                                <p className="text-4xl font-bold">₹{plan.economics.netProfit.toLocaleString()}</p>
                                <p className="text-sm mt-1 bg-white/20 inline-block px-2 rounded">ROI: {plan.economics.roi}</p>
                            </div>
                        </div>

                         <div className="bg-white p-6 rounded-lg shadow-md col-span-1 lg:col-span-2">
                             <h4 className="font-bold text-gray-700 mb-4 flex items-center">
                                 <ChartIcon className="w-5 h-5 mr-2 text-blue-500"/> {t.financialBreakdown} ({plan.landSize} {language === 'hi' ? 'एकड़' : 'Acres'})
                             </h4>
                             <div className="grid grid-cols-3 gap-4 text-center">
                                 <div className="p-3 bg-red-50 rounded border border-red-100">
                                     <p className="text-xs text-gray-500">{language === 'hi' ? 'अनुमानित लागत' : 'Est. Cost'}</p>
                                     <p className="text-lg font-bold text-red-600">₹{plan.economics.estimatedCost.toLocaleString()}</p>
                                 </div>
                                 <div className="p-3 bg-blue-50 rounded border border-blue-100">
                                     <p className="text-xs text-gray-500">{t.grossIncome}</p>
                                     <p className="text-lg font-bold text-blue-600">₹{plan.economics.grossIncome.toLocaleString()}</p>
                                 </div>
                                 <div className="p-3 bg-green-50 rounded border border-green-100">
                                     <p className="text-xs text-gray-500">{t.netProfit}</p>
                                     <p className="text-lg font-bold text-green-600">₹{plan.economics.netProfit.toLocaleString()}</p>
                                 </div>
                             </div>
                         </div>
                    </div>

                    {/* Timeline */}
                    <div className="bg-white p-6 rounded-lg shadow-md overflow-x-auto">
                        <h4 className="font-bold text-gray-700 mb-6">{t.timeline} ({plan.timeline.totalDuration})</h4>
                        <div className="relative flex items-center justify-between min-w-[600px] px-8">
                             {/* Line */}
                             <div className="absolute top-1/2 left-0 w-full h-1 bg-gray-200 -z-10 transform -translate-y-1/2"></div>
                             
                             <div className="flex flex-col items-center">
                                 <div className="w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow"></div>
                                 <p className="mt-2 text-xs font-bold">{t.sowing}</p>
                                 <p className="text-xs text-gray-500">{plan.timeline.sowing}</p>
                             </div>
                              <div className="flex flex-col items-center">
                                 <div className="w-4 h-4 rounded-full bg-yellow-400 border-2 border-white shadow"></div>
                                 <p className="mt-2 text-xs font-bold">{t.germination}</p>
                                 <p className="text-xs text-gray-500">{plan.timeline.germination}</p>
                             </div>
                              <div className="flex flex-col items-center">
                                 <div className="w-4 h-4 rounded-full bg-pink-400 border-2 border-white shadow"></div>
                                 <p className="mt-2 text-xs font-bold">{t.flowering}</p>
                                 <p className="text-xs text-gray-500">{plan.timeline.flowering}</p>
                             </div>
                              <div className="flex flex-col items-center">
                                 <div className="w-4 h-4 rounded-full bg-orange-500 border-2 border-white shadow"></div>
                                 <p className="mt-2 text-xs font-bold">{t.harvestStart}</p>
                                 <p className="text-xs text-gray-500">{plan.timeline.harvestStart}</p>
                             </div>
                              <div className="flex flex-col items-center">
                                 <div className="w-4 h-4 rounded-full bg-red-500 border-2 border-white shadow"></div>
                                 <p className="mt-2 text-xs font-bold">{t.harvestEnd}</p>
                                 <p className="text-xs text-gray-500">{plan.timeline.harvestEnd}</p>
                             </div>
                        </div>
                    </div>

                    {/* Agronomy Details */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
                             <h4 className="font-bold text-gray-800 mb-3">{t.sowing}</h4>
                             <ul className="space-y-2 text-sm">
                                 <li className="flex justify-between border-b pb-1">
                                     <span className="text-gray-500">Seed Rate:</span>
                                     <span className="font-semibold">{plan.seedRate}</span>
                                 </li>
                                 <li className="flex justify-between border-b pb-1">
                                     <span className="text-gray-500">Spacing:</span>
                                     <span className="font-semibold">{plan.spacing}</span>
                                 </li>
                                 <li className="flex justify-between border-b pb-1">
                                     <span className="text-gray-500">{t.sowingMethod}:</span>
                                     <span className="font-semibold">{plan.sowingMethod}</span>
                                 </li>
                             </ul>
                        </div>

                         <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-500">
                             <h4 className="font-bold text-gray-800 mb-3">{language === 'hi' ? 'इनपुट और पानी' : 'Inputs & Water'}</h4>
                             <div className="text-sm space-y-3">
                                 <div>
                                     <p className="text-xs text-gray-500">{t.irrigation}</p>
                                     <p className="font-medium">{plan.irrigationDetails}</p>
                                 </div>
                                 <div>
                                      <p className="text-xs text-gray-500">{t.fertTitle}</p>
                                      <p className="font-medium text-gray-700">{plan.fertilizerSummary}</p>
                                 </div>
                             </div>
                        </div>

                         <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-red-500">
                             <h4 className="font-bold text-gray-800 mb-3 flex items-center">
                                 <BugIcon className="w-4 h-4 mr-2 text-red-500"/>{t.pestSolutions}
                             </h4>
                             <div className="space-y-4 max-h-60 overflow-y-auto pr-2">
                                 {plan.pests.map((pest, i) => (
                                     <div key={i} className="bg-red-50 p-3 rounded text-sm">
                                         <p className="font-bold text-red-800">{pest.name}</p>
                                         <p className="text-xs mt-1 text-gray-600"><span className="font-semibold">Prev:</span> {pest.prevention}</p>
                                         <p className="text-xs mt-1 text-gray-600"><span className="font-semibold">Sol:</span> {pest.solution}</p>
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

export default VegetableDashboard;
