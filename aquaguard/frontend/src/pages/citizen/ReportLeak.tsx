import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Camera, MapPin, AlertCircle, CheckCircle2, ArrowLeft, Image as ImageIcon, Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence, type Variants } from 'framer-motion';
import confetti from 'canvas-confetti';
import { Button } from '../../components/shared/Button';
import { Input } from '../../components/shared/Input';
import { useGeolocation } from '../../hooks/useGeolocation';
import { useImageCapture } from '../../hooks/useImageCapture';
import { useVoiceRecognition } from '../../hooks/useVoiceRecognition';
import { leakAPI } from '../../services/api';

export const ReportLeak: React.FC = () => {
  const navigate = useNavigate();
  const { location, error: gpsError, loading: gpsLoading, getLocation } = useGeolocation();
  const { image, preview, captureImage, clearImage } = useImageCapture();
  const { transcript, isListening, startListening, stopListening, parseVoiceToFields } = useVoiceRecognition();

  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    address: '',
    landmark: '',
    severity: 'MODERATE',
    category: 'PIPE_BURST',
    flowRate: 'STREAM',
    description: '',
    estimatedDuration: 24
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [imageWarning, setImageWarning] = useState('');
  
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  // Auto-fill form details from voice
  useEffect(() => {
    if (transcript && step === 3) {
      const parsedFields = parseVoiceToFields(transcript);
      setFormData(prev => ({
        ...prev,
        address: parsedFields.address || prev.address,
        description: parsedFields.description || prev.description,
        severity: parsedFields.severity || prev.severity,
        category: parsedFields.category || prev.category,
        flowRate: parsedFields.flowRate || prev.flowRate,
      }));
    }
  }, [transcript, parseVoiceToFields, step]);

  // Image validation heuristics
  const validateImage = (file: File) => {
    setImageWarning('');
    
    // Check if image looks like a generic screenshot based on dimensions/file type
    const img = new Image();
    img.onload = () => {
      const aspect = img.width / img.height;
      if (file.name.toLowerCase().includes('screenshot') || (aspect > 1.8 && file.type === 'image/png')) {
        setImageWarning('This looks like a screenshot. For valid reports, please upload a genuine photograph of the leak.');
      } else if (file.size < 50000) {
        setImageWarning('Image size is very small. This might be a low-quality web image which could trigger our fraud-shield algorithms.');
      }
    };
    img.src = URL.createObjectURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      validateImage(file);
      captureImage(file);
      setTimeout(() => {
        setStep(2);
        getLocation(); 
      }, 500);
    }
  };

  const handleContinueToDetails = () => {
    if (!location) {
      setError('Please enable location access. Geospatial coordinates are strictly required for reporting.');
      return;
    }
    setStep(3);
  };

  const triggerConfetti = () => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#0091ea', '#bae7ff', '#10b981', '#f59e0b']
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!location) {
      setError('Location access is required for reporting.');
      return;
    }
    
    setIsSubmitting(true);
    setError('');

    try {
      const data = new FormData();
      if (image) {
        data.append('photo', image);
      }
      data.append('latitude', location.latitude.toString());
      data.append('longitude', location.longitude.toString());
      data.append('address', formData.address);
      data.append('landmark', formData.landmark);
      data.append('severity', formData.severity);
      data.append('category', formData.category);
      data.append('flowRate', formData.flowRate);
      data.append('description', formData.description);
      data.append('estimatedDuration', formData.estimatedDuration.toString());

      const response = await leakAPI.createLeak(data as any);
      
      triggerConfetti();

      setTimeout(() => {
        navigate('/citizen/dashboard', {
          state: {
            message: response.data.message || 'Leak reported successfully! +10 points',
            leak: response.data.leak
          }
        });
      }, 2000);
      
    } catch (err: any) {
      setError(err.response?.data?.error || 'Failed to securely report the leak');
      setIsSubmitting(false);
    }
  };

  const slideVariants: Variants = {
    initial: { opacity: 0, scale: 0.95, y: 20 },
    enter: { opacity: 1, scale: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 25 } as any },
    exit: { opacity: 0, scale: 1.05, y: -20, transition: { duration: 0.2 } as any }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-24 md:pb-8">
      {/* Header */}
      <div className="bg-gradient-to-br from-[#0F2027] via-[#203A43] to-[#2C5364] text-white p-8 shadow-xl rounded-b-[40px] mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-primary-500 opacity-20 rounded-full blur-3xl transform translate-x-20 -translate-y-20 mix-blend-overlay"></div>
        <div className="max-w-2xl mx-auto relative z-10">
          <button onClick={() => navigate(-1)} className="p-2 bg-white/10 hover:bg-white/20 backdrop-blur-sm rounded-full mb-4 transition-all hover:scale-105">
            <ArrowLeft size={20} />
          </button>
          <h1 className="text-3xl md:text-4xl font-black tracking-tight" style={{ fontFamily: 'Outfit, sans-serif' }}>Report <span className="text-blue-300">Water Leak</span></h1>
          <p className="text-gray-300 text-sm mt-2 font-medium max-w-sm">Every drop matters. Your report helps conserve our most vital resource.</p>
        </div>
      </div>

      {/* Progress Steps */}
      <div className="max-w-2xl mx-auto px-6 mb-10">
        <div className="flex items-center justify-between relative">
          <div className="absolute left-0 right-0 top-1/2 h-1 bg-gray-200 -z-10 rounded-full transform -translate-y-1/2"></div>
          
          {[1, 2, 3].map((s) => (
            <div key={s} className="flex flex-col items-center gap-2">
              <motion.div 
                initial={false}
                animate={{ 
                  scale: step === s ? 1.2 : 1,
                  backgroundColor: step >= s ? '#0f766e' : '#fff', // Teal-700
                  color: step >= s ? '#fff' : '#9ca3af',
                  borderColor: step >= s ? '#0f766e' : '#e5e7eb'
                }}
                className={`
                  w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md transition-colors duration-300 border-2
                `}
              >
                {step > s ? <CheckCircle2 size={18} /> : s}
              </motion.div>
              <div className={`text-xs font-bold uppercase tracking-wider ${step >= s ? 'text-teal-700' : 'text-gray-400'}`}>
                {s === 1 ? 'Media' : s === 2 ? 'GPS' : 'Details'}
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4">
        <AnimatePresence mode="wait">
          {/* STEP 1: Photo Capture */}
          {step === 1 && (
            <motion.div key="step1" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8 relative overflow-hidden group">
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-bl-full -z-10 transition-transform group-hover:scale-110"></div>
              
              <div className="flex flex-col gap-1 mb-8">
                <h2 className="text-2xl font-black text-gray-800">Visual Evidence</h2>
                <p className="text-sm text-gray-500 font-medium">Upload a clear photo to help crews identify the leak.</p>
              </div>

              {!preview ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    {/* Live Camera Option */}
                    <button
                      onClick={() => cameraInputRef.current?.click()}
                      className="bg-gradient-to-br from-blue-50 to-blue-100/50 border-2 border-blue-200 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 hover:shadow-lg hover:-translate-y-1 transition-all"
                    >
                      <div className="w-14 h-14 bg-blue-500 rounded-full flex items-center justify-center shadow-inner font-bold text-white mb-1 relative overflow-hidden">
                         <div className="absolute inset-0 bg-white opacity-20 animate-pulse"></div>
                         <Camera size={26} />
                      </div>
                      <span className="font-extrabold text-blue-900 text-sm">Capture Live</span>
                    </button>
                    
                    {/* Gallery Option */}
                    <button
                      onClick={() => galleryInputRef.current?.click()}
                      className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-3xl p-6 flex flex-col items-center justify-center gap-3 hover:bg-gray-100 hover:border-gray-400 transition-all"
                    >
                      <div className="w-14 h-14 bg-white border border-gray-200 rounded-full flex items-center justify-center shadow-sm text-gray-500 mb-1">
                         <ImageIcon size={26} />
                      </div>
                      <span className="font-bold text-gray-600 text-sm">From Gallery</span>
                    </button>
                  </div>

                  <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileChange} className="hidden" />
                  <input ref={galleryInputRef} type="file" accept="image/*" onChange={handleFileChange} className="hidden" />

                    <div className="flex flex-col gap-3">
                      <div className="mt-6 bg-slate-50 rounded-2xl p-4 border border-slate-100 mb-2">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-2 flex items-center gap-1.5"><AlertCircle size={14}/> Reporting Guidelines</p>
                        <ul className="text-xs text-slate-600 space-y-2 font-medium">
                          <li className="flex gap-2"><span className="text-green-500">✓</span> Photos help authorities but are optional.</li>
                          <li className="flex gap-2"><span className="text-green-500">✓</span> Real-time GPS is required for response teams.</li>
                        </ul>
                      </div>
                      
                      <Button 
                        onClick={() => { setStep(2); getLocation(); }} 
                        variant="secondary" 
                        className="w-full py-4 rounded-xl font-bold bg-gray-100 text-gray-600 hover:bg-gray-200"
                      >
                        Skip Photo & Provide GPS
                      </Button>
                    </div>
                </div>
              ) : (
                <div className="space-y-5">
                  <div className="relative rounded-3xl overflow-hidden shadow-2xl ring-4 ring-white">
                    <img src={preview} alt="Leak Preview" className="w-full h-72 object-cover transform hover:scale-105 transition-duration-700" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent"></div>
                  </div>
                  
                  {imageWarning && (
                    <motion.div initial={{ opacity:0, y:-10 }} animate={{ opacity:1, y:0 }} className="bg-amber-50 border border-amber-200 text-amber-800 text-xs font-bold p-3 rounded-xl flex gap-2 items-start">
                      <AlertCircle size={16} className="shrink-0 mt-0.5" />
                      <p>{imageWarning}</p>
                    </motion.div>
                  )}

                  <div className="flex gap-3">
                    <Button onClick={clearImage} variant="secondary" className="w-1/3 py-3.5 text-sm font-bold bg-gray-100 hover:bg-gray-200 rounded-xl">Retake</Button>
                    <Button onClick={() => setStep(2)} className="flex-1 py-3.5 text-sm font-black tracking-wide shadow-xl shadow-blue-500/20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">Confirm Photo</Button>
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {/* STEP 2: GPS Location */}
          {step === 2 && (
            <motion.div key="step2" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8 overflow-hidden relative group">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-green-50/50 via-white to-white -z-10"></div>
              
              <div className="flex flex-col gap-1 mb-8">
                <h2 className="text-2xl font-black text-gray-800">Pinpoint Area</h2>
                <p className="text-sm text-gray-500 font-medium">Acquiring high-accuracy planetary coordinates.</p>
              </div>

              {gpsLoading && (
                <div className="py-16 flex flex-col items-center justify-center">
                  <div className="relative w-24 h-24 mb-6">
                    <div className="absolute inset-0 border-4 border-slate-100 rounded-full"></div>
                    <div className="absolute inset-0 border-4 border-green-500 border-t-transparent rounded-full animate-spin"></div>
                    <div className="absolute inset-0 flex items-center justify-center text-green-500 animate-pulse"><MapPin size={28} /></div>
                  </div>
                  <p className="text-slate-600 font-bold uppercase tracking-widest text-xs">Locking Satellites...</p>
                </div>
              )}

              {gpsError && (
                <div className="py-6">
                  <div className="bg-red-50 border border-red-100 rounded-2xl p-5 mb-6 shadow-inner">
                    <p className="text-sm font-bold text-red-700 flex items-start gap-2">
                      <AlertCircle size={20} className="shrink-0"/> 
                      <span>{gpsError}</span>
                    </p>
                  </div>
                  <div className="flex gap-3">
                    <Button onClick={() => setStep(1)} variant="secondary" className="w-1/3 py-3.5 rounded-xl font-bold bg-slate-100 text-slate-600">Back</Button>
                    <Button onClick={getLocation} className="flex-1 py-3.5 rounded-xl font-bold bg-slate-900 border-none shadow-xl">Retry Scan</Button>
                  </div>
                </div>
              )}

              {location && !gpsLoading && (
                <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="space-y-6">
                  <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-3xl p-6 relative overflow-hidden shadow-xl shadow-green-500/20 text-white">
                     <div className="absolute -right-6 -bottom-6 opacity-20 transform -rotate-12"><MapPin size={140} /></div>
                     
                     <div className="relative z-10">
                       <div className="flex items-center gap-2 mb-6">
                         <div className="w-8 h-8 bg-white/20 rounded-full flex items-center justify-center backdrop-blur-md">
                           <CheckCircle2 size={18} className="text-white" />
                         </div>
                         <h3 className="font-black tracking-wide text-lg">Target Acquired</h3>
                       </div>
                       
                       <div className="grid grid-cols-2 gap-4">
                         <div className="bg-black/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
                           <p className="text-[10px] text-green-100 font-bold uppercase tracking-widest mb-1">Latitude</p>
                           <p className="text-sm font-mono font-bold">{location.latitude.toFixed(6)}</p>
                         </div>
                         <div className="bg-black/10 backdrop-blur-md rounded-2xl p-3 border border-white/10">
                           <p className="text-[10px] text-green-100 font-bold uppercase tracking-widest mb-1">Longitude</p>
                           <p className="text-sm font-mono font-bold">{location.longitude.toFixed(6)}</p>
                         </div>
                       </div>
                       
                       <div className="mt-4 flex items-center gap-2 bg-black/20 text-green-100 text-[10px] uppercase font-bold tracking-wider py-1.5 px-3 rounded-full w-max">
                         <div className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse"></div>
                         Precision ±{Math.round(location.accuracy)}m
                       </div>
                     </div>
                  </div>
                  
                  <div className="flex gap-3 pt-2">
                    <Button onClick={() => setStep(1)} variant="secondary" className="w-1/3 py-3.5 rounded-xl font-bold bg-slate-100 text-slate-700">Back</Button>
                    <Button onClick={handleContinueToDetails} className="flex-1 py-3.5 rounded-xl font-black bg-slate-900 border-none shadow-xl text-white">Continue</Button>
                  </div>
                </motion.div>
              )}
            </motion.div>
          )}

          {/* STEP 3: Details Input */}
          {step === 3 && (
            <motion.div key="step3" variants={slideVariants} initial="initial" animate="enter" exit="exit" className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 md:p-8">
              <form onSubmit={handleSubmit} className="space-y-6">
                
                {/* Voice Assistant Banner */}
                <div className={`rounded-2xl p-5 border transition-all ${isListening ? 'bg-indigo-600 text-white border-indigo-700 shadow-xl shadow-indigo-500/30' : 'bg-slate-50 border-slate-200'} flex items-center justify-between`}>
                   <div>
                     <h3 className={`font-black ${isListening ? 'text-white' : 'text-slate-800'} text-sm`}>Voice Assist 🎤</h3>
                     <p className={`text-xs mt-1 font-medium ${isListening ? 'text-indigo-200' : 'text-slate-500'}`}>Tap to speak details to auto-fill</p>
                   </div>
                   <button 
                     type="button" 
                     onClick={isListening ? stopListening : startListening}
                     className={`w-12 h-12 rounded-full flex items-center justify-center transition-all shadow-md ${isListening ? 'bg-white text-indigo-600 animate-pulse' : 'bg-indigo-100 text-indigo-600 hover:bg-indigo-200'}`}
                   >
                     {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                   </button>
                </div>
                
                <AnimatePresence>
                  {isListening && (
                    <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="bg-indigo-50 text-indigo-800 text-sm p-4 rounded-xl italic border border-indigo-100 font-medium">
                      "{transcript || 'Listening...'}"
                    </motion.div>
                  )}
                </AnimatePresence>

                {error && (
                  <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-sm text-red-700 font-bold flex gap-2"><AlertCircle size={18} /> {error}</div>
                )}

                <div className="space-y-4">
                  <Input
                    label="Descriptive Address / Area"
                    placeholder="e.g., MG Road, Sector 15 near Metro"
                    value={formData.address}
                    onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                    required
                  />
                  <Input
                    label="Landmark Reference (Optional)"
                    placeholder="e.g., Opposite Apollo Hospital"
                    value={formData.landmark}
                    onChange={(e) => setFormData({ ...formData, landmark: e.target.value })}
                  />

                  <div>
                    <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">Estimated Severity</label>
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-2">
                      {['MINOR', 'MODERATE', 'SEVERE', 'CRITICAL'].map((sev) => (
                        <button
                          key={sev}
                          type="button"
                          onClick={() => setFormData({ ...formData, severity: sev })}
                          className={`
                            p-3 rounded-xl text-xs font-black transition-all border-2
                            ${formData.severity === sev
                               ? sev === 'CRITICAL' ? 'bg-red-50 text-red-700 border-red-500 shadow-sm' 
                               : sev === 'SEVERE' ? 'bg-orange-50 text-orange-700 border-orange-500 shadow-sm'
                               : sev === 'MODERATE' ? 'bg-amber-50 text-amber-700 border-amber-500 shadow-sm'
                               : 'bg-green-50 text-green-700 border-green-500 shadow-sm'
                               : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300'
                            }
                          `}
                        >
                          {sev}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">Leak Source</label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-sm text-slate-800"
                      >
                        <option value="PIPE_BURST">Main Pipe Burst</option>
                        <option value="TAP_LEAK">Public Tap / Hydrant</option>
                        <option value="UNDERGROUND">Underground Seepage</option>
                        <option value="VALVE_LEAK">Valve Malfunction</option>
                        <option value="METER_LEAK">Meter Leak</option>
                        <option value="OTHER">Other Type</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-black uppercase tracking-wider text-slate-500 mb-2">Water Flow Rate</label>
                      <select
                        value={formData.flowRate}
                        onChange={(e) => setFormData({ ...formData, flowRate: e.target.value })}
                        className="w-full p-3.5 border-2 border-slate-200 rounded-xl focus:outline-none focus:ring-4 focus:ring-blue-500/20 focus:border-blue-500 transition-all bg-white font-medium text-sm text-slate-800"
                      >
                        <option value="DRIP">Slow Dripping</option>
                        <option value="STREAM">Steady Stream</option>
                        <option value="GUSH">Heavy Gushing</option>
                        <option value="FLOOD">Flooding Area</option>
                      </select>
                    </div>
                  </div>

                  <Input
                    label="Additional Field Notes"
                    placeholder="Provide any context that helps crews... Or dictate with the Mic block above"
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>

                <div className="flex gap-3 pt-6 border-t border-slate-100">
                  <Button type="button" onClick={() => setStep(2)} variant="secondary" className="w-1/3 py-4 rounded-xl font-bold bg-slate-100 text-slate-600">Back</Button>
                  <Button type="submit" isLoading={isSubmitting} className="flex-1 py-4 text-base font-black tracking-wide shadow-xl shadow-blue-500/20 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl">
                    Submit & Save Water
                  </Button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
