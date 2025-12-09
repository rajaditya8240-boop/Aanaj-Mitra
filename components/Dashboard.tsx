
import React, { useState, useEffect } from 'react';
import { INDIAN_STATES } from '../constants';
import { getWeatherForecast, getLocationFromCoordinates } from '../services/geminiService';
import type { View, WeatherForecast } from '../types';
import { useLanguage } from '../contexts/LanguageContext';
import LeafIcon from './icons/LeafIcon';
import BugIcon from './icons/BugIcon';
import ChartIcon from './icons/ChartIcon';
import CloudIcon from './icons/CloudIcon';
import BotIcon from './icons/BotIcon';
import BeakerIcon from './icons/BeakerIcon';
import AlertIcon from './icons/AlertIcon';
import SunIcon from './icons/SunIcon';
import RainIcon from './icons/RainIcon';
import FertilizerIcon from './icons/FertilizerIcon';
import CarrotIcon from './icons/CarrotIcon';
import AppleIcon from './icons/AppleIcon';
import CycleIcon from './icons/CycleIcon';
import CalculatorIcon from './icons/CalculatorIcon';
import YieldIcon from './icons/YieldIcon';
import SeedIcon from './icons/SeedIcon';
import WaterIcon from './icons/WaterIcon';
import WarningIcon from './icons/WarningIcon';
import MapIcon from './icons/MapIcon';
import SirenIcon from './icons/SirenIcon';
import CarbonIcon from './icons/CarbonIcon';
import CrystalBallIcon from './icons/CrystalBallIcon';
import ShopIcon from './icons/ShopIcon';
import LocationIcon from './icons/LocationIcon';
import MessageIcon from './icons/MessageIcon';
import StoreLocatorIcon from './icons/StoreLocatorIcon';
import TractorIcon from './icons/TractorIcon';

interface DashboardProps {
    setActiveView: (view: View) => void;
}

const RainAnimationStyles = () => (
    <style>{`
        @keyframes rain-fall {
            0% { transform: translateY(-10px); opacity: 0; }
            20% { opacity: 0.8; }
            100% { transform: translateY(80px); opacity: 0; }
        }
    `}</style>
);

const FeatureCard: React.FC<{ title: string; description: string; icon: React.ReactNode; onClick: () => void; colorClass: string }> = ({ title, description, icon, onClick, colorClass }) => (
    <div
        onClick={onClick}
        className="bg-white p-4 rounded-lg shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer flex flex-col items-center text-center transform hover:-translate-y-1 h-full border border-gray-100"
    >
        <div className={`p-3 rounded-full mb-3 ${colorClass} bg-opacity-20`}>
            {icon}
        </div>
        <h3 className="text-lg font-semibold text-green-800 mb-1">{title}</h3>
        <p className="text-xs text-gray-500 leading-snug">{description}</p>
    </div>
);

const WeatherIconDisplay: React.FC<{ type: string, className?: string }> = ({ type, className }) => {
    const style = className || "w-8 h-8";
    switch(type) {
        case 'sunny': return <SunIcon className={`${style} text-orange-500`} />;
        case 'rain': return <RainIcon className={`${style} text-blue-500`} />;
        case 'storm': return <CloudIcon className={`${style} text-gray-700`} />;
        case 'cloudy': 
        default: return <CloudIcon className={`${style} text-gray-500`} />;
    }
};

const WeatherCard: React.FC<{ day: WeatherForecast }> = ({ day }) => {
    const isRainy = day.icon === 'rain' || day.icon === 'storm';

    return (
        <div className="relative overflow-hidden bg-white/80 backdrop-blur-sm p-3 rounded-lg shadow-md flex flex-col items-center text-center hover:bg-white transition duration-200">
            {/* Rain Animation Layer */}
            {isRainy && (
                <div className="absolute inset-0 pointer-events-none z-0">
                     {[...Array(6)].map((_, i) => (
                        <div
                            key={i}
                            className="absolute bg-blue-400 w-0.5 h-3 rounded-full opacity-60"
                            style={{
                                left: `${15 + i * 14}%`,
                                top: '-10px',
                                animation: `rain-fall 0.8s linear infinite`,
                                animationDelay: `${i * 0.15}s`
                            }}
                        />
                    ))}
                </div>
            )}

            <div className="relative z-10 w-full flex flex-col items-center">
                <h4 className="font-bold text-md text-gray-800">{day.day}</h4>
                <div className="my-2">
                    <WeatherIconDisplay type={day.icon} />
                </div>
                <p className="text-sm font-medium text-gray-700">{day.condition}</p>
                
                <div className="flex items-center space-x-1 mt-1">
                    <span className="text-red-500 font-semibold">{day.maxTemp}</span>
                    <span className="text-gray-400">/</span>
                    <span className="text-blue-500 font-semibold">{day.minTemp}</span>
                </div>
                
                <div className="w-full mt-2 pt-2 border-t border-gray-200 grid grid-cols-2 gap-1 text-xs text-gray-500">
                    <div className="flex flex-col">
                        <span>💧</span>
                        <span className="font-medium text-gray-700">{day.rainChance}</span>
                    </div>
                    <div className="flex flex-col">
                        <span>💨</span>
                        <span className="font-medium text-gray-700">{day.windSpeed}</span>
                    </div>
                </div>
            </div>
        </div>
    );
};


const Dashboard: React.FC<DashboardProps> = ({ setActiveView }) => {
    const { t, language } = useLanguage();
    const [selectedState, setSelectedState] = useState<string>('Maharashtra');
    const [selectedCity, setSelectedCity] = useState<string>('Mumbai');
    const [cities, setCities] = useState<string[]>(INDIAN_STATES['Maharashtra']);
    
    const [forecast, setForecast] = useState<WeatherForecast[]>([]);
    const [alerts, setAlerts] = useState<string[]>([]);
    
    const [loading, setLoading] = useState<boolean>(false);
    const [locating, setLocating] = useState<boolean>(false);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setCities(INDIAN_STATES[selectedState] || []);
        // When state changes manually, set city to first one, but if detecting, we set city separately
        if (!locating) {
             setSelectedCity(INDIAN_STATES[selectedState]?.[0] || '');
        }
    }, [selectedState, locating]);

    const handleFetchWeather = async () => {
        if (!selectedCity) return;
        setLoading(true);
        setError(null);
        setForecast([]);
        setAlerts([]);

        try {
            const result = await getWeatherForecast(selectedCity, selectedState, language);
            const cleanText = result.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(cleanText);

            if (parsedData.forecast && Array.isArray(parsedData.forecast)) {
                setForecast(parsedData.forecast);
                setAlerts(parsedData.alerts || []);
            } else if (Array.isArray(parsedData)) {
                 setForecast(parsedData);
            }
        } catch (e) {
            setError(language === 'hi' ? 'मौसम पूर्वानुमान लाने में विफल। कृपया पुन: प्रयास करें।' : 'Failed to fetch weather forecast. Please try again.');
            console.error(e);
        } finally {
            setLoading(false);
        }
    };
    
    const handleDetectLocation = () => {
        if (!navigator.geolocation) {
            setError(t.locationError);
            return;
        }
        setLocating(true);
        setError(null);
        
        navigator.geolocation.getCurrentPosition(
            async (position) => {
                try {
                    const { latitude, longitude } = position.coords;
                    const locationData = await getLocationFromCoordinates(latitude, longitude);
                    
                    if (locationData && locationData.state && locationData.district) {
                         // Check if state matches our list
                         const stateKey = Object.keys(INDIAN_STATES).find(s => s.toLowerCase() === locationData.state.toLowerCase());
                         
                         if (stateKey) {
                             setSelectedState(stateKey);
                             // Wait for state update to propagate? In React we set state.
                             // We need to ensure city is in the list or just use it.
                             // For simplicity, we update state and let useEffect update cities list, 
                             // then we try to match city or just use the detected name if it's generic.
                             
                             // Small delay to allow cities to update or just force it
                             setTimeout(() => {
                                 const districtList = INDIAN_STATES[stateKey];
                                 const matchedCity = districtList.find(d => d.toLowerCase() === locationData.district.toLowerCase());
                                 setSelectedCity(matchedCity || locationData.district);
                             }, 100);
                         } else {
                             setError(t.locationError);
                         }
                    } else {
                        setError(t.locationError);
                    }
                } catch (e) {
                    setError(t.locationError);
                } finally {
                    setLocating(false);
                }
            },
            (err) => {
                console.error(err);
                setError(t.locationError);
                setLocating(false);
            }
        );
    };
    
    // Initial fetch
    useEffect(() => {
        if (!locating && selectedCity) {
            handleFetchWeather();
        }
         // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [selectedCity]);


    return (
        <div className="space-y-4">
            <RainAnimationStyles />
            <div className="text-center pb-2">
                <h2 className="text-2xl md:text-3xl font-bold text-green-800">{t.welcome}</h2>
                <p className="text-sm md:text-base text-gray-600">{t.welcomeSub}</p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-6 gap-3 md:gap-4">
                 <FeatureCard 
                    title={t.shopLocatorTitle}
                    description={language === 'hi' ? "बीज और खाद खरीदें" : "Find Agri Shops"}
                    icon={<StoreLocatorIcon className="w-6 h-6 text-red-600"/>} 
                    onClick={() => setActiveView('shop-locator')}
                    colorClass="bg-red-200"
                />
                 <FeatureCard 
                    title={t.farmGuideTitle}
                    description={language === 'hi' ? "उपकरण और तैयारी" : "Tools & Prep"}
                    icon={<TractorIcon className="w-6 h-6 text-amber-600"/>} 
                    onClick={() => setActiveView('farm-guide')}
                    colorClass="bg-amber-100"
                />
                 <FeatureCard 
                    title={t.mandiConnect}
                    description={language === 'hi' ? "बेचें और तुलना करें" : "Sell & Compare"}
                    icon={<ShopIcon className="w-6 h-6 text-orange-600"/>} 
                    onClick={() => setActiveView('farmer-market')}
                    colorClass="bg-orange-200"
                />
                 <FeatureCard 
                    title={t.mannKiBaat}
                    description={language === 'hi' ? "अपने विचार साझा करें" : "Share Feedback"}
                    icon={<MessageIcon className="w-6 h-6 text-orange-600"/>} 
                    onClick={() => setActiveView('mann-ki-baat')}
                    colorClass="bg-orange-200"
                />
                <FeatureCard 
                    title={t.disasterMode}
                    description={language === 'hi' ? "आपातकालीन मदद" : "Urgent Help"}
                    icon={<SirenIcon className="w-6 h-6 text-red-600"/>} 
                    onClick={() => setActiveView('disaster-management')}
                    colorClass="bg-red-200"
                />
                 <FeatureCard 
                    title={t.futureFarm}
                    description="5-Year Forecast" 
                    icon={<CrystalBallIcon className="w-6 h-6 text-indigo-600"/>} 
                    onClick={() => setActiveView('future-forecaster')}
                    colorClass="bg-indigo-100"
                />
                 <FeatureCard 
                    title={t.carbonFootprint}
                    description="Eco Calculator" 
                    icon={<CarbonIcon className="w-6 h-6 text-emerald-600"/>} 
                    onClick={() => setActiveView('carbon-footprint')}
                    colorClass="bg-emerald-100"
                />
                <FeatureCard 
                    title={t.vegPlan}
                    description="Horticulture" 
                    icon={<CarrotIcon className="w-6 h-6 text-orange-500"/>} 
                    onClick={() => setActiveView('vegetable-dashboard')}
                    colorClass="bg-orange-100"
                />
                 <FeatureCard 
                    title={t.fruitPlan}
                    description="Orchards" 
                    icon={<AppleIcon className="w-6 h-6 text-red-500"/>} 
                    onClick={() => setActiveView('fruit-dashboard')}
                    colorClass="bg-red-100"
                />
                <FeatureCard 
                    title={t.climateZone}
                    description="Identify Zone" 
                    icon={<MapIcon className="w-6 h-6 text-teal-600"/>} 
                    onClick={() => setActiveView('climate-classifier')}
                    colorClass="bg-teal-100"
                />
                <FeatureCard 
                    title={t.irrigation}
                    description="Water Schedule" 
                    icon={<WaterIcon className="w-6 h-6 text-blue-500"/>} 
                    onClick={() => setActiveView('irrigation-planner')}
                    colorClass="bg-blue-100"
                />
                 <FeatureCard 
                    title={t.seeds}
                    description="Hybrid/Desi" 
                    icon={<SeedIcon className="w-6 h-6 text-purple-600"/>} 
                    onClick={() => setActiveView('seed-selector')}
                    colorClass="bg-purple-100"
                />
                <FeatureCard 
                    title={t.profitCalc}
                    description="ROI & Costs" 
                    icon={<CalculatorIcon className="w-6 h-6 text-emerald-600"/>} 
                    onClick={() => setActiveView('profit-calculator')}
                    colorClass="bg-emerald-100"
                />
                <FeatureCard 
                    title={t.yieldPred}
                    description="Prediction" 
                    icon={<YieldIcon className="w-6 h-6 text-yellow-600"/>} 
                    onClick={() => setActiveView('yield-predictor')}
                    colorClass="bg-yellow-100"
                />
                 <FeatureCard 
                    title={t.toxicity}
                    description="Safety Level" 
                    icon={<WarningIcon className="w-6 h-6 text-red-600"/>} 
                    onClick={() => setActiveView('fertilizer-toxicity')}
                    colorClass="bg-red-100"
                />
                <FeatureCard 
                    title={t.rotation}
                    description="Sustainable" 
                    icon={<CycleIcon className="w-6 h-6 text-emerald-600"/>} 
                    onClick={() => setActiveView('crop-rotation')}
                    colorClass="bg-emerald-200"
                />
                 <FeatureCard 
                    title={t.fertilizers}
                    description="Plan Dose" 
                    icon={<FertilizerIcon className="w-6 h-6 text-emerald-600"/>} 
                    onClick={() => setActiveView('fertilizer-planner')}
                    colorClass="bg-emerald-200"
                />
                 <FeatureCard 
                    title={t.soilTest}
                    description="Analysis" 
                    icon={<BeakerIcon className="w-6 h-6 text-amber-600"/>} 
                    onClick={() => setActiveView('soil-testing')}
                    colorClass="bg-amber-200"
                />
                <FeatureCard 
                    title={t.cropPlanner}
                    description="Suggestions" 
                    icon={<LeafIcon className="w-6 h-6 text-green-600"/>} 
                    onClick={() => setActiveView('planner')}
                    colorClass="bg-green-200"
                />
                <FeatureCard 
                    title={t.pestDetect}
                    description="AI Scan" 
                    icon={<BugIcon className="w-6 h-6 text-red-500"/>} 
                    onClick={() => setActiveView('pest-detector')}
                    colorClass="bg-red-200"
                />
                <FeatureCard 
                    title={t.marketTrends}
                    description="Live Rates" 
                    icon={<ChartIcon className="w-6 h-6 text-blue-500"/>} 
                    onClick={() => setActiveView('market-trends')}
                    colorClass="bg-blue-200"
                />
                 <FeatureCard 
                    title={t.krishiBot}
                    description="AI Chat" 
                    icon={<BotIcon className="w-6 h-6 text-purple-600"/>} 
                    onClick={() => setActiveView('chatbot')}
                    colorClass="bg-purple-200"
                />
            </div>

            {/* Weather Section */}
            <div className="bg-gradient-to-br from-green-50 to-blue-50 p-4 rounded-lg shadow-md border border-green-100 mt-4">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-4">
                    <h3 className="text-xl font-semibold text-green-800 flex items-center mb-2 md:mb-0">
                        <CloudIcon className="w-6 h-6 mr-2 text-blue-500"/> 
                        {language === 'hi' ? 'कृषि मौसम पूर्वानुमान' : 'Agro-Weather Forecast'}
                    </h3>
                    
                    <div className="flex flex-wrap gap-2 items-center w-full md:w-auto text-sm">
                        
                        <button 
                            onClick={handleDetectLocation}
                            disabled={locating}
                            className="flex items-center text-blue-600 bg-blue-50 border border-blue-200 px-3 py-1.5 rounded-md hover:bg-blue-100 transition whitespace-nowrap"
                            title={t.detectLocation}
                        >
                            <LocationIcon className={`w-4 h-4 mr-1 ${locating ? 'animate-bounce' : ''}`} />
                            {locating ? t.detecting : t.detectLocation}
                        </button>

                        <select 
                            value={selectedState} 
                            onChange={e => setSelectedState(e.target.value)} 
                            className="flex-grow md:flex-grow-0 p-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        >
                            {Object.keys(INDIAN_STATES).map(state => <option key={state} value={state}>{state}</option>)}
                        </select>
                        <select 
                            value={selectedCity} 
                            onChange={e => setSelectedCity(e.target.value)} 
                            className="flex-grow md:flex-grow-0 p-1.5 border border-gray-300 rounded-md shadow-sm focus:ring-green-500 focus:border-green-500"
                        >
                            {cities.map(city => <option key={city} value={city}>{city}</option>)}
                        </select>
                        <button 
                            onClick={handleFetchWeather} 
                            disabled={loading} 
                            className="bg-green-600 text-white px-3 py-1.5 rounded-md hover:bg-green-700 transition duration-300 disabled:bg-green-300 font-medium"
                        >
                            {loading ? '...' : t.refresh}
                        </button>
                    </div>
                </div>

                {error && <p className="text-red-500 text-center py-2 text-sm">{error}</p>}
                
                {loading && (
                    <div className="text-center p-4">
                         <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-green-600 mx-auto"></div>
                    </div>
                )}

                {!loading && forecast.length > 0 && (
                    <div className="space-y-4">
                        {/* Crop Risk Alerts */}
                        {alerts.length > 0 && (
                            <div className="bg-orange-50 border-l-4 border-orange-500 p-3 rounded-r-md">
                                <div className="flex items-start">
                                    <div className="flex-shrink-0">
                                        <AlertIcon className="h-4 w-4 text-orange-500" />
                                    </div>
                                    <div className="ml-3">
                                        <h3 className="text-xs font-bold text-orange-800 uppercase">{language === 'hi' ? 'जोखिम चेतावनी' : 'Risk Alerts'}</h3>
                                        <div className="mt-1 text-xs text-orange-700">
                                            <ul className="list-disc list-inside space-y-0.5">
                                                {alerts.map((alert, idx) => (
                                                    <li key={idx}>{alert}</li>
                                                ))}
                                            </ul>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* 7-Day Grid */}
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-7 gap-2">
                            {forecast.map((day, idx) => <WeatherCard key={idx} day={day} />)}
                        </div>
                    </div>
                )}
                
                 {!loading && !error && forecast.length === 0 && (
                     <div className="text-center py-6 text-gray-400">
                         <CloudIcon className="w-8 h-8 mx-auto mb-1 opacity-50"/>
                         <p className="text-xs">{t.select} Location</p>
                     </div>
                 )}
            </div>
        </div>
    );
};

export default Dashboard;
