
import React, { useState } from 'react';
import { calculateCarbonFootprint } from '../services/geminiService';
import type { CarbonFootprintResult } from '../types';
import CarbonIcon from './icons/CarbonIcon';
import LeafIcon from './icons/LeafIcon';
import { useLanguage } from '../contexts/LanguageContext';

const CarbonFootprint: React.FC = () => {
    const { t, language } = useLanguage();
    const [landSize, setLandSize] = useState('5');
    const [paddyArea, setPaddyArea] = useState('2');
    const [urea, setUrea] = useState('10');
    const [diesel, setDiesel] = useState('100');
    const [livestock, setLivestock] = useState('2');

    const [result, setResult] = useState<CarbonFootprintResult | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            const output = await calculateCarbonFootprint(
                parseFloat(landSize) || 0,
                parseFloat(paddyArea) || 0,
                parseFloat(urea) || 0,
                parseFloat(diesel) || 0,
                parseFloat(livestock) || 0,
                language
            );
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
                <h2 className="text-3xl md:text-4xl font-bold text-gray-800 flex items-center justify-center">
                    <CarbonIcon className="w-10 h-10 mr-3 text-emerald-600"/>
                    {t.carbonTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.carbonDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-xl border border-gray-100 mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.paddyArea}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={paddyArea}
                            onChange={e => setPaddyArea(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                            placeholder="Methane source"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.livestock}</label>
                        <input 
                            type="number"
                            value={livestock}
                            onChange={e => setLivestock(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.ureaUsage}</label>
                        <input 
                            type="number"
                            value={urea}
                            onChange={e => setUrea(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                            placeholder="50kg bags"
                        />
                    </div>
                    <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">{t.fuelUsage}</label>
                        <input 
                            type="number"
                            value={diesel}
                            onChange={e => setDiesel(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-lg focus:ring-emerald-500 focus:border-emerald-500 transition"
                            placeholder="Tractors, Pumps"
                        />
                    </div>

                    <div className="lg:col-span-3 flex justify-center mt-4">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-emerald-600 text-white px-10 py-4 rounded-full font-bold text-lg hover:bg-emerald-700 transition shadow-lg disabled:bg-emerald-300 flex items-center"
                        >
                            {loading ? t.analyzing : t.calcFootprint}
                            {!loading && <LeafIcon className="w-5 h-5 ml-2" />}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-lg text-center mb-6">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'वैश्विक उत्सर्जन मानकों के खिलाफ इनपुट डेटा का प्रसंस्करण...' : 'Processing input data against global emission standards...'}</p>
                </div>
            )}

            {result && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Hero Stats */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                        {/* Main Score Card */}
                        <div className="bg-gradient-to-br from-gray-900 to-gray-800 text-white rounded-2xl p-8 shadow-2xl relative overflow-hidden">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500 rounded-full mix-blend-overlay filter blur-3xl opacity-20 -mr-16 -mt-16"></div>
                            
                            <h3 className="text-emerald-400 font-bold tracking-wider uppercase text-sm mb-2">{t.totalFootprint}</h3>
                            <div className="flex items-end mb-4">
                                <span className="text-6xl font-extrabold">{result.totalEmissions.toFixed(2)}</span>
                                <span className="text-xl font-medium mb-2 ml-2 text-gray-400">Tonnes CO₂e / Year</span>
                            </div>

                            <div className="mt-6">
                                <div className="flex justify-between text-sm mb-1">
                                    <span className="text-gray-400">{t.sustainScore}</span>
                                    <span className={`font-bold ${result.sustainabilityScore > 70 ? 'text-emerald-400' : result.sustainabilityScore > 40 ? 'text-yellow-400' : 'text-red-400'}`}>
                                        {result.sustainabilityScore}/100
                                    </span>
                                </div>
                                <div className="w-full bg-gray-700 rounded-full h-2">
                                    <div 
                                        className={`h-2 rounded-full transition-all duration-1000 ${result.sustainabilityScore > 70 ? 'bg-emerald-500' : result.sustainabilityScore > 40 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                                        style={{ width: `${result.sustainabilityScore}%` }}
                                    ></div>
                                </div>
                            </div>
                        </div>

                        {/* Tree Offset Card */}
                        <div className="bg-emerald-50 rounded-2xl p-8 shadow-lg border border-emerald-100 flex flex-col justify-center items-center text-center">
                            <div className="bg-white p-4 rounded-full shadow-sm mb-4">
                                <LeafIcon className="w-12 h-12 text-emerald-600" />
                            </div>
                            <h3 className="text-gray-600 font-medium text-lg mb-1">{t.natureSolution}</h3>
                            <p className="text-gray-800 text-sm mb-4">{t.treesNeeded}:</p>
                            <span className="text-5xl font-extrabold text-emerald-700">{result.treeOffset}</span>
                            <span className="text-emerald-600 font-medium mt-1">{language === 'hi' ? 'परिपक्व पेड़' : 'Mature Trees'}</span>
                        </div>
                    </div>

                    {/* Breakdown & Strategy */}
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        {/* Emission Breakdown */}
                        <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100">
                             <h4 className="font-bold text-gray-800 mb-6 text-lg">{t.emissionBreakdown}</h4>
                             <div className="space-y-4">
                                 <BreakdownBar label="🚜 Diesel" value={result.breakdown.fuelEmissions} total={result.totalEmissions} color="bg-gray-600" />
                                 <BreakdownBar label="🧪 Urea" value={result.breakdown.fertilizerEmissions} total={result.totalEmissions} color="bg-blue-500" />
                                 <BreakdownBar label="🐄 Livestock" value={result.breakdown.livestockEmissions} total={result.totalEmissions} color="bg-orange-500" />
                                 <BreakdownBar label="🌾 Paddy" value={result.breakdown.paddyEmissions} total={result.totalEmissions} color="bg-yellow-500" />
                             </div>
                        </div>

                         {/* Organic Comparison */}
                         <div className="bg-white p-6 rounded-xl shadow-md border border-gray-100 lg:col-span-2">
                             <h4 className="font-bold text-gray-800 mb-4 text-lg">{t.organicImpact}</h4>
                             <p className="text-gray-600 leading-relaxed mb-6 bg-gray-50 p-4 rounded-lg italic border-l-4 border-emerald-500">
                                 {result.organicComparison}
                             </p>

                             <h5 className="font-bold text-gray-800 mb-3">{t.reductionStrat}</h5>
                             <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                 {result.reductionStrategies.map((tip, i) => (
                                     <div key={i} className="flex items-start bg-emerald-50 p-3 rounded-lg">
                                         <span className="text-emerald-500 font-bold mr-2 mt-1">✓</span>
                                         <span className="text-sm text-gray-700">{tip}</span>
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

const BreakdownBar: React.FC<{ label: string, value: number, total: number, color: string }> = ({ label, value, total, color }) => {
    const percentage = total > 0 ? (value / total) * 100 : 0;
    return (
        <div>
            <div className="flex justify-between text-sm mb-1">
                <span className="font-medium text-gray-700">{label}</span>
                <span className="text-gray-500">{value.toFixed(2)}t ({percentage.toFixed(0)}%)</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-2">
                <div className={`h-2 rounded-full ${color}`} style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};

export default CarbonFootprint;
