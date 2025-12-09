
import React, { useState } from 'react';
import { getMarketTrends } from '../services/geminiService';
import type { MarketTrendData, PricePoint } from '../types';
import ChartIcon from './icons/ChartIcon';
import { useLanguage } from '../contexts/LanguageContext';

const PriceChart: React.FC<{ data: PricePoint[] }> = ({ data }) => {
    if (!data || data.length === 0) return null;

    const maxPrice = Math.max(...data.map(d => d.price));
    const minPrice = Math.min(...data.map(d => d.price));
    const range = maxPrice - minPrice || 1;
    // ... logic same ...
    const points = data.map((d, i) => {
        const x = (i / (data.length - 1)) * 100;
        const y = 100 - ((d.price - minPrice) / range) * 80 - 10; 
        return `${x},${y}`;
    }).join(' ');

    return (
        <div className="w-full h-48 mt-4 relative">
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full overflow-visible">
                <line x1="0" y1="20" x2="100" y2="20" stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="2" />
                <line x1="0" y1="50" x2="100" y2="50" stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="2" />
                <line x1="0" y1="80" x2="100" y2="80" stroke="#e5e7eb" strokeWidth="0.5" strokeDasharray="2" />
                <polyline
                    fill="none"
                    stroke="#16a34a"
                    strokeWidth="2"
                    points={points}
                    vectorEffect="non-scaling-stroke"
                />
                {data.map((d, i) => {
                     const x = (i / (data.length - 1)) * 100;
                     const y = 100 - ((d.price - minPrice) / range) * 80 - 10;
                     return (
                         <circle key={i} cx={x} cy={y} r="1.5" fill="white" stroke="#16a34a" strokeWidth="0.5" />
                     );
                })}
            </svg>
            <div className="flex justify-between mt-2 text-xs text-gray-500">
                {data.map((d, i) => (
                    <div key={i} className="text-center">{d.month}</div>
                ))}
            </div>
        </div>
    );
};

const MarketTrends: React.FC = () => {
  const { t, language } = useLanguage();
  const [crop, setCrop] = useState<string>('');
  const [region, setRegion] = useState<string>('');
  const [data, setData] = useState<MarketTrendData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!crop || !region) {
      setError(language === 'hi' ? 'कृपया फसल और क्षेत्र दर्ज करें।' : 'Please enter both crop and region.');
      return;
    }
    setLoading(true);
    setError(null);
    setData(null);

    try {
      const result = await getMarketTrends(crop, region, language);
      const parsedData = JSON.parse(result);
      setData(parsedData);
    } catch (e) {
      setError(t.error);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                <ChartIcon className="w-10 h-10 mr-3 text-blue-600"/>{t.marketTitle}
            </h2>
            <p className="text-lg text-gray-600 mt-2">{t.marketDesc}</p>
        </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4 items-end">
          <div className="w-full">
            <label htmlFor="crop" className="block text-sm font-medium text-gray-700">{t.cropName}</label>
            <input
              type="text"
              id="crop"
              value={crop}
              onChange={e => setCrop(e.target.value)}
              placeholder="e.g., Wheat, Onion"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <div className="w-full">
            <label htmlFor="region" className="block text-sm font-medium text-gray-700">{t.region}</label>
            <input
              type="text"
              id="region"
              value={region}
              onChange={e => setRegion(e.target.value)}
              placeholder="e.g., Nashik, Punjab"
              className="mt-1 block w-full p-3 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
            />
          </div>
          <button type="submit" disabled={loading} className="w-full md:w-auto bg-green-600 text-white px-6 py-3 rounded-md font-semibold hover:bg-green-700 transition duration-300 disabled:bg-green-300 min-w-[120px]">
            {loading ? t.loading : t.checkRates}
          </button>
        </form>
      </div>
      
      {error && <div className="text-center p-4 bg-red-100 text-red-700 rounded-md">{error}</div>}

      {loading && (
        <div className="text-center p-12">
             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">{language === 'hi' ? 'मंडी भाव खोजे जा रहे हैं...' : 'Searching live mandi rates...'}</p>
        </div>
      )}

      {data && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
            {/* Main Price Card */}
            <div className="lg:col-span-2 bg-white rounded-lg shadow-md overflow-hidden">
                <div className="bg-green-50 p-6 border-b border-green-100 flex justify-between items-start">
                    <div>
                        <h3 className="text-2xl font-bold text-gray-800 flex items-center">
                            <span className="mr-2 text-3xl">{data.emoji}</span> {data.cropName}
                        </h3>
                        <p className="text-gray-500">{data.region}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">{language === 'hi' ? 'वर्तमान औसत मूल्य' : 'Current Average Price'}</p>
                        <h2 className="text-3xl font-bold text-green-700">{data.currentPrice}</h2>
                        <div className={`flex items-center justify-end mt-1 text-sm font-medium ${data.priceTrend === 'up' ? 'text-green-600' : data.priceTrend === 'down' ? 'text-red-500' : 'text-yellow-600'}`}>
                            {data.priceTrend === 'up' && <span className="mr-1">▲ {language === 'hi' ? 'ऊपर जा रहा है' : 'Trending Up'}</span>}
                            {data.priceTrend === 'down' && <span className="mr-1">▼ {language === 'hi' ? 'नीचे जा रहा है' : 'Trending Down'}</span>}
                            {data.priceTrend === 'stable' && <span className="mr-1">● {language === 'hi' ? 'स्थिर' : 'Stable'}</span>}
                        </div>
                    </div>
                </div>
                
                <div className="p-6">
                    <h4 className="font-semibold text-gray-700 mb-2">{language === 'hi' ? 'मूल्य रुझान (६ महीने)' : '6-Month Price Trend'}</h4>
                    <PriceChart data={data.priceHistory} />
                </div>
            </div>

            {/* Best Time to Sell Card */}
            <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-lg shadow-md p-6 border border-blue-100">
                <h3 className="text-lg font-bold text-blue-800 mb-2 flex items-center">
                    💡 {language === 'hi' ? 'बेचने की सलाह' : 'Selling Strategy'}
                </h3>
                <p className="text-blue-900 font-semibold text-xl mb-4">{data.bestTimeToSell}</p>
                
                {/* Confidence Meter */}
                <div className="mb-4">
                    <div className="flex justify-between text-xs text-blue-700 mb-1">
                        <span>{language === 'hi' ? 'भविष्यवाणी विश्वास' : 'Prediction Confidence'}</span>
                        <span className="font-bold">{data.predictionConfidence}%</span>
                    </div>
                    <div className="w-full bg-blue-200 rounded-full h-2">
                        <div 
                            className={`h-2 rounded-full ${data.predictionConfidence > 75 ? 'bg-green-500' : data.predictionConfidence > 50 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                            style={{ width: `${data.predictionConfidence}%` }}
                        ></div>
                    </div>
                </div>

                <p className="text-sm text-blue-700 leading-relaxed border-t border-blue-200 pt-3">{data.forecast}</p>
            </div>

            {/* Mandi Rates Table */}
            <div className="lg:col-span-3 bg-white rounded-lg shadow-md p-6">
                <h3 className="text-xl font-bold text-gray-800 mb-4">{language === 'hi' ? 'नवीनतम मंडी दरें' : 'Latest Mandi Rates'}</h3>
                <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                        <thead className="bg-gray-50">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{language === 'hi' ? 'मंडी' : 'Mandi'}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{language === 'hi' ? 'फसल' : 'Crop'}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{language === 'hi' ? 'वर्तमान दर' : 'Current Rate'}</th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">{language === 'hi' ? 'आवक' : 'Arrival Volume'}</th>
                            </tr>
                        </thead>
                        <tbody className="bg-white divide-y divide-gray-200">
                            {data.mandiRates.map((mandi, idx) => (
                                <tr key={idx} className="hover:bg-gray-50 transition">
                                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{mandi.mandiName}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 flex items-center">
                                        <span className="mr-2 text-lg">{data.emoji}</span> {data.cropName}
                                    </td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700 font-semibold">{mandi.rate}</td>
                                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                                        <span className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                                            mandi.arrivalVolume.toLowerCase().includes('high') ? 'bg-green-100 text-green-800' : 
                                            mandi.arrivalVolume.toLowerCase().includes('low') ? 'bg-red-100 text-red-800' : 'bg-yellow-100 text-yellow-800'
                                        }`}>
                                            {mandi.arrivalVolume}
                                        </span>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>

             {/* Source Verification */}
            {data.sources && data.sources.length > 0 && (
                <div className="lg:col-span-3 bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <h4 className="text-sm font-bold text-gray-600 mb-2">{language === 'hi' ? 'डेटा स्रोत' : 'Source Verification'}</h4>
                    <ul className="text-xs text-blue-600 space-y-1">
                        {data.sources.map((source, idx) => (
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

export default MarketTrends;
