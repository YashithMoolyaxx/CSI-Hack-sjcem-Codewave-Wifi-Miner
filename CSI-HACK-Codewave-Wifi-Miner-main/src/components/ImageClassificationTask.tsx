import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { CheckSquare, Image as ImageIcon, Loader2 } from 'lucide-react';

interface ImageClassificationTaskProps {
  onComplete: (earned: number) => void;
  onCancel: () => void;
}

interface CaptchaImage {
  id: number;
  url: string;
  correctLabel: string;
  options: string[];
}

const ImageClassificationTask = ({ onComplete, onCancel }: ImageClassificationTaskProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [correctCount, setCorrectCount] = useState(0);

  const captchaImages: CaptchaImage[] = [
    {
      id: 1,
      url: "https://images.unsplash.com/photo-1574158622682-e40e69881006?w=300&h=200&fit=crop",
      correctLabel: "Cat",
      options: ["Dog", "Cat", "Bird", "Fish"]
    },
    {
      id: 2,
      url: "https://images.unsplash.com/photo-1449824913935-59a10b8d2000?w=300&h=200&fit=crop",
      correctLabel: "Car",
      options: ["Truck", "Car", "Bicycle", "Bus"]
    },
    {
      id: 3,
      url: "https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=300&h=200&fit=crop",
      correctLabel: "Mountain",
      options: ["Ocean", "Desert", "Mountain", "Forest"]
    },
    {
      id: 4,
      url: "https://images.unsplash.com/photo-1569718212165-3a8278d5f624?w=300&h=200&fit=crop",
      correctLabel: "Airplane",
      options: ["Train", "Airplane", "Ship", "Helicopter"]
    }
  ];

  const handleAnswerSelect = (answer: string) => {
    const newAnswers = [...selectedAnswers];
    newAnswers[currentImageIndex] = answer;
    setSelectedAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentImageIndex < captchaImages.length - 1) {
      setCurrentImageIndex(currentImageIndex + 1);
    } else {
      // Calculate results
      calculateResults();
    }
  };

  const calculateResults = async () => {
    setIsProcessing(true);
    
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    let correct = 0;
    captchaImages.forEach((image, index) => {
      if (selectedAnswers[index] === image.correctLabel) {
        correct++;
      }
    });
    
    setCorrectCount(correct);
    setShowResults(true);
    setIsProcessing(false);
  };

  const completeTask = () => {
    // Award credits based on correct answers
    const baseCredits = 15; // Base credits per image
    const bonusCredits = correctCount === captchaImages.length ? 25 : 0; // Bonus for perfect score
    const totalCredits = (correctCount * baseCredits) + bonusCredits;
    
    onComplete(totalCredits);
  };

  const currentImage = captchaImages[currentImageIndex];
  const isLastImage = currentImageIndex === captchaImages.length - 1;

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-md p-6">
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-gradient-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckSquare className="w-6 h-6 text-white" />
          </div>
          <h3 className="text-xl font-semibold mb-2">Image Classification CAPTCHA</h3>
          <p className="text-sm text-muted-foreground">
            {showResults ? 'Task Complete!' : `Identify what you see in each image (${currentImageIndex + 1}/${captchaImages.length})`}
          </p>
        </div>

        <div className="space-y-4">
          {showResults ? (
            <div className="text-center space-y-4">
              <div className="p-6 bg-success/10 border border-success/20 rounded-lg">
                <p className="text-lg font-semibold text-success mb-2">
                  Results: {correctCount}/{captchaImages.length} Correct
                </p>
                <p className="text-sm text-muted-foreground">
                  You earned {(correctCount * 15) + (correctCount === captchaImages.length ? 25 : 0)} credits!
                  {correctCount === captchaImages.length && (
                    <span className="block text-success font-medium mt-1">🎉 Perfect score bonus!</span>
                  )}
                </p>
              </div>
              
              <Button onClick={completeTask} className="w-full gradient-success">
                Claim Reward
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Current Image */}
              <div className="relative">
                <img 
                  src={currentImage.url}
                  alt={`Classification task ${currentImageIndex + 1}`}
                  className="w-full h-48 object-cover rounded-lg"
                />
                {isProcessing && (
                  <div className="absolute inset-0 bg-black/50 flex items-center justify-center rounded-lg">
                    <Loader2 className="w-8 h-8 text-white animate-spin" />
                  </div>
                )}
              </div>
              
              {/* Question */}
              <div className="text-center">
                <Label className="text-base font-medium">
                  What do you see in this image?
                </Label>
              </div>
              
              {/* Answer Options */}
              <div className="grid grid-cols-2 gap-3">
                {currentImage.options.map((option) => (
                  <Button
                    key={option}
                    variant={selectedAnswers[currentImageIndex] === option ? "default" : "outline"}
                    onClick={() => handleAnswerSelect(option)}
                    className={selectedAnswers[currentImageIndex] === option ? "gradient-primary" : ""}
                  >
                    {option}
                  </Button>
                ))}
              </div>
              
              {/* Progress */}
              <div className="flex justify-between items-center text-xs text-muted-foreground">
                <span>Progress</span>
                <span>{currentImageIndex + 1} of {captchaImages.length}</span>
              </div>
              <div className="w-full bg-muted rounded-full h-2">
                <div 
                  className="gradient-primary h-2 rounded-full transition-all duration-300"
                  style={{ width: `${((currentImageIndex + 1) / captchaImages.length) * 100}%` }}
                />
              </div>
            </div>
          )}

          {!showResults && (
            <div className="flex gap-3">
              <Button 
                onClick={onCancel} 
                variant="outline" 
                className="flex-1"
                disabled={isProcessing}
              >
                Cancel
              </Button>
              
              <Button 
                onClick={handleNext}
                className="flex-1 gradient-primary"
                disabled={!selectedAnswers[currentImageIndex] || isProcessing}
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  isLastImage ? 'Submit Answers' : 'Next Image'
                )}
              </Button>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default ImageClassificationTask;