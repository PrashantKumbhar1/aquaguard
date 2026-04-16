import { useState, useCallback, useRef, useEffect } from 'react';

interface VoiceResult {
  transcript: string;
  isListening: boolean;
  error: string | null;
}

export const useVoiceRecognition = () => {
  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setError('Voice recognition not supported in this browser');
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-IN';

    recognition.onresult = (event: any) => {
      let finalTranscript = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += t + ' ';
        }
      }
      if (finalTranscript) {
        setTranscript(prev => prev + finalTranscript);
      }
    };

    recognition.onerror = (event: any) => {
      setError(`Voice error: ${event.error}`);
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognitionRef.current = recognition;
  }, []);

  const startListening = useCallback(() => {
    if (recognitionRef.current) {
      setError(null);
      setTranscript('');
      recognitionRef.current.start();
      setIsListening(true);
    }
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
      setIsListening(false);
    }
  }, []);

  // Extract location keywords from transcript
  const extractLocation = useCallback((text: string) => {
    // Common location patterns in Indian English
    const locationPatterns = [
      /(?:near|opposite|beside|behind|next to|in front of|close to)\s+(.+?)(?:\.|,|$)/gi,
      /(?:at|on|along)\s+(.+?)(?:road|street|lane|nagar|colony|sector|block|phase|chowk|market|circle|park|hospital|school|bridge|station|stop)(?:\s|,|\.|$)/gi,
      /(?:sector|block|phase)\s+\d+/gi,
      /(?:MG|NH|SH)\s*(?:Road|Highway)/gi,
    ];

    const locations: string[] = [];
    for (const pattern of locationPatterns) {
      const matches = text.matchAll(pattern);
      for (const match of matches) {
        locations.push(match[0].trim());
      }
    }
    return locations;
  }, []);

  // Parse voice input into form fields
  const parseVoiceToFields = useCallback((text: string) => {
    const lower = text.toLowerCase();
    
    // Detect severity
    let severity = '';
    if (lower.includes('critical') || lower.includes('emergency') || lower.includes('flood')) severity = 'CRITICAL';
    else if (lower.includes('severe') || lower.includes('major') || lower.includes('heavy')) severity = 'SEVERE';
    else if (lower.includes('moderate') || lower.includes('medium')) severity = 'MODERATE';
    else if (lower.includes('minor') || lower.includes('small') || lower.includes('drip')) severity = 'MINOR';

    // Detect flow rate
    let flowRate = '';
    if (lower.includes('flood') || lower.includes('flooding')) flowRate = 'FLOOD';
    else if (lower.includes('gush') || lower.includes('heavy flow') || lower.includes('strong')) flowRate = 'GUSH';
    else if (lower.includes('stream') || lower.includes('steady') || lower.includes('flowing')) flowRate = 'STREAM';
    else if (lower.includes('drip') || lower.includes('slow') || lower.includes('small')) flowRate = 'DRIP';

    // Detect category
    let category = '';
    if (lower.includes('pipe') || lower.includes('burst')) category = 'PIPE_BURST';
    else if (lower.includes('tap') || lower.includes('hydrant')) category = 'TAP_LEAK';
    else if (lower.includes('underground') || lower.includes('seepage')) category = 'UNDERGROUND';
    else if (lower.includes('valve')) category = 'VALVE_LEAK';
    else if (lower.includes('meter')) category = 'METER_LEAK';

    const locations = extractLocation(text);
    const address = locations.length > 0 ? locations.join(', ') : '';
    
    return { severity, flowRate, category, address, description: text };
  }, [extractLocation]);

  return {
    transcript,
    isListening,
    error,
    startListening,
    stopListening,
    parseVoiceToFields,
    setTranscript,
  };
};
