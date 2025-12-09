
import React, { useState } from 'react';
import { generateRotationPlan } from '../services/geminiService';
import type { RotationPlan } from '../types';
import { INDIAN_STATES } from '../constants';
import CycleIcon from './icons/CycleIcon';
import LeafIcon from './icons/LeafIcon';
import BugIcon from './icons/BugIcon';
import { useLanguage } from '../contexts/LanguageContext';

const CropRotation: React.FC = () => {
    const { t, language } = useLanguage();
    const [currentCrop, setCurrentCrop] = useState('');
    const [state, setState] = useState('Maharashtra');
    const [soilType, setSoilType] = useState(t.soilTypes[0]);
    const [duration, setDuration] = useState(t.durations[1]);
    
    const [plan, setPlan] = useState<RotationPlan | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!currentCrop) {
            setError(t.error);
            return;
        }

        setLoading(true);
        setError(null);
        setPlan(null);

        try {
            const result = await generateRotationPlan(currentCrop, soilType, duration, state, language);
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
                    <CycleIcon className="w-10 h-10 mr-3 text-emerald-600"/>
                    {t.rotTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.rotDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.currentCrop}</label>
                        <input 
                            list="crop-list"
                            value={currentCrop}
                            onChange={e => setCurrentCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="e.g. Tomato, Rice"
                        />
                        <datalist id="crop-list">
                            {t.popularVegetables.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                            {t.popularFruits.map(f => <option key={f} value={f.split('(')[0].trim()}>{f}</option>)}
                        </datalist>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.duration}</label>
                        <select 
                            value={duration}
                            onChange={e => setDuration(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                        >
                            {t.durations.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                     <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}</label>
                        <select 
                            value={soilType}
                            onChange={e => setSoilType(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                        >
                            {t.soilTypes.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="lg:col-span-4 text-center">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-emerald-600 text-white px-8 py-3 rounded-md font-bold hover:bg-emerald-700 transition disabled:bg-emerald-300 shadow-sm"
                        >
                            {loading ? t.analyzing : t.generateAnalysis}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'फसल परिवारों और पोषक तत्वों की जरूरतों का विश्लेषण...' : 'Analyzing crop families and nutrient needs...'}</p>
                </div>
            )}

            {plan && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Impact Summary Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-green-50 p-6 rounded-lg border border-green-200">
                             <h4 className="font-bold text-green-800 mb-2 flex items-center">
                                 <LeafIcon className="w-5 h-5 mr-2"/> {t.soilHealth}
                             </h4>
                             <p className="text-sm text-green-700 leading-relaxed">{plan.soilHealthImpact}</p>
                        </div>
                        <div className="bg-red-50 p-6 rounded-lg border border-red-200">
                             <h4 className="font-bold text-red-800 mb-2 flex items-center">
                                 <BugIcon className="w-5 h-5 mr-2"/> {t.pestControl}
                             </h4>
                             <p className="text-sm text-red-700 leading-relaxed">{plan.pestControlImpact}</p>
                        </div>
                        <div className="bg-blue-50 p-6 rounded-lg border border-blue-200">
                             <h4 className="font-bold text-blue-800 mb-2">{t.economicBenefit}</h4>
                             <p className="text-sm text-blue-700 leading-relaxed">{plan.economicBenefit}</p>
                        </div>
                    </div>

                    {/* Timeline Flow */}
                    <div className="bg-white p-8 rounded-lg shadow-lg relative overflow-hidden">
                        <h3 className="text-2xl font-bold text-gray-800 mb-8 text-center">{plan.planName}</h3>
                        
                        <div className="relative">
                            {/* Connecting Line (Vertical on mobile, horizontal on desktop) */}
                            <div className="absolute left-6 top-0 bottom-0 w-1 bg-emerald-200 md:left-0 md:right-0 md:top-6 md:h-1 md:w-full -z-0"></div>

                            <div className="flex flex-col md:flex-row gap-8 relative z-10">
                                {/* Current Crop Marker */}
                                <div className="flex-1 min-w-[200px]">
                                    <div className="bg-gray-100 p-4 rounded-lg border-2 border-gray-300 relative shadow-sm">
                                         <div className="absolute -left-10 top-6 md:left-1/2 md:-top-10 md:-translate-x-1/2 w-8 h-8 rounded-full bg-gray-400 text-white flex items-center justify-center font-bold text-sm">
                                            0
                                         </div>
                                         <span className="text-xs uppercase font-bold text-gray-500">{t.currentCrop}</span>
                                         <h4 className="text-xl font-bold text-gray-800">{currentCrop}</h4>
                                    </div>
                                </div>

                                {/* Generated Steps */}
                                {plan.steps.map((step, idx) => (
                                    <div key={idx} className="flex-1 min-w-[200px] group">
                                         <div className="bg-white p-4 rounded-lg border-2 border-emerald-500 relative shadow-lg hover:-translate-y-1 transition duration-300 h-full flex flex-col">
                                             {/* Arrow Indicator */}
                                             <div className="hidden md:block absolute -left-5 top-1/2 -translate-y-1/2 text-emerald-500">
                                                 <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="m9 18 6-6-6-6"/></svg>
                                             </div>
                                             
                                             <div className="absolute -left-10 top-6 md:left-1/2 md:-top-10 md:-translate-x-1/2 w-8 h-8 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-sm z-20">
                                                {idx + 1}
                                             </div>

                                             <div className="mb-2">
                                                 <span className="text-xs font-bold bg-emerald-100 text-emerald-800 px-2 py-1 rounded">{step.season}</span>
                                             </div>
                                             <h4 className="text-lg font-bold text-emerald-900 mb-1">{step.cropName}</h4>
                                             <p className="text-xs text-gray-500 mb-3 font-medium">{step.type}</p>
                                             
                                             <div className="mt-auto pt-3 border-t border-emerald-100 text-sm">
                                                 <p className="text-gray-700 mb-1"><strong className="text-emerald-700">{t.why}</strong> {step.reason}</p>
                                                 <p className="text-gray-600 text-xs italic"><span className="font-semibold">{t.benefit}</span> {step.nutrientBenefit}</p>
                                             </div>
                                         </div>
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

export default CropRotation;
