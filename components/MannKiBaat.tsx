
import React, { useState, useEffect } from 'react';
import { analyzeFeedback } from '../services/geminiService';
import type { FeedbackItem } from '../types';
import { INDIAN_STATES } from '../constants';
import MessageIcon from './icons/MessageIcon';
import LeafIcon from './icons/LeafIcon';
import { useLanguage } from '../contexts/LanguageContext';

const MannKiBaat: React.FC = () => {
    const { t, language } = useLanguage();
    
    // Form State
    const [name, setName] = useState('');
    const [state, setState] = useState('Maharashtra');
    const [message, setMessage] = useState('');
    
    // Feedback List State (With Persistence)
    const [feedbacks, setFeedbacks] = useState<FeedbackItem[]>(() => {
        try {
            const saved = localStorage.getItem('mkb_feedbacks');
            if (saved) {
                return JSON.parse(saved);
            }
        } catch (e) {
            console.error("Failed to load feedbacks from storage", e);
        }
        // Default Mock Data
        return [
            {
                id: '1',
                name: 'Ramesh Kumar',
                location: 'Bihar',
                message: 'This app helped me save my tomato crop from pests. Thank you!',
                date: new Date().toLocaleDateString(),
                sentiment: 'Positive',
                category: 'Appreciation',
                summary: 'Crop saved from pests'
            },
            {
                id: '2',
                name: 'Suresh Patil',
                location: 'Maharashtra',
                message: 'Need more accurate rain predictions for my district.',
                date: new Date().toLocaleDateString(),
                sentiment: 'Neutral',
                category: 'Suggestion',
                summary: 'Request for better rain accuracy'
            }
        ];
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    // Save to local storage whenever feedbacks change
    useEffect(() => {
        try {
            localStorage.setItem('mkb_feedbacks', JSON.stringify(feedbacks));
        } catch (e) {
            console.error("Failed to save feedbacks to storage", e);
        }
    }, [feedbacks]);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if(!name || !message) {
            setError(t.error);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            // Analyze with Gemini
            const resultJson = await analyzeFeedback(message, language);
            const cleanJson = resultJson.replace(/```json/g, '').replace(/```/g, '').trim();
            const analysis = JSON.parse(cleanJson);

            const newItem: FeedbackItem = {
                id: Date.now().toString(),
                name,
                location: state,
                message,
                date: new Date().toLocaleDateString(),
                sentiment: analysis.sentiment,
                category: analysis.category,
                summary: analysis.summary
            };

            setFeedbacks([newItem, ...feedbacks]);
            setMessage('');
            // Optional: clear name/state or keep for multiple submissions
        } catch (e: any) {
            console.error(e);
            // Fallback if AI fails
            const newItem: FeedbackItem = {
                id: Date.now().toString(),
                name,
                location: state,
                message,
                date: new Date().toLocaleDateString(),
                sentiment: 'Neutral',
                category: 'General'
            };
            setFeedbacks([newItem, ...feedbacks]);
            setMessage('');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="max-w-6xl mx-auto">
             <div className="text-center mb-8">
                <h2 className="text-3xl md:text-4xl font-bold text-orange-600 flex items-center justify-center">
                    <MessageIcon className="w-10 h-10 mr-3"/>
                    {t.mannKiBaat}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.mkbDesc}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Form Section */}
                <div className="lg:col-span-1">
                    <div className="bg-white p-6 rounded-lg shadow-md border-t-4 border-orange-500 sticky top-24">
                        <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                            <span className="bg-orange-100 p-2 rounded-lg mr-2"><LeafIcon className="w-5 h-5 text-orange-600"/></span>
                            {t.shareYourVoice}
                        </h3>
                        
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t.name}</label>
                                <input 
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                                    placeholder="Your Name"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t.state}</label>
                                <select 
                                    value={state}
                                    onChange={e => setState(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500"
                                >
                                     {Object.keys(INDIAN_STATES).map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">{t.message}</label>
                                <textarea 
                                    value={message}
                                    onChange={e => setMessage(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-orange-500 focus:border-orange-500 h-32"
                                    placeholder="Type your message here..."
                                    required
                                />
                            </div>

                            <button 
                                type="submit" 
                                disabled={loading}
                                className="w-full bg-orange-600 text-white py-3 rounded-lg font-bold hover:bg-orange-700 transition shadow-md disabled:bg-orange-300 flex justify-center items-center"
                            >
                                {loading ? (
                                    <>
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                                        {t.processingFeedback}
                                    </>
                                ) : t.submitFeedback}
                            </button>
                        </form>
                    </div>
                </div>

                {/* Feed Section */}
                <div className="lg:col-span-2">
                    <h3 className="text-xl font-bold text-gray-800 mb-6 flex items-center">
                        <MessageIcon className="w-6 h-6 mr-2 text-gray-600"/> {t.recentVoices}
                    </h3>

                    <div className="space-y-6">
                        {feedbacks.map((item) => (
                            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-100 p-6 transition hover:shadow-md animate-fade-in">
                                <div className="flex justify-between items-start mb-4">
                                    <div className="flex items-center">
                                        <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center font-bold text-orange-600 mr-3">
                                            {item.name.charAt(0)}
                                        </div>
                                        <div>
                                            <h4 className="font-bold text-gray-800">{item.name}</h4>
                                            <p className="text-xs text-gray-500">{item.location} • {item.date}</p>
                                        </div>
                                    </div>
                                    {item.category && (
                                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wide ${
                                            item.sentiment === 'Positive' ? 'bg-green-100 text-green-700' :
                                            item.sentiment === 'Negative' ? 'bg-red-100 text-red-700' : 'bg-gray-100 text-gray-700'
                                        }`}>
                                            {item.category}
                                        </span>
                                    )}
                                </div>
                                
                                <p className="text-gray-700 leading-relaxed mb-4 text-lg">
                                    "{item.message}"
                                </p>

                                {item.summary && (
                                    <div className="bg-gray-50 p-3 rounded-lg text-sm text-gray-600 flex items-start">
                                        <span className="text-orange-500 font-bold mr-2 text-xs uppercase mt-0.5">{t.aiAnalysis}:</span>
                                        {item.summary}
                                    </div>
                                )}
                            </div>
                        ))}

                        {feedbacks.length === 0 && (
                            <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-200">
                                <p className="text-gray-500">{t.noFeedback}</p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default MannKiBaat;
