
import React, { useState, useEffect } from 'react';
import { calculateFertilizerPlan } from '../services/geminiService';
import type { FertilizerPlan } from '../types';
import FertilizerIcon from './icons/FertilizerIcon';
import LeafIcon from './icons/LeafIcon';
import BeakerIcon from './icons/BeakerIcon';
import { useLanguage } from '../contexts/LanguageContext';

const FertilizerPlanner: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [landSize, setLandSize] = useState('1');
    const [soilType, setSoilType] = useState(t.soilTypes[0]);
    
    const [plan, setPlan] = useState<FertilizerPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setSoilType(t.soilTypes[0]);
    }, [language, t]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!crop || !landSize) {
            setError(t.error);
            return;
        }
        
        setLoading(true);
        setError(null);
        setPlan(null);

        try {
            const result = await calculateFertilizerPlan(crop, parseFloat(landSize), soilType, language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(cleanJson);
            setPlan(parsedData);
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
                    <FertilizerIcon className="w-10 h-10 mr-3 text-amber-600"/>
                    {t.fertTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.fertDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-4 gap-6 items-end">
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                        <input 
                            type="text" 
                            value={crop} 
                            onChange={e => setCrop(e.target.value)} 
                            placeholder="e.g. Wheat"
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        />
                    </div>
                    <div className="md:col-span-1">
                         <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                         <input 
                            type="number" 
                            step="0.1"
                            value={landSize} 
                            onChange={e => setLandSize(e.target.value)} 
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        />
                    </div>
                    <div className="md:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}</label>
                        <select 
                            value={soilType} 
                            onChange={e => setSoilType(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500"
                        >
                            {t.soilTypes.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>
                    <div className="md:col-span-1">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-green-600 text-white py-3 rounded-md font-bold hover:bg-green-700 transition disabled:bg-green-300 shadow-sm"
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
                    <p className="mt-4 text-gray-600">{t.analyzing}</p>
                </div>
            )}

            {plan && (
                <div className="animate-fade-in space-y-8">
                    {/* Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg shadow-sm border border-blue-200">
                            <h3 className="text-lg font-bold text-blue-800 flex items-center mb-2">
                                <BeakerIcon className="w-5 h-5 mr-2" /> {language === 'hi' ? 'अनुमानित रासायनिक लागत' : 'Est. Chemical Cost'}
                            </h3>
                            <p className="text-4xl font-bold text-blue-900">₹{plan.totalCostChemical.toLocaleString()}</p>
                        </div>
                         <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg shadow-sm border border-green-200">
                            <h3 className="text-lg font-bold text-green-800 flex items-center mb-2">
                                <LeafIcon className="w-5 h-5 mr-2" /> {language === 'hi' ? 'अनुमानित जैविक लागत' : 'Est. Organic Cost'}
                            </h3>
                            <p className="text-4xl font-bold text-green-900">₹{plan.totalCostOrganic.toLocaleString()}</p>
                        </div>
                    </div>

                    {/* Timeline Schedule */}
                    <div className="bg-white rounded-lg shadow-lg overflow-hidden">
                        <div className="bg-green-600 text-white p-4">
                            <h3 className="text-xl font-bold">{language === 'hi' ? 'उर्वरक अनुसूची' : 'Fertilizer Schedule'}</h3>
                        </div>
                        <div className="p-6">
                            {plan.stages.map((stage, idx) => (
                                <div key={idx} className="relative pl-8 pb-8 border-l-2 border-green-200 last:border-0 last:pb-0">
                                    <div className="absolute -left-[9px] top-0 w-4 h-4 rounded-full bg-green-500 border-2 border-white shadow-sm"></div>
                                    <div className="mb-4">
                                        <h4 className="text-xl font-bold text-gray-800">{stage.stageName}</h4>
                                        <span className="text-sm font-semibold bg-green-100 text-green-800 px-2 py-0.5 rounded">{stage.timing}</span>
                                    </div>

                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="bg-blue-50 rounded-md p-4 border border-blue-100">
                                            <h5 className="font-bold text-blue-800 mb-3 flex items-center text-sm uppercase">
                                                <BeakerIcon className="w-4 h-4 mr-1"/> {language === 'hi' ? 'रासायनिक' : 'Chemical'}
                                            </h5>
                                            <div className="space-y-3">
                                                {stage.chemical.map((item, i) => (
                                                    <div key={i} className="bg-white p-3 rounded shadow-sm">
                                                        <div className="flex justify-between items-start">
                                                            <span className="font-bold text-gray-700">{item.name}</span>
                                                            <span className="font-bold text-blue-600">{item.totalQuantity}</span>
                                                        </div>
                                                        <div className="text-right text-xs font-semibold text-gray-500 mt-2">
                                                            ₹{item.estimatedCost}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                         <div className="bg-green-50 rounded-md p-4 border border-green-100">
                                            <h5 className="font-bold text-green-800 mb-3 flex items-center text-sm uppercase">
                                                <LeafIcon className="w-4 h-4 mr-1"/> {language === 'hi' ? 'जैविक' : 'Organic'}
                                            </h5>
                                            <div className="space-y-3">
                                                {stage.organic.map((item, i) => (
                                                    <div key={i} className="bg-white p-3 rounded shadow-sm">
                                                        <div className="flex justify-between items-start">
                                                            <span className="font-bold text-gray-700">{item.name}</span>
                                                            <span className="font-bold text-green-600">{item.totalQuantity}</span>
                                                        </div>
                                                         <div className="text-right text-xs font-semibold text-gray-500 mt-2">
                                                            ₹{item.estimatedCost}
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="bg-yellow-50 border-l-4 border-yellow-400 p-6 rounded-r-lg">
                        <h4 className="text-lg font-bold text-yellow-800 mb-2">{language === 'hi' ? 'टिप्स' : 'Tips'}</h4>
                        <ul className="list-disc ml-5 space-y-1 text-yellow-900">
                            {plan.tips.map((tip, i) => (
                                <li key={i}>{tip}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FertilizerPlanner;
