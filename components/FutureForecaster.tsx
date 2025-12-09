
import React, { useState } from 'react';
import { predictFarmFuture } from '../services/geminiService';
import type { FarmFutureReport } from '../types';
import { INDIAN_STATES } from '../constants';
import CrystalBallIcon from './icons/CrystalBallIcon';
import ChartIcon from './icons/ChartIcon';
import LeafIcon from './icons/LeafIcon';
import WaterIcon from './icons/WaterIcon';
import MoneyIcon from './icons/MoneyIcon';
import { useLanguage } from '../contexts/LanguageContext';

const TrendChart: React.FC<{ data: number[], color: string, label: string, min?: number, max?: number, langLabel: string }> = ({ data, color, label, min = 0, max = 100, langLabel }) => {
    const range = max - min;
    const points = data.map((val, i) => {
        const x = (i / (data.length - 1)) * 100;
        const normalizedVal = Math.max(min, Math.min(max, val));
        const y = 100 - ((normalizedVal - min) / range) * 100;
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="w-full">
            <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span className="font-bold" style={{ color }}>{label}</span>
                <span>{langLabel}</span>
            </div>
            <div className="h-20 w-full bg-gray-50 rounded relative overflow-hidden border border-gray-100">
                 <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                    <polyline
                        fill="none"
                        stroke={color}
                        strokeWidth="3"
                        points={points}
                        vectorEffect="non-scaling-stroke"
                    />
                    {data.map((val, i) => {
                         const x = (i / (data.length - 1)) * 100;
                         const normalizedVal = Math.max(min, Math.min(max, val));
                         const y = 100 - ((normalizedVal - min) / range) * 100;
                         return (
                             <circle key={i} cx={x} cy={y} r="2" fill="white" stroke={color} strokeWidth="1" />
                         );
                    })}
                </svg>
            </div>
        </div>
    );
};

const FutureForecaster: React.FC = () => {
    const { t, language } = useLanguage();
    const [crop, setCrop] = useState('');
    const [state, setState] = useState('Maharashtra');
    const [soilType, setSoilType] = useState(t.soilTypes[0]);
    const [landSize, setLandSize] = useState('5');
    
    const [report, setReport] = useState<FarmFutureReport | null>(null);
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
        setReport(null);

        try {
            const result = await predictFarmFuture(crop, soilType, landSize, state, language);
            const cleanJson = result.replace(/```json/g, '').replace(/```/g, '').trim();
            setReport(JSON.parse(cleanJson));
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
                <h2 className="text-3xl md:text-4xl font-bold text-indigo-900 flex items-center justify-center">
                    <CrystalBallIcon className="w-10 h-10 mr-3 text-indigo-600"/>
                    {t.futureTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.futureDesc}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow-xl border border-indigo-100 mb-8">
                <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6 items-end">
                    <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                        <input 
                            list="crop-list"
                            value={crop}
                            onChange={e => setCrop(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                            placeholder="Main Crop"
                        />
                         <datalist id="crop-list">
                            {t.popularVegetables.map(v => <option key={v} value={v.split('(')[0].trim()}>{v}</option>)}
                            {t.kharifCrops.map(c => <option key={`k-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                            {t.rabiCrops.map(c => <option key={`r-${c}`} value={c.split('(')[0].trim()}>{c}</option>)}
                        </datalist>
                    </div>

                    <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                        <select 
                            value={state}
                            onChange={e => setState(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        >
                             {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                    <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{language === 'hi' ? 'मिट्टी का प्रकार' : 'Soil Type'}</label>
                        <select 
                            value={soilType}
                            onChange={e => setSoilType(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        >
                            {t.soilTypes.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                    </div>

                     <div className="lg:col-span-1">
                        <label className="block text-sm font-medium text-gray-700 mb-1">{t.landSize}</label>
                        <input 
                            type="number"
                            step="0.1"
                            value={landSize}
                            onChange={e => setLandSize(e.target.value)}
                            className="w-full p-3 border border-gray-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
                        />
                    </div>

                    <div className="lg:col-span-1">
                        <button 
                            type="submit" 
                            disabled={loading}
                            className="w-full bg-indigo-600 text-white px-4 py-3 rounded-md font-bold hover:bg-indigo-700 transition disabled:bg-indigo-300 shadow-md flex items-center justify-center"
                        >
                            {loading ? t.analyzing : t.predictFuture}
                        </button>
                    </div>
                </form>
            </div>
            
            {error && <div className="p-4 bg-red-100 text-red-700 rounded-md text-center">{error}</div>}

            {loading && (
                <div className="text-center p-12">
                     <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">{language === 'hi' ? 'अगले 5 वर्षों के लिए जलवायु मॉडल और बाजार के रुझान का अनुकरण...' : 'Simulating climate models and market trends for the next 5 years...'}</p>
                </div>
            )}

            {report && (
                <div className="animate-fade-in space-y-8">
                    
                    {/* Overall Analysis Card */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        <div className={`p-6 rounded-lg shadow-lg text-white ${
                            report.overallTrend === 'improving' ? 'bg-gradient-to-br from-green-500 to-emerald-700' :
                            report.overallTrend === 'declining' ? 'bg-gradient-to-br from-red-500 to-red-700' :
                            'bg-gradient-to-br from-yellow-500 to-orange-600'
                        }`}>
                            <h3 className="text-lg font-bold opacity-90 uppercase tracking-wider mb-2">{t.overallOutlook}</h3>
                            <p className="text-4xl font-extrabold capitalize mb-2">{report.overallTrend}</p>
                            <p className="text-sm opacity-80 border-t border-white/30 pt-2 mt-2">{language === 'hi' ? 'वर्तमान प्रथाओं पर आधारित' : 'Based on current practices'}</p>
                        </div>
                        
                        <div className="col-span-1 md:col-span-2 bg-white p-6 rounded-lg shadow-md border-l-4 border-indigo-500">
                             <h3 className="font-bold text-gray-800 mb-2 flex items-center">
                                 <ChartIcon className="w-5 h-5 mr-2 text-indigo-600"/> {t.riskAnalysis}
                             </h3>
                             <p className="text-gray-600 leading-relaxed">{report.riskAnalysis}</p>
                        </div>
                    </div>

                    {/* Charts Section */}
                    <div className="bg-white p-6 rounded-lg shadow-md">
                        <h4 className="font-bold text-gray-800 mb-6 text-lg">{t.keyTrends}</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                            <TrendChart 
                                label={t.soilHealth} 
                                color="#16a34a" 
                                langLabel={language === 'hi' ? '5 साल का रुझान' : '5-Year Trend'}
                                data={report.predictions.map(p => p.soilHealth)} 
                            />
                            <TrendChart 
                                label={language === 'hi' ? 'जल स्तर' : 'Water Level'} 
                                color="#2563eb" 
                                langLabel={language === 'hi' ? '5 साल का रुझान' : '5-Year Trend'}
                                data={report.predictions.map(p => p.waterLevel)} 
                            />
                            <TrendChart 
                                label={t.profitCalc} 
                                color="#d97706" 
                                min={-50} max={50}
                                langLabel={language === 'hi' ? '5 साल का रुझान' : '5-Year Trend'}
                                data={report.predictions.map(p => p.profitMargin)} 
                            />
                        </div>
                    </div>

                    {/* Yearly Breakdown Timeline */}
                    <div className="space-y-4">
                        <h4 className="font-bold text-gray-800 text-xl pl-2">{t.yearlyForecast}</h4>
                        {report.predictions.map((pred, idx) => (
                            <div key={idx} className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col md:flex-row">
                                <div className="bg-indigo-50 p-4 flex flex-col justify-center items-center min-w-[120px] border-r border-indigo-100">
                                    <span className="text-xs font-bold text-indigo-500 uppercase">{language === 'hi' ? 'वर्ष' : 'Year'}</span>
                                    <span className="text-4xl font-extrabold text-indigo-700">{pred.year}</span>
                                    <div className="mt-2 text-xs bg-indigo-200 text-indigo-800 px-2 py-1 rounded-full">
                                        {t.successRate}: {pred.successRate}%
                                    </div>
                                </div>
                                <div className="p-4 flex-grow grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div>
                                        <p className="font-medium text-gray-800 mb-1">{pred.summary}</p>
                                        <div className="flex space-x-4 text-sm text-gray-600 mt-2">
                                            <span className="flex items-center"><LeafIcon className="w-3 h-3 mr-1 text-green-500"/> {language === 'hi' ? 'मिट्टी' : 'Soil'}: {pred.soilHealth}</span>
                                            <span className="flex items-center"><WaterIcon className="w-3 h-3 mr-1 text-blue-500"/> {language === 'hi' ? 'पानी' : 'Water'}: {pred.waterLevel}</span>
                                            <span className="flex items-center"><MoneyIcon className="w-3 h-3 mr-1 text-yellow-600"/> {t.profitCalc}: {pred.profitMargin > 0 ? '+' : ''}{pred.profitMargin}%</span>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs font-bold text-gray-500 uppercase mb-2">{t.recommendations}</p>
                                        <div className="flex flex-wrap gap-2">
                                            {pred.recommendedCrops.map((c, i) => (
                                                <span key={i} className="bg-green-100 text-green-800 px-2 py-1 rounded text-sm font-medium border border-green-200">
                                                    {c}
                                                </span>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Strategic Advice */}
                    <div className="bg-gradient-to-r from-indigo-600 to-purple-700 text-white p-8 rounded-lg shadow-lg">
                        <h4 className="font-bold text-2xl mb-4 flex items-center">
                            🚀 {t.stratRoadmap}
                        </h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {report.strategicAdvice.map((advice, i) => (
                                <div key={i} className="flex items-start bg-white/10 p-4 rounded-lg backdrop-blur-sm">
                                    <span className="bg-white text-indigo-600 font-bold rounded-full w-6 h-6 flex items-center justify-center mr-3 mt-0.5 text-sm flex-shrink-0">
                                        {i+1}
                                    </span>
                                    <p className="leading-relaxed">{advice}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                </div>
            )}
        </div>
    );
};

export default FutureForecaster;
