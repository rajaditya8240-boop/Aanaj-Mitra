
import React, { useState, useRef } from 'react';
import { analyzeSoilConditions, analyzeSoilReport } from '../services/geminiService';
import type { SoilAnalysisResult } from '../types';
import BeakerIcon from './icons/BeakerIcon';
import LeafIcon from './icons/LeafIcon';
import { useLanguage } from '../contexts/LanguageContext';

const SoilTesting: React.FC = () => {
    const { t, language } = useLanguage();
    const [mode, setMode] = useState<'manual' | 'upload'>('manual');
    const [loading, setLoading] = useState(false);
    const [result, setResult] = useState<SoilAnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);

    // Manual Form State
    const [nVal, setNVal] = useState('');
    const [pVal, setPVal] = useState('');
    const [kVal, setKVal] = useState('');
    const [phVal, setPhVal] = useState('');
    const [ecVal, setEcVal] = useState('');

    // Upload State
    const [image, setImage] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const selectedFile = event.target.files[0];
            setFile(selectedFile);
            const reader = new FileReader();
            reader.onloadend = () => setImage(reader.result as string);
            reader.readAsDataURL(selectedFile);
            setResult(null);
            setError(null);
        }
    };

    const fileToGenerativePart = (file: File): Promise<{ mimeType: string, data: string }> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => {
                if (typeof reader.result !== 'string') return reject(new Error("File read error"));
                const base64Data = reader.result.split(',')[1];
                resolve({ mimeType: file.type, data: base64Data });
            };
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    };

    const handleAnalyze = async () => {
        setLoading(true);
        setError(null);
        setResult(null);

        try {
            let jsonString = "";
            if (mode === 'manual') {
                if(!nVal || !pVal || !kVal || !phVal) {
                    throw new Error(language === 'hi' ? "कृपया सभी मान भरें।" : "Please fill in all values.");
                }
                jsonString = await analyzeSoilConditions(nVal, pVal, kVal, phVal, ecVal || '0', language);
            } else {
                if (!file) throw new Error(language === 'hi' ? "कृपया रिपोर्ट अपलोड करें।" : "Please upload report.");
                const { data, mimeType } = await fileToGenerativePart(file);
                jsonString = await analyzeSoilReport(data, mimeType, language);
            }

            const cleanJson = jsonString.replace(/```json/g, '').replace(/```/g, '').trim();
            const parsedData = JSON.parse(cleanJson);
            setResult(parsedData);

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
                <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                    <BeakerIcon className="w-10 h-10 mr-3 text-blue-600" />
                    {t.soilTitle}
                </h2>
                <p className="text-lg text-gray-600 mt-2">{t.soilDesc}</p>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Panel: Input */}
                <div className="lg:col-span-1 bg-white p-6 rounded-lg shadow-md h-fit">
                    <div className="flex border-b border-gray-200 mb-6">
                        <button
                            className={`flex-1 py-2 font-medium ${mode === 'manual' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500 hover:text-green-600'}`}
                            onClick={() => setMode('manual')}
                        >
                            {t.manualEntry}
                        </button>
                        <button
                            className={`flex-1 py-2 font-medium ${mode === 'upload' ? 'text-green-600 border-b-2 border-green-600' : 'text-gray-500 hover:text-green-600'}`}
                            onClick={() => setMode('upload')}
                        >
                            {t.uploadReport}
                        </button>
                    </div>

                    {mode === 'manual' ? (
                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t.nVal}</label>
                                <input type="number" value={nVal} onChange={e => setNVal(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" placeholder="280" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t.pVal}</label>
                                <input type="number" value={pVal} onChange={e => setPVal(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" placeholder="15" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700">{t.kVal}</label>
                                <input type="number" value={kVal} onChange={e => setKVal(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" placeholder="180" />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t.phVal}</label>
                                    <input type="number" step="0.1" value={phVal} onChange={e => setPhVal(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" placeholder="6.5" />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700">{t.ecVal}</label>
                                    <input type="number" step="0.01" value={ecVal} onChange={e => setEcVal(e.target.value)} className="mt-1 block w-full p-2 border border-gray-300 rounded-md focus:ring-green-500 focus:border-green-500" placeholder={t.optional} />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="text-center py-6">
                            <div 
                                className="border-2 border-dashed border-gray-300 rounded-lg p-6 cursor-pointer hover:border-green-500 transition-colors"
                                onClick={() => fileInputRef.current?.click()}
                            >
                                <input type="file" accept="image/*" onChange={handleFileChange} ref={fileInputRef} className="hidden" />
                                {image ? (
                                    <img src={image} alt="Report Preview" className="max-h-48 mx-auto rounded mb-2" />
                                ) : (
                                    <BeakerIcon className="w-12 h-12 mx-auto text-gray-400 mb-2" />
                                )}
                                <p className="text-sm text-gray-500">{image ? (language === 'hi' ? "बदलने के लिए क्लिक करें" : "Click to change") : t.uploadReport}</p>
                            </div>
                        </div>
                    )}

                    {error && <p className="text-red-500 text-sm mt-4 text-center">{error}</p>}

                    <button
                        onClick={handleAnalyze}
                        disabled={loading}
                        className="w-full mt-6 bg-green-600 text-white py-3 rounded-md font-semibold hover:bg-green-700 transition disabled:bg-green-300"
                    >
                        {loading ? t.analyzing : t.generateAnalysis}
                    </button>
                </div>

                {/* Right Panel: Results */}
                <div className="lg:col-span-2">
                    {result ? (
                        <div className="space-y-6 animate-fade-in">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-blue-500 flex items-center justify-between">
                                    <div>
                                        <p className="text-gray-500 text-sm font-medium uppercase">{language === 'hi' ? 'स्वास्थ्य स्कोर' : 'Health Score'}</p>
                                        <h3 className="text-4xl font-bold text-gray-800">{result.healthScore}<span className="text-lg text-gray-400">/100</span></h3>
                                        <p className="text-blue-600 font-medium">{result.healthRating}</p>
                                    </div>
                                    <div className="h-16 w-16 rounded-full border-4 border-blue-100 flex items-center justify-center">
                                        <BeakerIcon className="w-8 h-8 text-blue-500"/>
                                    </div>
                                </div>
                                <div className="bg-white p-6 rounded-lg shadow-md border-l-4 border-yellow-500">
                                    <p className="text-gray-500 text-sm font-medium uppercase mb-2">{language === 'hi' ? 'कमियाँ' : 'Deficiencies'}</p>
                                    <div className="flex flex-wrap gap-2">
                                        {result.deficiencies.length > 0 ? (
                                            result.deficiencies.map((def, i) => (
                                                <span key={i} className="bg-yellow-100 text-yellow-800 px-3 py-1 rounded-full text-sm font-medium">{def}</span>
                                            ))
                                        ) : (
                                            <span className="text-green-600 font-medium">None detected!</span>
                                        )}
                                    </div>
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-md">
                                <h3 className="text-xl font-bold text-gray-800 mb-4 flex items-center">
                                    <LeafIcon className="w-5 h-5 mr-2 text-green-600" /> {language === 'hi' ? 'सुझाव' : 'Recommendations'}
                                </h3>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                    <div className="bg-gray-50 p-4 rounded-md">
                                        <h4 className="font-semibold text-gray-700 mb-3 border-b pb-2">🧴 {language === 'hi' ? 'रासायनिक' : 'Chemical'}</h4>
                                        <ul className="list-disc ml-4 space-y-1 text-gray-600">
                                            {result.chemicalFertilizers.map((item, i) => <li key={i}>{item}</li>)}
                                        </ul>
                                    </div>
                                    <div className="bg-green-50 p-4 rounded-md">
                                        <h4 className="font-semibold text-green-800 mb-3 border-b border-green-200 pb-2">🌱 {language === 'hi' ? 'जैविक' : 'Organic'}</h4>
                                        <ul className="list-disc ml-4 space-y-1 text-green-700">
                                            {result.organicAlternatives.map((item, i) => <li key={i}>{item}</li>)}
                                        </ul>
                                    </div>
                                </div>
                            </div>

                            <div className="bg-blue-50 p-4 rounded-md border border-blue-100 text-sm text-blue-800">
                                <strong>{language === 'hi' ? 'सारांश:' : 'Summary:'} </strong> {result.summary}
                            </div>
                        </div>
                    ) : (
                        <div className="bg-gray-50 border-2 border-dashed border-gray-200 rounded-lg h-full min-h-[400px] flex flex-col items-center justify-center text-gray-400 p-8 text-center">
                            <BeakerIcon className="w-16 h-16 mb-4 opacity-50" />
                            <h3 className="text-xl font-medium mb-2">{language === 'hi' ? 'विश्लेषण के लिए तैयार' : 'Ready to Analyze'}</h3>
                            <p>{language === 'hi' ? 'डेटा दर्ज करें या रिपोर्ट अपलोड करें।' : 'Enter data or upload report.'}</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};

export default SoilTesting;
