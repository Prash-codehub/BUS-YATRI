import { useState, useEffect } from 'react';
import Voice from '@react-native-voice/voice';

const useVoiceRecognition = () => {
  const [isListening, setIsListening] = useState(false);
  const [recognizedText, setRecognizedText] = useState('');
  const [error, setError] = useState('');

  const onSpeechResults = (e) => {
    if (e.value && e.value.length > 0) {
      setRecognizedText(e.value[0]);
    }
  };

  const onSpeechError = (e) => {
    setError(JSON.stringify(e.error));
    setIsListening(false);
  };

  const onSpeechEnd = () => {
    setIsListening(false);
  };

  const startListening = async () => {
    setIsListening(true);
    setRecognizedText('');
    setError('');
    try {
      await Voice.start('en-US');
      setTimeout(() => {
        if (isListening) {
          stopListening();
        }
      }, 5000);
    } catch (e) {
      console.error('Error starting voice recognition:', e);
      setIsListening(false);
    }
  };

  const stopListening = async () => {
    try {
      await Voice.stop();
      setIsListening(false);
    } catch (e) {
      console.error('Error stopping voice recognition:', e);
    }
  };

  useEffect(() => {
    Voice.onSpeechError = onSpeechError;
    Voice.onSpeechResults = onSpeechResults;
    Voice.onSpeechEnd = onSpeechEnd;

    return () => {
      Voice.destroy().then(Voice.removeAllListeners);
    };
  }, []);

  return {
    isListening,
    recognizedText,
    error,
    startListening,
    stopListening,
  };
};

export default useVoiceRecognition;