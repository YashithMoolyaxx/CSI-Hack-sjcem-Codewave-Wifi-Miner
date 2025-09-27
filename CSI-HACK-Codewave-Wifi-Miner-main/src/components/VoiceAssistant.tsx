import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Mic, MicOff, Volume2 } from 'lucide-react';
import { toast } from 'react-toastify';

interface VoiceCommand {
  command: string;
  response: string;
  action?: () => void;
}

const VoiceAssistant = () => {
  const [isListening, setIsListening] = useState(false);
  const [isSupported, setIsSupported] = useState(false);
  const [transcript, setTranscript] = useState('');

  useEffect(() => {
    // Check if browser supports speech recognition
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);
  }, []);

  const voiceCommands: VoiceCommand[] = [
    {
      command: 'show credits',
      response: 'Your current balance is displayed on the dashboard',
      action: () => {
        const creditsElement = document.querySelector('[data-credits]');
        if (creditsElement) {
          creditsElement.scrollIntoView({ behavior: 'smooth' });
        }
      }
    },
    {
      command: 'start task',
      response: 'I can help you find available tasks. Check the activity section.',
      action: () => {
        toast.info('Navigate to activities to start earning credits!');
      }
    },
    {
      command: 'help',
      response: 'You can ask me about your credits, start tasks, or get help with the platform.',
      action: () => {
        toast.info('Voice commands: "show credits", "start task", "help"');
      }
    }
  ];

  const startListening = () => {
    if (!isSupported) {
      toast.error('Speech recognition not supported in your browser');
      return;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setIsListening(true);
      setTranscript('Listening...');
    };

    recognition.onresult = (event) => {
      const command = event.results[0][0].transcript.toLowerCase();
      setTranscript(command);
      
      // Find matching command
      const matchedCommand = voiceCommands.find(cmd => 
        command.includes(cmd.command)
      );

      if (matchedCommand) {
        speak(matchedCommand.response);
        matchedCommand.action?.();
      } else {
        speak("I didn't understand that command. Try saying 'help' for available commands.");
      }
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      setIsListening(false);
      toast.error('Voice recognition failed. Please try again.');
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  const speak = (text: string) => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 0.8;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  if (!isSupported) {
    return null;
  }

  return (
    <Card className="p-4 bg-gradient-to-r from-accent/10 to-primary/10">
      <div className="flex items-center gap-4">
        <Button
          onClick={startListening}
          disabled={isListening}
          className={`${isListening ? 'bg-red-500 hover:bg-red-600' : 'gradient-primary'} relative`}
        >
          {isListening ? (
            <>
              <MicOff className="w-4 h-4 mr-2" />
              Listening...
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full animate-pulse" />
            </>
          ) : (
            <>
              <Mic className="w-4 h-4 mr-2" />
              Voice Assistant
            </>
          )}
        </Button>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <Volume2 className="w-4 h-4 text-muted-foreground" />
            <span className="text-sm font-medium">AI Assistant</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {transcript || 'Click the mic and say "help" to get started'}
          </p>
        </div>
      </div>
      
      <div className="mt-3 text-xs text-muted-foreground">
        <p>Try: "show credits" • "start task" • "help"</p>
      </div>
    </Card>
  );
};

// Extend Window interface for TypeScript
declare global {
  interface Window {
    SpeechRecognition: any;
    webkitSpeechRecognition: any;
  }
}

export default VoiceAssistant;