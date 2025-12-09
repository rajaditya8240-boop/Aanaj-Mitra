
import React, { useState } from 'react';
import { calculateCropProfit } from '../services/geminiService';
import type { CostProfitAnalysis } from '../types';
import { INDIAN_STATES, POPULAR_VEGETABLES, POPULAR_FRUITS, KHARIF_CROPS, RABI_CROPS, ZAID_CROPS } from '../constants';
import CalculatorIcon from './icons/CalculatorIcon';
import MoneyIcon from './icons/MoneyIcon';
import ChartIcon from './icons/ChartIcon';
import { useLanguage } from '../contexts/LanguageContext';

const ProfitCalculator: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [state, setState] = useState('Maharashtra');
    const [landSize, setLandSize] = useState('1');
    
    const [analysis, setAnalysis] = useState<CostProfitAnalysis | null>(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!crop) {
            setError(language === 'hi' ? "कृपया फसल का नाम दर्ज करें।" : "Please enter a crop name.");
            return;
        }

        setLoading(true);
        setError(null);
        setAnalysis(null);

        try {
            const result = await calculateCropProfit(crop, parseFloat(landSize), state, language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(cleanJson);
            setAnalysis(parsedData);
        } catch (e: any) {
            console.error(e);
            setError(language === 'hi' ? "विश्लेषण उत्पन्न करने में विफल। कृपया पुन: प्रयास करें।" : "Failed to generate profit analysis. Please try again.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
             <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                    <CalculatorIcon className="w-10 h-10 mr-3 text-emerald-600"/>
                    {t.profitCalc}
                </h2>
                <p className="text-lg text-gray-600 mt-2">
                    {language === 'hi' ? 'अपनी फसलों के लिए लागत, आरओआई और संभावित लाभ का अनुमान लगाएं।' : 'Estimate costs, ROI, and potential profit for your crops.'}
                </p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-md mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-end">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                        <input 
                            list="crop-list"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                            placeholder="e.g. Cotton, Wheat"
                        />
                         <datalist id="crop-list">
                            {POPULAR_VEGETABLES.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                            {POPULAR_FRUITS.map(f => <option key={f} value={f.split('(')[0].trim()}>{f}</option>)}
                            {KHARIF_CROPS.map(c => <option key={`k-${c}`} value={c.split('(')[0].trim()}>{c} (Kharif)</option>)}
                            {RABI_CROPS.map(c => <option key={`r-${c}`} value={c.split('(')[0].trim()}>{c} (Rabi)</option>)}
                            {ZAID_CROPS.map(c => <option key={`z-${c}`} value={c.split('(')[0].trim()}>{c} (Zaid)</option>)}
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
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-emerald-500 focus:border-emerald-500"
                        />
                    </div>

                    <div className="md:col-span-3 text-center">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="bg-emerald-600 text-white px-8 py-3 rounded-md font-bold hover:bg-emerald-700 transition disabled:bg-emerald-300 shadow-sm"
                        >
                            {loading ? t.analyzing : t.calculate}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">
                        {language === 'hi' ? 'वास्तविक समय के बाजार दरों और इनपुट लागत की जांच हो रही है...' : 'Checking Real-Time Market Rates & Input Costs...'}
                    </p>
                </div>
            )}

            {analysis && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Real-time Badge */}
                    <div className="flex justify-end">
                        {analysis.isEstimate ? (
                            <span className="bg-yellow-100 text-yellow-800 text-xs font-bold px-3 py-1 rounded-full flex items-center border border-yellow-200">
                                {language === 'hi' ? 'एआई अनुमानित डेटा' : 'AI Estimated Data'}
                            </span>
                        ) : (
                            <span className="bg-blue-100 text-blue-800 text-xs font-bold px-3 py-1 rounded-full flex items-center border border-blue-200">
                                <span className="w-2 h-2 bg-blue-600 rounded-full mr-2 animate-pulse"></span>
                                {language === 'hi' ? 'लाइव मार्केट डेटा' : 'Live Market Data'}
                            </span>
                        )}
                    </div>

                    {/* Hero Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className="bg-gradient-to-br from-green-500 to-green-600 text-white p-6 rounded-lg shadow-lg transform hover:-translate-y-1 transition">
                            <h3 className="text-lg font-medium opacity-90 mb-1">
                                {language === 'hi' ? 'शुद्ध लाभ अनुमान' : 'Net Profit Projection'}
                            </h3>
                            <p className="text-4xl font-bold">₹{analysis.netProfit.toLocaleString()}</p>
                            <p className="text-sm mt-2 bg-white/20 inline-block px-2 py-0.5 rounded">
                                {language === 'hi' ? `${analysis.landSize} एकड़ के लिए` : `For ${analysis.landSize} acres`}
                            </p>
                        </div>
                         <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-emerald-500">
                            <h3 className="text-gray-500 font-medium uppercase text-xs mb-1">
                                {language === 'hi' ? 'अपेक्षित आरओआई' : 'Expected ROI'}
                            </h3>
                            <p className="text-3xl font-bold text-emerald-600">{analysis.roi}</p>
                            <p className="text-sm text-gray-500 mt-1">
                                {language === 'hi' ? 'निवेश पर वापसी' : 'Return on Investment'}
                            </p>
                        </div>
                        <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-blue-500">
                            <h3 className="text-gray-500 font-medium uppercase text-xs mb-1">
                                {language === 'hi' ? 'सकल आय' : 'Gross Income'}
                            </h3>
                            <p className="text-3xl font-bold text-blue-600">₹{analysis.grossIncome.toLocaleString()}</p>
                            <p className="text-sm text-gray-500 mt-1">
                                {language === 'hi' ? 'उपज × बाजार दर' : 'Yield × Market Rate'}
                            </p>
                        </div>
                    </div>

                    {/* Cost Breakdown Grid */}
                    <div className="bg-white p-8 rounded-lg shadow-lg">
                        <div className="flex items-center justify-between mb-6">
                            <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                                <MoneyIcon className="w-6 h-6 mr-2 text-red-500"/> 
                                {language === 'hi' ? 'खेती की लागत का विवरण' : 'Cost of Cultivation Breakdown'}
                            </h3>
                            <span className="text-xl font-bold text-red-600">Total: ₹{analysis.totalCost.toLocaleString()}</span>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            <CostItem label={language === 'hi' ? "🌱 बीज" : "🌱 Seeds"} value={analysis.breakdown.seedCost} total={analysis.totalCost} color="bg-green-100 text-green-800" />
                            <CostItem label={language === 'hi' ? "🧴 उर्वरक" : "🧴 Fertilizers"} value={analysis.breakdown.fertilizerCost} total={analysis.totalCost} color="bg-blue-100 text-blue-800" />
                            <CostItem label={language === 'hi' ? "☣️ कीटनाशक" : "☣️ Pesticides"} value={analysis.breakdown.pesticideCost} total={analysis.totalCost} color="bg-red-100 text-red-800" />
                            <CostItem label={language === 'hi' ? "💧 पानी और बिजली" : "💧 Water & Power"} value={analysis.breakdown.waterCost} total={analysis.totalCost} color="bg-cyan-100 text-cyan-800" />
                            <CostItem label={language === 'hi' ? "👨‍🌾 श्रम" : "👨‍🌾 Labor"} value={analysis.breakdown.laborCost} total={analysis.totalCost} color="bg-orange-100 text-orange-800" />
                            <CostItem label={language === 'hi' ? "🚜 मशीनरी" : "🚜 Machinery"} value={analysis.breakdown.machineryCost} total={analysis.totalCost} color="bg-gray-100 text-gray-800" />
                        </div>
                        
                        <div className="mt-6 pt-6 border-t border-gray-100 flex justify-end">
                            <p className="text-gray-500 text-sm">
                                {language === 'hi' ? 'विविध लागत' : 'Misc Costs'}: ₹{analysis.breakdown.miscCost.toLocaleString()}
                            </p>
                        </div>
                    </div>

                    {/* Yield & Insights */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                         <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
                            <h4 className="font-bold text-blue-800 mb-4 flex items-center">
                                <ChartIcon className="w-5 h-5 mr-2"/> 
                                {language === 'hi' ? 'बाजार धारणाएं' : 'Market Assumptions'}
                            </h4>
                            <div className="space-y-4">
                                <div className="flex justify-between items-center bg-white p-3 rounded">
                                    <span className="text-gray-600">{language === 'hi' ? 'अनुमानित उपज' : 'Est. Yield'}</span>
                                    <span className="font-bold text-gray-800">{analysis.expectedYield}</span>
                                </div>
                                <div className="flex justify-between items-center bg-white p-3 rounded">
                                    <span className="text-gray-600">{language === 'hi' ? 'बाजार दर' : 'Market Rate'}</span>
                                    <span className="font-bold text-gray-800">{analysis.marketRate}</span>
                                </div>
                            </div>
                        </div>

                         <div className="bg-yellow-50 p-6 rounded-lg border border-yellow-200">
                            <h4 className="font-bold text-yellow-800 mb-2">
                                {language === 'hi' ? 'वित्तीय अंतर्दृष्टि और भविष्य के रुझान' : 'Financial Insights & Future Trends'}
                            </h4>
                            <ul className="list-disc ml-5 space-y-2 text-yellow-900 text-sm">
                                {analysis.insights.map((insight, i) => (
                                    <li key={i}>{insight}</li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Sources Section */}
                    {analysis.sources && analysis.sources.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                            <h4 className="text-sm font-bold text-gray-600 mb-2">{language === 'hi' ? 'डेटा स्रोत (वास्तविक समय सत्यापन)' : 'Data Sources (Real-time Verification)'}</h4>
                            <ul className="text-xs text-blue-600 space-y-1">
                                {analysis.sources.map((source, idx) => (
                                    <li key={idx}>
                                        <a href={source.uri} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center">
                                            <span className="mr-1">🔗</span> {source.title}
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};

const CostItem: React.FC<{ label: string, value: number, total: number, color: string }> = ({ label, value, total, color }) => {
    const percentage = total > 0 ? Math.round((value / total) * 100) : 0;
    return (
        <div className="bg-gray-50 p-4 rounded-lg relative overflow-hidden">
            <div className="flex justify-between items-start mb-2 relative z-10">
                <span className="font-medium text-gray-700">{label}</span>
                <span className={`text-xs font-bold px-2 py-1 rounded-full ${color}`}>{percentage}%</span>
            </div>
            <p className="text-xl font-bold text-gray-800 relative z-10">₹{value.toLocaleString()}</p>
            {/* Progress Bar Background */}
            <div className="absolute bottom-0 left-0 h-1 bg-gray-200 w-full">
                <div className="h-full bg-gray-400 opacity-50" style={{ width: `${percentage}%` }}></div>
            </div>
        </div>
    );
};

export default ProfitCalculator;
