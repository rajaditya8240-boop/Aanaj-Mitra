
import React, { useState } from 'react';
import { checkFertilizerToxicity } from '../services/geminiService';
import type { ToxicityAnalysis } from '../types';
import WarningIcon from './icons/WarningIcon';
import LeafIcon from './icons/LeafIcon';
import BeakerIcon from './icons/BeakerIcon';
import { useLanguage } from '../contexts/LanguageContext';

const ToxicityChecker: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [landSize, setLandSize] = useState('1');
    const [urea, setUrea] = useState('');
    const [dap, setDap] = useState('');
    const [mop, setMop] = useState('');
    const [ssp, setSsp] = useState('');
    
    const [analysis, setAnalysis] = useState<ToxicityAnalysis | null>(null);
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
        setAnalysis(null);

        try {
            const inputs = {
                urea: parseFloat(urea) || 0,
                dap: parseFloat(dap) || 0,
                mop: parseFloat(mop) || 0,
                ssp: parseFloat(ssp) || 0
            };

            const result = await checkFertilizerToxicity(crop, parseFloat(landSize), inputs, language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            setAnalysis(JSON.parse(cleanJson));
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
                <h2 className="text-3xl md:text-4xl font-bold text-red-800 flex items-center justify-center">
                    <WarningIcon className="w-10 h-10 mr-3 text-red-600"/>
                    {t.toxTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.toxDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                            <input 
                                list="crop-list"
                                value={crop}
                                onChange={e => setCrop(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                                placeholder="e.g. Wheat"
                            />
                            <datalist id="crop-list">
                                {t.popularVegetables.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                                {t.popularFruits.map(f => <option key={f} value={f.split('(')[0].trim()}>{f}</option>)}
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
                                className="w-full p-3 border border-gray-300 rounded-md focus:ring-red-500 focus:border-red-500"
                            />
                        </div>
                    </div>

                    <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
                        <h4 className="font-bold text-gray-700 mb-4 flex items-center">
                            <BeakerIcon className="w-5 h-5 mr-2"/> {t.proposedQty}
                        </h4>
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                            <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">Urea</label>
                                <input type="number" value={urea} onChange={e => setUrea(e.target.value)} className="w-full p-2 border rounded focus:ring-red-500" placeholder="kg" />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">DAP</label>
                                <input type="number" value={dap} onChange={e => setDap(e.target.value)} className="w-full p-2 border rounded focus:ring-red-500" placeholder="kg" />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">MOP (Potash)</label>
                                <input type="number" value={mop} onChange={e => setMop(e.target.value)} className="w-full p-2 border rounded focus:ring-red-500" placeholder="kg" />
                            </div>
                             <div>
                                <label className="block text-xs font-bold text-gray-600 mb-1">SSP</label>
                                <input type="number" value={ssp} onChange={e => setSsp(e.target.value)} className="w-full p-2 border rounded focus:ring-red-500" placeholder="kg" />
                            </div>
                        </div>
                    </div>

                    <div className="text-center">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-red-600 text-white px-8 py-3 rounded-md font-bold hover:bg-red-700 transition disabled:bg-red-300 shadow-sm"
                        >
                            {loading ? t.analyzing : t.checkToxicity}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-red-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'सुरक्षा मानकों के साथ इनपुट की तुलना...' : 'Comparing inputs with safety standards...'}</p>
                </div>
            )}

            {analysis && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Overall Status Card */}
                    <div className={`p-6 rounded-lg shadow-lg border-l-8 text-white flex items-center justify-between ${
                        analysis.overallStatus === 'Danger' ? 'bg-red-600 border-red-800' : 
                        analysis.overallStatus === 'Warning' ? 'bg-yellow-500 border-yellow-700' : 'bg-green-600 border-green-800'
                    }`}>
                        <div>
                            <h3 className="text-2xl font-bold flex items-center">
                                {analysis.overallStatus === 'Danger' && <WarningIcon className="w-8 h-8 mr-2" />}
                                {t.overallStatus} {analysis.overallStatus}
                            </h3>
                            <p className="opacity-90 mt-1">{analysis.summary}</p>
                        </div>
                        <div className="text-center bg-white/20 p-3 rounded">
                            <span className="block text-xs uppercase font-bold opacity-80">{t.toxicityScore}</span>
                            <span className="text-3xl font-bold">{analysis.toxicityScore}/100</span>
                        </div>
                    </div>

                    {/* Detailed Checks Grid */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {analysis.checks.map((check, idx) => (
                            <div key={idx} className={`bg-white p-5 rounded-lg shadow-md border-t-4 ${
                                check.status === 'Over-dose' ? 'border-red-500' :
                                check.status === 'Under-dose' ? 'border-blue-500' : 'border-green-500'
                            }`}>
                                <div className="flex justify-between items-start mb-3">
                                    <h4 className="font-bold text-lg text-gray-800">{check.fertilizerName}</h4>
                                    <span className={`px-2 py-1 text-xs font-bold rounded uppercase ${
                                         check.status === 'Over-dose' ? 'bg-red-100 text-red-700' :
                                         check.status === 'Under-dose' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                                    }`}>
                                        {check.status}
                                    </span>
                                </div>
                                
                                <div className="flex justify-between text-sm mb-3 bg-gray-50 p-2 rounded">
                                    <div>
                                        <span className="block text-gray-500 text-xs">{t.input}</span>
                                        <span className="font-bold text-gray-800">{check.inputQuantity} kg</span>
                                    </div>
                                    <div className="text-right">
                                        <span className="block text-gray-500 text-xs">{t.recommended}</span>
                                        <span className="font-bold text-gray-800">~{check.recommendedQuantity} kg</span>
                                    </div>
                                </div>

                                {check.status === 'Over-dose' && (
                                    <div className="bg-red-50 p-3 rounded text-sm text-red-800 border border-red-100">
                                        <p className="font-bold mb-1">⚠️ {check.percentageDeviation}</p>
                                        <p>{check.riskDescription}</p>
                                    </div>
                                )}
                                {check.status === 'Under-dose' && (
                                    <div className="bg-blue-50 p-3 rounded text-sm text-blue-800 border border-blue-100">
                                        <p>{language === 'hi' ? 'बेहतर उपज के लिए खुराक बढ़ाने पर विचार करें।' : 'Consider increasing dose for better yield.'}</p>
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>

                    {/* Remedies */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h4 className="font-bold text-gray-800 mb-4 flex items-center">
                            <LeafIcon className="w-5 h-5 mr-2 text-green-600"/> {t.correctiveActions}
                        </h4>
                        <ul className="space-y-2">
                            {analysis.remedies.map((r, i) => (
                                <li key={i} className="flex items-start text-sm text-gray-700">
                                    <span className="text-red-500 mr-2 font-bold">»</span>
                                    {r}
                                </li>
                            ))}
                        </ul>
                    </div>

                </div>
            )}
        </div>
    );
};

export default ToxicityChecker;
