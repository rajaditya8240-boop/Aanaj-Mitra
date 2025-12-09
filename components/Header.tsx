
import React from 'react';
import type { View } from '../types';
import LeafIcon from './icons/LeafIcon';
import { useLanguage } from '../contexts/LanguageContext';

interface HeaderProps {
  currentView: View;
  setCurrentView: (view: View) => void;
}

const Header: React.FC<HeaderProps> = ({ currentView, setCurrentView }) => {
  const { t, language, setLanguage } = useLanguage();

  const navItems: { id: View; label: string }[] = [
    { id: 'dashboard', label: t.dashboard },
    { id: 'shop-locator', label: t.shopLocator },
    { id: 'farm-guide', label: t.farmGuide },
    { id: 'mann-ki-baat', label: t.mannKiBaat },
    { id: 'farmer-market', label: t.mandiConnect },
    { id: 'disaster-management', label: t.disasterMode },
    { id: 'future-forecaster', label: t.futureFarm },
    { id: 'vegetable-dashboard', label: t.vegPlan },
    { id: 'fruit-dashboard', label: t.fruitPlan },
    { id: 'climate-classifier', label: t.climateZone },
    { id: 'irrigation-planner', label: t.irrigation },
    { id: 'seed-selector', label: t.seeds },
    { id: 'profit-calculator', label: t.profitCalc },
    { id: 'yield-predictor', label: t.yieldPred },
    { id: 'carbon-footprint', label: t.carbonFootprint },
    { id: 'fertilizer-toxicity', label: t.toxicity },
    { id: 'crop-rotation', label: t.rotation },
    { id: 'planner', label: t.cropPlanner },
    { id: 'fertilizer-planner', label: t.fertilizers },
    { id: 'soil-testing', label: t.soilTest },
    { id: 'pest-detector', label: t.pestDetect },
    { id: 'market-trends', label: t.marketTrends },
    { id: 'chatbot', label: t.krishiBot },
  ];

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50 border-b border-gray-200">
      <div className="container mx-auto px-4 py-2 flex justify-between items-center gap-4">
        <div className="flex-shrink-0 flex items-center space-x-2 cursor-pointer" onClick={() => setCurrentView('dashboard')}>
          <LeafIcon className="w-7 h-7 text-green-600" />
          <h1 className="text-xl font-bold text-green-700 whitespace-nowrap hidden sm:block">{t.appTitle}</h1>
          <h1 className="text-xl font-bold text-green-700 whitespace-nowrap sm:hidden">AM</h1>
        </div>
        
        <nav className="hidden xl:flex items-center space-x-4 overflow-x-auto no-scrollbar">
          {navItems.slice(0, 12).map((item) => (
            <button
              key={item.id}
              onClick={() => setCurrentView(item.id)}
              className={`text-sm font-medium whitespace-nowrap transition-colors duration-200 ${
                currentView === item.id
                  ? 'text-green-700 border-b-2 border-green-600'
                  : item.id === 'shop-locator' ? 'text-red-600 hover:text-red-700' : item.id === 'mann-ki-baat' ? 'text-orange-600 hover:text-orange-700' : item.id === 'disaster-management' ? 'text-red-600 hover:text-red-700' : item.id === 'farmer-market' ? 'text-orange-600 hover:text-orange-700' : 'text-gray-600 hover:text-green-600'
              }`}
            >
              {item.label}
            </button>
          ))}
          <button onClick={() => setCurrentView('planner')} className="text-sm font-medium text-gray-500 hover:text-green-600 whitespace-nowrap">{t.more}</button>
        </nav>
        
        <div className="flex items-center space-x-2">
             <div className="xl:hidden flex-grow overflow-x-auto no-scrollbar max-w-[150px] sm:max-w-none">
                 <div className="flex gap-2">
                    {navItems.map((item) => (
                        <button 
                            key={item.id} 
                            onClick={() => setCurrentView(item.id)}
                            className={`text-xs whitespace-nowrap px-3 py-1.5 rounded-full border ${
                                currentView === item.id 
                                ? 'bg-green-600 text-white border-green-600' 
                                : item.id === 'shop-locator' 
                                    ? 'bg-red-50 text-red-600 border-red-200'
                                : item.id === 'mann-ki-baat' 
                                    ? 'bg-orange-50 text-orange-600 border-orange-200' 
                                : item.id === 'disaster-management' 
                                    ? 'bg-red-50 text-red-600 border-red-200' 
                                    : item.id === 'farmer-market' 
                                        ? 'bg-orange-50 text-orange-600 border-orange-200' 
                                        : 'bg-gray-50 text-gray-600 border-gray-200'
                            }`}
                        >
                            {item.label}
                        </button>
                    ))}
                 </div>
            </div>
            
            {/* Language Switcher Small */}
            <button 
                onClick={() => setLanguage(language === 'en' ? 'hi' : 'en')}
                className="ml-2 px-2 py-1 text-xs font-bold border rounded bg-gray-50 hover:bg-gray-100 min-w-[34px]"
            >
                {language === 'en' ? 'HI' : 'EN'}
            </button>
        </div>
      </div>
    </header>
  );
};

export default Header;
