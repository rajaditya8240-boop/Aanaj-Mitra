
import React, { useState } from 'react';
import { calculateIrrigationPlan } from '../services/geminiService';
import type { IrrigationPlan } from '../types';
import { INDIAN_STATES } from '../constants';
import WaterIcon from './icons/WaterIcon';
import RainIcon from './icons/RainIcon';
import SunIcon from './icons/SunIcon';
import ChartIcon from './icons/ChartIcon';
import { useLanguage } from '../contexts/LanguageContext';

const IrrigationPlanner: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [state, setState] = useState('Maharashtra');
    const [month, setMonth] = useState(t.months[new Date().getMonth()]);
    const [landSize, setLandSize] = useState('1');
    
    const [plan, setPlan] = useState<IrrigationPlan | null>(null);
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
        setPlan(null);

        try {
            const result = await calculateIrrigationPlan(crop, state, parseFloat(landSize), month, language);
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
                <h2 className="text-3xl md:text-4xl font-bold text-blue-700 flex items-center justify-center">
                    <WaterIcon className="w-10 h-10 mr-3 text-blue-500"/>
                    {t.irrTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.irrDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                        <input 
                            list="crop-list"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                            placeholder="e.g. Rice, Wheat"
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
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'hi' ? 'महीना' : 'Month'}</label>
                        <select 
                            value={month}
                            onChange={e => setMonth(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        >
                            {t.months.map(m => <option key={m} value={m}>{m}</option>)}
                        </select>
                    </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                        />
                    </div>

                    <div className="lg:col-span-4 text-center mt-4">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-blue-600 text-white px-8 py-3 rounded-md font-bold hover:bg-blue-700 transition disabled:bg-blue-300 shadow-sm"
                        >
                            {loading ? t.analyzing : t.calcWater}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'वाष्पीकरण दर और वर्षा डेटा की जांच...' : 'Checking evapotranspiration rates and rainfall data...'}</p>
                </div>
            )}

            {plan && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Water Budget Section */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-blue-500 to-blue-600 text-white p-6 rounded-lg shadow-lg col-span-1 md:col-span-3 lg:col-span-1">
                            <h3 className="text-xl font-bold mb-1 flex items-center">
                                <WaterIcon className="w-6 h-6 mr-2 text-white"/> {t.netIrrigation}
                            </h3>
                            <p className="text-4xl font-bold my-2">{plan.netIrrigationNeededLiters.toLocaleString()} L</p>
                            <p className="text-sm opacity-90">{language === 'hi' ? `प्रति सप्ताह ${plan.landSize} एकड़ के लिए` : `Per Week for ${plan.landSize} Acres`}</p>
                            <div className="mt-4 bg-white/20 p-2 rounded text-sm text-center font-semibold">
                                {plan.schedule}
                            </div>
                        </div>

                        <div className="bg-white p-6 rounded-lg shadow-md lg:col-span-2">
                             <h4 className="font-bold text-gray-700 mb-4 flex items-center">
                                 <ChartIcon className="w-5 h-5 mr-2 text-blue-500"/> {t.waterBalance}
                             </h4>
                             <div className="space-y-4">
                                 {/* Total Demand */}
                                 <div className="relative pt-1">
                                     <div className="flex mb-2 items-center justify-between">
                                         <div>
                                             <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-blue-600 bg-blue-200">
                                                 {language === 'hi' ? 'कुल फसल मांग' : 'Total Crop Demand'}
                                             </span>
                                         </div>
                                         <div className="text-right">
                                             <span className="text-xs font-semibold inline-block text-blue-600">
                                                 {plan.totalWaterNeededLiters.toLocaleString()} L
                                             </span>
                                         </div>
                                     </div>
                                     <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-blue-100">
                                         <div style={{ width: "100%" }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-blue-500"></div>
                                     </div>
                                 </div>

                                 {/* Rainfall */}
                                 <div className="relative pt-1">
                                     <div className="flex mb-2 items-center justify-between">
                                         <div>
                                             <span className="text-xs font-semibold inline-block py-1 px-2 uppercase rounded-full text-green-600 bg-green-200">
                                                 <RainIcon className="w-3 h-3 inline mr-1"/> {t.rainfallContrib}
                                             </span>
                                         </div>
                                         <div className="text-right">
                                             <span className="text-xs font-semibold inline-block text-green-600">
                                                 - {plan.rainfallContributionLiters.toLocaleString()} L
                                             </span>
                                         </div>
                                     </div>
                                     <div className="overflow-hidden h-2 mb-4 text-xs flex rounded bg-green-100">
                                         <div style={{ width: `${Math.min((plan.rainfallContributionLiters / plan.totalWaterNeededLiters) * 100, 100)}%` }} className="shadow-none flex flex-col text-center whitespace-nowrap text-white justify-center bg-green-500"></div>
                                     </div>
                                 </div>
                             </div>
                        </div>
                    </div>

                    {/* Savings & Cost */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                             <h4 className="font-bold text-green-800 mb-4 flex items-center">
                                 <SunIcon className="w-5 h-5 mr-2"/> {t.techSavings}
                             </h4>
                             <div className="flex items-center justify-between mb-4">
                                 <span className="text-gray-600">{language === 'hi' ? 'फ्लड की तुलना में बचत' : 'Water Saved vs Flood'}</span>
                                 <span className="text-2xl font-bold text-green-600">{plan.dripSavingsPercent}%</span>
                             </div>
                             <p className="text-green-700 font-medium text-lg">
                                 {language === 'hi' ? `बचत ${plan.dripSavingsLiters.toLocaleString()} लीटर / सप्ताह` : `Save ${plan.dripSavingsLiters.toLocaleString()} Liters / Week`}
                             </p>
                        </div>

                         <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                             <h4 className="font-bold text-yellow-800 mb-4 flex items-center">
                                 {t.energyCost}
                             </h4>
                             <p className="text-4xl font-bold text-yellow-900">₹{plan.estimatedCost.toLocaleString()}</p>
                             <p className="text-sm text-yellow-700 mt-1">{language === 'hi' ? 'पंपिंग के लिए अनुमानित साप्ताहिक लागत' : 'Approx. weekly cost for pumping water'}</p>
                        </div>
                    </div>

                    {/* Tips */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h4 className="font-bold text-gray-800 mb-3 border-b pb-2">{t.waterTips}</h4>
                        <ul className="space-y-2">
                            {plan.tips.map((tip, i) => (
                                <li key={i} className="flex items-start text-sm text-gray-700">
                                    <span className="text-blue-500 mr-2">●</span>
                                    {tip}
                                </li>
                            ))}
                        </ul>
                    </div>

                </div>
            )}
        </div>
    );
};

export default IrrigationPlanner;
