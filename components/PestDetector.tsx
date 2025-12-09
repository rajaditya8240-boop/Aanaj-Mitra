
import React, { useState, useRef, useEffect } from 'react';
import { detectPest } from '../services/geminiService';
import BugIcon from './icons/BugIcon';
import CameraIcon from './icons/CameraIcon';
import StopIcon from './icons/StopIcon';
import LeafIcon from './icons/LeafIcon';
import { useLanguage } from '../contexts/LanguageContext';

const PestDetector: React.FC = () => {
  const { t, language } = useLanguage();
  const [image, setImage] = useState<string | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Cleanup camera on unmount
  useEffect(() => {
    return () => {
        stopCamera();
    };
  }, []);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (event.target.files && event.target.files[0]) {
      const selectedFile = event.target.files[0];
      setFile(selectedFile);
      // Clear any previous camera image
      setIsCameraOpen(false);
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(selectedFile);
      setResult('');
      setError(null);
    }
  };
  
  const fileToGenerativePart = (file: File): Promise<{mimeType: string, data: string}> => {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result !== 'string') {
            return reject(new Error("File could not be read as a string."));
          }
          const base64Data = reader.result.split(',')[1];
          resolve({
            mimeType: file.type,
            data: base64Data,
          });
        };
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
  }

  const startCamera = async () => {
      setError(null);
      setIsCameraOpen(true);
      setImage(null);
      setFile(null);
      setResult('');
      try {
          const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
          if (videoRef.current) {
              videoRef.current.srcObject = stream;
          }
      } catch (err) {
          console.error(err);
          setError(language === 'hi' ? 'कैमरा शुरू करने में असमर्थ (अनुमति दें)।' : 'Unable to access camera (Please allow permission).');
          setIsCameraOpen(false);
      }
  };

  const stopCamera = () => {
      if (videoRef.current && videoRef.current.srcObject) {
          const stream = videoRef.current.srcObject as MediaStream;
          stream.getTracks().forEach(track => track.stop());
          videoRef.current.srcObject = null;
      }
      setIsCameraOpen(false);
  };

  const capturePhoto = () => {
      if (videoRef.current && canvasRef.current) {
          const video = videoRef.current;
          const canvas = canvasRef.current;
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          
          const ctx = canvas.getContext('2d');
          if (ctx) {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              const dataUrl = canvas.toDataURL('image/jpeg');
              setImage(dataUrl);
              stopCamera();
          }
      }
  };

  const handleSubmit = async () => {
    if (!file && !image) {
      setError(language === 'hi' ? 'कृपया पहले एक फोटो चुनें।' : 'Please select an image first.');
      return;
    }
    setLoading(true);
    setError(null);
    setResult('');

    try {
      let data = '';
      let mimeType = '';

      if (file) {
          const fileData = await fileToGenerativePart(file);
          data = fileData.data;
          mimeType = fileData.mimeType;
      } else if (image) {
          // Extract base64 from data URL
          const parts = image.split(',');
          if (parts.length === 2) {
              data = parts[1];
              mimeType = parts[0].split(':')[1].split(';')[0];
          }
      }

      if (!data) throw new Error("No image data");

      const analysisResult = await detectPest(data, mimeType, language);
      setResult(analysisResult);
    } catch (e) {
      setError(t.error);
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
        <div className="text-center mb-8">
            <h2 className="text-3xl md:text-4xl font-bold text-green-800 flex items-center justify-center">
                <BugIcon className="w-10 h-10 mr-3 text-red-500"/>
                {t.pestTitle}
            </h2>
            <p className="text-lg text-gray-600 mt-2">{t.pestDesc}</p>
        </div>

      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        
        {/* Input Methods */}
        <div className="flex flex-col md:flex-row justify-center gap-4 mb-6">
            <button 
                onClick={() => fileInputRef.current?.click()}
                className="flex items-center justify-center px-6 py-3 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition font-medium border border-gray-300"
            >
                <LeafIcon className="w-5 h-5 mr-2"/> {t.uploadImage}
            </button>
            <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                className="hidden" 
                accept="image/*"
            />

            <button 
                onClick={startCamera}
                className="flex items-center justify-center px-6 py-3 bg-blue-100 text-blue-700 rounded-lg hover:bg-blue-200 transition font-medium border border-blue-300"
            >
                <CameraIcon className="w-5 h-5 mr-2"/> {language === 'hi' ? 'कैमरा खोलें' : 'Open Camera'}
            </button>
        </div>

        {/* Camera View */}
        {isCameraOpen && (
            <div className="relative bg-black rounded-lg overflow-hidden shadow-xl max-w-md mx-auto mb-6">
                <video ref={videoRef} autoPlay playsInline className="w-full h-64 object-cover" />
                <canvas ref={canvasRef} className="hidden" />
                
                <div className="absolute bottom-4 left-0 right-0 flex justify-center items-center gap-4">
                     <button 
                        onClick={stopCamera}
                        className="bg-red-500 text-white p-3 rounded-full hover:bg-red-600 shadow-lg"
                        title="Close Camera"
                    >
                        <StopIcon className="w-6 h-6" />
                    </button>
                    <button 
                        onClick={capturePhoto}
                        className="bg-white p-4 rounded-full shadow-lg border-4 border-gray-300 hover:border-green-500 transition-all"
                    >
                        <div className="w-4 h-4 bg-red-500 rounded-full"></div>
                    </button>
                </div>
            </div>
        )}

        {/* Image Preview */}
        {image && !isCameraOpen && (
          <div className="mb-6 text-center animate-fade-in">
            <div className="relative inline-block">
                <img src={image} alt="Crop Preview" className="max-h-80 rounded-lg shadow-lg border-4 border-white" />
                <button 
                    onClick={() => { setImage(null); setFile(null); setResult(''); }}
                    className="absolute -top-3 -right-3 bg-red-500 text-white rounded-full p-1 shadow-md hover:bg-red-600"
                >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                    </svg>
                </button>
            </div>
          </div>
        )}

        {/* Analyze Button */}
        {(image || file) && !isCameraOpen && (
            <div className="text-center">
                 <button 
                    onClick={handleSubmit} 
                    disabled={loading} 
                    className="bg-red-600 text-white px-8 py-3 rounded-md font-bold hover:bg-red-700 transition duration-300 disabled:bg-red-300 shadow-lg flex items-center justify-center mx-auto"
                >
                    {loading ? (
                        <>
                           <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                           {t.analyzing}
                        </>
                    ) : (
                        <>
                            <BugIcon className="w-5 h-5 mr-2"/>
                            {t.detect}
                        </>
                    )}
                </button>
            </div>
        )}

        {error && <div className="mt-6 p-4 bg-red-100 text-red-700 rounded-md text-center border border-red-200">{error}</div>}
      </div>

      {result && (
        <div className="bg-white p-6 rounded-lg shadow-lg border-t-4 border-red-500 animate-fade-in">
          <h3 className="text-2xl font-bold text-gray-800 mb-4 flex items-center">
              <LeafIcon className="w-6 h-6 mr-2 text-green-600"/>
              {language === 'hi' ? 'निदान रिपोर्ट' : 'Diagnosis Report'}
          </h3>
          <div className="prose prose-green max-w-none text-gray-700 leading-relaxed whitespace-pre-wrap">
            {result}
          </div>
        </div>
      )}
    </div>
  );
};

export default PestDetector;
