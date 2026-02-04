'use client';

import { useState, useRef, useEffect } from 'react';
import { toast } from '@/components/Toast';

interface VoiceInputProps {
  onVoiceInput: (text: string) => void;
}

export function VoiceInput({ onVoiceInput }: VoiceInputProps) {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(true);
  const recognitionRef = useRef<SpeechRecognition | null>(null);

  useEffect(() => {
    // Check if Speech Recognition is supported
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      setIsSupported(false);
      return;
    }

    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      onVoiceInput(transcript);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      if (event.error === 'not-allowed') {
        toast('Microphone access denied. Enable permissions and try again.', 'error');
      }
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, [onVoiceInput]);

  const toggleListening = () => {
    if (!recognitionRef.current) return;

    if (isListening) {
      recognitionRef.current.stop();
    } else {
      recognitionRef.current.start();
    }
  };

  if (!isSupported) {
    return null; // Hide the button if not supported
  }

  return (
    <button
      type="button"
      onClick={toggleListening}
      className={`absolute right-2 top-1/2 transform -translate-y-1/2 p-2 rounded-md transition-all ${
        isListening
          ? 'text-red-400 hover:text-red-300 animate-pulse'
          : 'text-slate-400 hover:text-white'
      }`}
      title={isListening ? 'Stop recording' : 'Start voice input'}
    >
      {isListening ? (
        <div className="relative">
          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
            <path d="M12 1C10.34 1 9 2.34 9 4V12C9 13.66 10.34 15 12 15C13.66 15 15 13.66 15 12V4C15 2.34 13.66 1 12 1M19 11C19 11.3 18.96 11.59 18.9 11.87L20.38 13.35C20.63 12.95 20.76 12.5 20.76 12H19.24C19.24 11.64 19.17 11.3 19.03 11H19M12 17.3C9.36 17.3 7.18 15.12 7.18 12.42V11H5.66V12.42C5.66 16.28 8.56 19.5 12.24 19.97V22H15.76V19.97C16.84 19.82 17.81 19.39 18.64 18.76L17.22 17.34C16.1 17.81 14.87 17.3 12 17.3Z" />
          </svg>
          <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-ping"></div>
        </div>
      ) : (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
        </svg>
      )}
    </button>
  );
}