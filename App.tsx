
import React, { useState, useCallback } from 'react';
import Header from './components/Header';
import Footer from './components/Footer';
import Planner from './components/Planner';
import PestDetector from './components/PestDetector';
import MarketTrends from './components/MarketTrends';
import Dashboard from './components/Dashboard';
import ChatBot from './components/ChatBot';
import SoilTesting from './components/SoilTesting';
import FertilizerPlanner from './components/FertilizerPlanner';
import VegetableDashboard from './components/VegetableDashboard';
import FruitDashboard from './components/FruitDashboard';
import CropRotation from './components/CropRotation';
import ProfitCalculator from './components/ProfitCalculator';
import YieldPredictor from './components/YieldPredictor';
import SeedSelector from './components/SeedSelector';
import IrrigationPlanner from './components/IrrigationPlanner';
import ToxicityChecker from './components/ToxicityChecker';
import ClimateClassifier from './components/ClimateClassifier';
import DisasterManagement from './components/DisasterManagement';
import CarbonFootprint from './components/CarbonFootprint';
import FutureForecaster from './components/FutureForecaster';
import FarmerMarketplace from './components/FarmerMarketplace';
import MannKiBaat from './components/MannKiBaat';
import ShopLocator from './components/ShopLocator';
import FarmGuide from './components/FarmGuide';
import type { View, Language } from './types';
import { LanguageProvider, useLanguage } from './contexts/LanguageContext';
import LeafIcon from './components/icons/LeafIcon';

// Main Content Component that uses the Language Context
const AppContent: React.FC = () => {
  const [currentView, setCurrentView] = useState<View>('dashboard');
  const { language, setLanguage } = useLanguage();
  
  // Local state to track if user has made a selection
  // We initialize with null in Context, but handle the UI here.
  const [hasSelectedLanguage, setHasSelectedLanguage] = useState<boolean>(false);

  const handleLanguageSelect = (lang: Language) => {
      setLanguage(lang);
      setHasSelectedLanguage(true);
  };

  const renderView = useCallback(() => {
    switch (currentView) {
      case 'planner':
        return <Planner />;
      case 'pest-detector':
        return <PestDetector />;
      case 'market-trends':
        return <MarketTrends />;
      case 'chatbot':
        return <ChatBot />;
      case 'soil-testing':
        return <SoilTesting />;
      case 'fertilizer-planner':
        return <FertilizerPlanner />;
      case 'vegetable-dashboard':
        return <VegetableDashboard />;
      case 'fruit-dashboard':
        return <FruitDashboard />;
      case 'crop-rotation':
        return <CropRotation />;
      case 'profit-calculator':
        return <ProfitCalculator />;
      case 'yield-predictor':
        return <YieldPredictor />;
      case 'seed-selector':
        return <SeedSelector />;
      case 'irrigation-planner':
        return <IrrigationPlanner />;
      case 'fertilizer-toxicity':
        return <ToxicityChecker />;
      case 'climate-classifier':
        return <ClimateClassifier />;
      case 'disaster-management':
        return <DisasterManagement />;
      case 'carbon-footprint':
        return <CarbonFootprint />;
      case 'future-forecaster':
        return <FutureForecaster />;
      case 'farmer-market':
        return <FarmerMarketplace />;
      case 'mann-ki-baat':
        return <MannKiBaat />;
      case 'shop-locator':
        return <ShopLocator />;
      case 'farm-guide':
        return <FarmGuide />;
      case 'dashboard':
      default:
        return <Dashboard setActiveView={setCurrentView} />;
    }
  }, [currentView]);

  if (!hasSelectedLanguage) {
      return (
          <div className="min-h-screen flex items-center justify-center bg-green-50 p-4">
              <div className="bg-white p-8 rounded-2xl shadow-2xl text-center max-w-md w-full border border-green-100">
                  <LeafIcon className="w-20 h-20 mx-auto text-green-600 mb-6" />
                  <h1 className="text-2xl font-bold mb-2 text-gray-800">Welcome to Aanaj Mitra</h1>
                  <p className="text-gray-500 mb-8">Please select your preferred language<br/>कृपया अपनी पसंदीदा भाषा चुनें</p>
                  
                  <div className="space-y-4">
                      <button 
                        onClick={() => handleLanguageSelect('en')}
                        className="w-full py-4 px-6 rounded-xl border-2 border-green-100 hover:border-green-500 hover:bg-green-50 transition-all duration-300 flex items-center justify-between group"
                      >
                          <span className="font-bold text-lg text-gray-700 group-hover:text-green-700">English</span>
                          <span className="text-2xl">🇬🇧</span>
                      </button>

                       <button 
                        onClick={() => handleLanguageSelect('hi')}
                        className="w-full py-4 px-6 rounded-xl border-2 border-green-100 hover:border-green-500 hover:bg-green-50 transition-all duration-300 flex items-center justify-between group"
                      >
                          <span className="font-bold text-lg text-gray-700 group-hover:text-green-700">हिंदी (Hindi)</span>
                          <span className="text-2xl">🇮🇳</span>
                      </button>
                  </div>
              </div>
          </div>
      );
  }

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Header currentView={currentView} setCurrentView={setCurrentView} />
      <main className="flex-grow container mx-auto px-4 py-2 md:px-6">
        {renderView()}
      </main>
      <Footer />
    </div>
  );
};

const App: React.FC = () => {
  return (
    <LanguageProvider>
        <AppContent />
    </LanguageProvider>
  );
};

export default App;
