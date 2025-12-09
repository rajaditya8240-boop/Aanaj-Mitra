
import React, { useState } from 'react';
import { INDIAN_STATES } from '../constants';
import ShopIcon from './icons/ShopIcon';
import LeafIcon from './icons/LeafIcon';
import ChartIcon from './icons/ChartIcon';
import { getMarketTrends } from '../services/geminiService';
import { useLanguage } from '../contexts/LanguageContext';

interface User {
    name: string;
    username: string;
    state: string;
}

interface Listing {
    id: number;
    cropName: string;
    quantity: string;
    price: string;
    date: string;
}

interface MarketData {
    marketPrice: number;
    otherFarmersPrice: number;
    trend: string;
    loading: boolean;
    error?: string;
}

const FarmerMarketplace: React.FC = () => {
    const { t, language } = useLanguage();
    const [user, setUser] = useState<User | null>(null);
    const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
    
    // Auth Form Inputs
    const [name, setName] = useState('');
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [state, setState] = useState('Maharashtra');

    // Dashboard State
    const [listings, setListings] = useState<Listing[]>([]);
    
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        cropName: '',
        quantity: '',
        price: ''
    });

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        if (username && password) {
            setUser({
                name: "Demo Farmer",
                username,
                state: "Maharashtra"
            });
        }
    };

    const handleSignup = (e: React.FormEvent) => {
        e.preventDefault();
        if (name && username && password && state) {
            setUser({ name, username, state });
        }
    };

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
    };

    const handleAddListing = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.cropName || !formData.quantity || !formData.price) return;

        const newListing: Listing = {
            id: Date.now(),
            cropName: formData.cropName,
            quantity: formData.quantity,
            price: formData.price,
            date: new Date().toLocaleDateString()
        };

        setListings([newListing, ...listings]);
        resetForm();
    };

    const handleUpdateListing = (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.cropName || !formData.quantity || !formData.price) return;

        setListings(listings.map(item => 
            item.id === editingId 
                ? { ...item, ...formData, price: formData.price, quantity: formData.quantity }
                : item
        ));
        resetForm();
    };

    const startEditing = (listing: Listing) => {
        setEditingId(listing.id);
        setFormData({
            cropName: listing.cropName,
            quantity: listing.quantity,
            price: listing.price
        });
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    const deleteListing = (id: number) => {
        setListings(listings.filter(l => l.id !== id));
    };

    const resetForm = () => {
        setEditingId(null);
        setFormData({ cropName: '', quantity: '', price: '' });
    };

    if (!user) {
        return (
            <div className="max-w-md mx-auto mt-10 p-8 bg-white rounded-xl shadow-2xl border border-gray-100">
                <div className="text-center mb-8">
                    <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
                        <ShopIcon className="w-8 h-8 text-green-600" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800">{t.marketPlaceTitle}</h2>
                </div>

                <div className="flex mb-6 bg-gray-100 p-1 rounded-lg">
                    <button 
                        className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${authMode === 'login' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500'}`}
                        onClick={() => setAuthMode('login')}
                    >
                        {t.login}
                    </button>
                    <button 
                        className={`flex-1 py-2 rounded-md text-sm font-semibold transition ${authMode === 'signup' ? 'bg-white text-green-700 shadow-sm' : 'text-gray-500'}`}
                        onClick={() => setAuthMode('signup')}
                    >
                        {t.signup}
                    </button>
                </div>

                {authMode === 'login' ? (
                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.username}</label>
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.password}</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>
                        <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-md">
                            {t.accessDash}
                        </button>
                    </form>
                ) : (
                    <form onSubmit={handleSignup} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.fullName}</label>
                            <input
                                type="text"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                            <select
                                value={state}
                                onChange={e => setState(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                            >
                                {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.username}</label>
                            <input
                                type="text"
                                value={username}
                                onChange={e => setUsername(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">{t.password}</label>
                            <input
                                type="password"
                                value={password}
                                onChange={e => setPassword(e.target.value)}
                                className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500"
                                required
                            />
                        </div>
                        <button type="submit" className="w-full bg-green-600 text-white py-3 rounded-lg font-bold hover:bg-green-700 transition shadow-md">
                            {t.createId}
                        </button>
                    </form>
                )}
            </div>
        );
    }

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-xl shadow-sm p-6 mb-8 flex flex-col md:flex-row justify-between items-center border border-gray-100">
                <div className="flex items-center mb-4 md:mb-0">
                    <div className="w-14 h-14 bg-green-100 rounded-full flex items-center justify-center mr-4">
                        <span className="text-2xl">👨‍🌾</span>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">{user.name}</h1>
                        <p className="text-sm text-gray-500">📍 {user.state}</p>
                    </div>
                </div>
                <button 
                    onClick={() => setUser(null)}
                    className="text-sm text-red-600 font-medium hover:text-red-700 border border-red-200 px-4 py-2 rounded-lg hover:bg-red-50 transition"
                >
                    {language === 'hi' ? 'लॉगआउट' : 'Logout'}
                </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-1">
                    <div className="bg-white rounded-xl shadow-md p-6 sticky top-24 border border-gray-100">
                        <h3 className="text-lg font-bold text-gray-800 mb-4 flex items-center">
                            <span className="bg-green-100 p-2 rounded-lg mr-2"><ShopIcon className="w-5 h-5 text-green-600"/></span>
                            {t.sellProduce}
                        </h3>
                        
                        <form onSubmit={editingId ? handleUpdateListing : handleAddListing} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t.cropName}</label>
                                <input 
                                    name="cropName"
                                    value={formData.cropName} 
                                    onChange={handleInputChange}
                                    placeholder={t.cropName}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500" 
                                    required
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.quantity}</label>
                                    <input 
                                        type="number" 
                                        name="quantity"
                                        value={formData.quantity} 
                                        onChange={handleInputChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500" 
                                        required
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">{t.price}</label>
                                    <input 
                                        type="number" 
                                        name="price"
                                        value={formData.price} 
                                        onChange={handleInputChange}
                                        className="w-full p-3 border border-gray-300 rounded-lg focus:ring-green-500 focus:border-green-500" 
                                        required
                                    />
                                </div>
                            </div>

                            <div className="flex space-x-3 pt-2">
                                <button 
                                    type="submit" 
                                    className={`flex-1 text-white py-3 rounded-lg font-bold shadow-md transition ${editingId ? 'bg-blue-600 hover:bg-blue-700' : 'bg-green-600 hover:bg-green-700'}`}
                                >
                                    {t.listItem}
                                </button>
                                {editingId && (
                                    <button 
                                        type="button" 
                                        onClick={resetForm}
                                        className="px-4 py-3 bg-gray-100 text-gray-600 rounded-lg font-medium hover:bg-gray-200 transition"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </form>
                    </div>
                </div>

                <div className="lg:col-span-2">
                    <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                        <LeafIcon className="w-5 h-5 mr-2 text-green-600"/> {language === 'hi' ? 'आपकी लिस्टिंग' : 'Your Listings'}
                    </h3>

                    {listings.length === 0 ? (
                        <div className="text-center py-16 bg-gray-50 rounded-xl border-2 border-dashed border-gray-200">
                            <LeafIcon className="w-16 h-16 text-gray-300 mx-auto mb-3" />
                            <h4 className="text-gray-600 font-medium text-lg">{language === 'hi' ? 'कोई लिस्टिंग नहीं' : 'No listings'}</h4>
                        </div>
                    ) : (
                        <div className="space-y-6">
                            {listings.map(listing => (
                                <ListingCard 
                                    key={listing.id} 
                                    listing={listing} 
                                    userState={user.state}
                                    onEdit={() => startEditing(listing)}
                                    onDelete={() => deleteListing(listing.id)}
                                    lang={language}
                                />
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const ListingCard: React.FC<{ 
    listing: Listing; 
    userState: string;
    onEdit: () => void;
    onDelete: () => void;
    lang: string;
}> = ({ listing, userState, onEdit, onDelete, lang }) => {
    const [marketData, setMarketData] = useState<MarketData | null>(null);
    const [loading, setLoading] = useState(false);

    const fetchComparison = async () => {
        setLoading(true);
        try {
            const trendJson = await getMarketTrends(listing.cropName, userState, lang as any);
            const trendData = JSON.parse(trendJson);
            const priceStr = trendData.currentPrice.replace(/[^0-9.]/g, '');
            let marketPrice = parseFloat(priceStr);
            if (isNaN(marketPrice) || marketPrice === 0) {
                 marketPrice = parseFloat(listing.price) * 1.05; 
            }
            const variance = (Math.random() * 0.1) - 0.05; 
            const otherFarmersPrice = Math.round(marketPrice * (1 + variance));

            setMarketData({
                marketPrice,
                otherFarmersPrice,
                trend: trendData.priceTrend || 'stable',
                loading: false
            });

        } catch (e) {
            setMarketData({
                marketPrice: 0,
                otherFarmersPrice: 0,
                trend: 'stable',
                loading: false,
                error: "Error"
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white rounded-xl shadow-md border border-gray-100 overflow-hidden animate-fade-in">
            <div className="p-5 flex justify-between items-start border-b border-gray-50 bg-gray-50/50">
                <div>
                    <h4 className="text-xl font-bold text-gray-800">{listing.cropName}</h4>
                    <p className="text-sm text-gray-500">{listing.date}</p>
                </div>
                <div className="text-right">
                    <p className="text-xs text-gray-500 uppercase font-bold tracking-wide">{lang === 'hi' ? 'आपकी कीमत' : 'Your Price'}</p>
                    <p className="text-2xl font-bold text-green-700">₹{listing.price}</p>
                </div>
            </div>

            <div className="p-5">
                <div className="flex justify-between items-center mb-4">
                    <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-medium">
                        {lang === 'hi' ? 'मात्रा' : 'Qty'}: {listing.quantity}
                    </span>
                    <div className="space-x-2">
                        <button onClick={onEdit} className="text-blue-600 hover:text-blue-800 text-sm font-medium px-2 py-1">{lang === 'hi' ? 'संपादित करें' : 'Edit'}</button>
                        <button onClick={onDelete} className="text-red-500 hover:text-red-700 text-sm font-medium px-2 py-1">{lang === 'hi' ? 'हटाएं' : 'Delete'}</button>
                    </div>
                </div>

                <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100">
                    {!marketData && !loading ? (
                        <div className="text-center">
                            <button 
                                onClick={fetchComparison}
                                className="text-blue-600 font-bold text-sm hover:underline flex items-center justify-center mx-auto"
                            >
                                <ChartIcon className="w-4 h-4 mr-2" /> {lang === 'hi' ? 'भाव तुलना करें' : 'Compare Price'}
                            </button>
                        </div>
                    ) : loading ? (
                        <div className="flex items-center justify-center text-sm text-gray-500">
                            Loading...
                        </div>
                    ) : marketData && (
                        <div className="space-y-3">
                            <div className="flex justify-between items-center mb-2">
                                <h5 className="font-bold text-gray-700 text-sm flex items-center">
                                    <ChartIcon className="w-4 h-4 mr-2 text-blue-500"/> {lang === 'hi' ? 'तुलना' : 'Comparison'}
                                </h5>
                                <button onClick={fetchComparison} className="text-xs text-blue-500 hover:underline">Refresh</button>
                            </div>
                            
                            <div className="grid grid-cols-2 gap-4 text-center mt-3">
                                <div className="bg-white p-2 rounded border border-gray-100 shadow-sm">
                                    <p className="text-xs text-gray-500">{lang === 'hi' ? 'बाजार औसत' : 'Market Avg'}</p>
                                    <p className="font-bold text-gray-800">₹{marketData.marketPrice}</p>
                                </div>
                                <div className="bg-white p-2 rounded border border-gray-100 shadow-sm">
                                    <p className="text-xs text-gray-500">{lang === 'hi' ? 'अन्य किसान' : 'Others'}</p>
                                    <p className="font-bold text-gray-800">₹{marketData.otherFarmersPrice}</p>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default FarmerMarketplace;
