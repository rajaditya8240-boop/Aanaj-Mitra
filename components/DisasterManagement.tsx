
import React, { useState } from 'react';
import { getDisasterGuidance } from '../services/geminiService';
import type { DisasterGuidance } from '../types';
import { INDIAN_STATES } from '../constants';
import SirenIcon from './icons/SirenIcon';
import WarningIcon from './icons/WarningIcon';
import { useLanguage } from '../contexts/LanguageContext';

const DisasterManagement: React.FC = () => {
    const { t, language } = useLanguage();
    const [disaster, setDisaster] = useState(t.disasterTypesList[0]);
    const [state, setState] = useState('Bihar');
    const [crop, setCrop] = useState('');
    
    const [guidance, setGuidance] = useState<DisasterGuidance | null>(null);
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
        setGuidance(null);

        try {
            const result = await getDisasterGuidance(disaster, state, crop, language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            setGuidance(JSON.parse(cleanJson));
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
                <h2 className="text-3xl md:text-4xl font-bold text-red-700 flex items-center justify-center animate-pulse">
                    <SirenIcon className="w-10 h-10 mr-3 text-red-600"/>
                    {t.disasterTitle}
                </h2>
                <p className="text-lg text-gray-700 mt-2 font-medium">{t.disasterDesc}</p>
            </div>

            <div className="bg-red-50 p-6 rounded-lg shadow-md mb-8 border border-red-200">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-bold text-red-800 mb-1">{t.disasterType}</label>
                        <select 
                            value={disaster}
                            onChange={e => setDisaster(e.target.value)}
                            className="w-full p-3 border border-red-300 rounded-md focus:ring-red-500 focus:border-red-500 bg-white"
                        >
                             {t.disasterTypesList.map(d => <option key={d} value={d}>{d}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-red-800 mb-1">{t.state}</label>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-red-300 rounded-md focus:ring-red-500 focus:border-red-500 bg-white"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div>
                        <label className="block text-sm font-bold text-red-800 mb-1">{t.affectedCrop}</label>
                        <input 
                            list="crop-list"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-red-300 rounded-md focus:ring-red-500 focus:border-red-500"
                            placeholder="e.g. Paddy"
                        />
                         <datalist id="crop-list">
                            {t.popularVegetables.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                            {t.kharifCrops.map(c => <option key={`k-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                            {t.rabiCrops.map(c => <option key={`r-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                        </datalist>
                    </div>

                    <div className="md:col-span-3 text-center mt-2">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-red-600 text-white px-8 py-3 rounded-md font-bold hover:bg-red-700 transition disabled:bg-red-300 shadow-md flex items-center justify-center mx-auto"
                        >
                             <SirenIcon className="w-5 h-5 mr-2"/>
                            {loading ? t.analyzing : t.getHelp}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'संकट प्रबंधन प्रोटोकॉल प्राप्त किए जा रहे हैं...' : 'Retrieving crisis management protocols...'}</p>
                </div>
            )}

            {guidance && (
                <div className="animate-fade-in space-y-6">
                    
                    {/* Severity Header */}
                    <div className="bg-white p-6 rounded-lg shadow-lg border-l-8 border-red-600 flex justify-between items-center">
                        <div>
                            <h3 className="text-2xl font-bold text-gray-800">{guidance.disasterType} Alert</h3>
                            <p className="text-gray-600">{crop} - {state}</p>
                        </div>
                        <div className="text-right">
                             <span className="block text-xs uppercase font-bold text-gray-500 mb-1">{t.severity}</span>
                             <span className={`px-4 py-2 rounded-full font-bold text-white ${
                                 guidance.severityLevel === 'Severe' ? 'bg-red-700 animate-pulse' :
                                 guidance.severityLevel === 'High' ? 'bg-orange-600' : 'bg-yellow-500'
                             }`}>
                                 {guidance.severityLevel}
                             </span>
                        </div>
                    </div>

                    {/* Immediate Actions - CRITICAL */}
                    <div className="bg-red-50 p-6 rounded-lg border border-red-200 shadow-sm">
                        <h4 className="text-xl font-bold text-red-800 mb-4 flex items-center">
                            <WarningIcon className="w-6 h-6 mr-2"/> {t.immediateActions}
                        </h4>
                        <ul className="space-y-3">
                            {guidance.immediateActions.map((action, i) => (
                                <li key={i} className="flex items-start bg-white p-3 rounded shadow-sm">
                                    <span className="text-red-600 font-bold mr-3 text-lg">{i+1}.</span>
                                    <span className="text-gray-800 font-medium">{action}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Specific Agronomic Advice */}
                    <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200 shadow-sm">
                        <h4 className="text-xl font-bold text-yellow-800 mb-2">🧪 {t.agronomicAdvice}</h4>
                        <p className="text-yellow-900 font-medium text-lg leading-relaxed border-l-4 border-yellow-500 pl-4 bg-white/50 p-4 rounded">
                            {guidance.agronomicAdvice}
                        </p>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Recovery Steps */}
                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-500">
                             <h4 className="font-bold text-gray-800 mb-4">🔄 {t.recoverySteps}</h4>
                             <ul className="list-disc ml-5 space-y-2 text-gray-700">
                                {guidance.recoverySteps.map((step, i) => (
                                    <li key={i}>{step}</li>
                                ))}
                             </ul>
                        </div>

                         {/* Prevention */}
                         <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-green-500">
                             <h4 className="font-bold text-gray-800 mb-4">🛡️ {t.preventativeMeasures}</h4>
                             <ul className="list-disc ml-5 space-y-2 text-gray-700">
                                {guidance.preventativeMeasures.map((measure, i) => (
                                    <li key={i}>{measure}</li>
                                ))}
                             </ul>
                        </div>
                    </div>

                    {/* Safety Tips */}
                    <div className="bg-gray-800 text-white p-6 rounded-lg shadow-md">
                        <h4 className="font-bold text-white mb-3 flex items-center">
                            👷 {t.farmerSafety}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {guidance.safetyTips.map((tip, i) => (
                                <div key={i} className="flex items-center">
                                    <span className="w-2 h-2 bg-red-500 rounded-full mr-3"></span>
                                    <span>{tip}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default DisasterManagement;
