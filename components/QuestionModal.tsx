import React, { useState, useEffect } from 'react';
import { Question } from '../types';

interface QuestionModalProps {
  question: Question;
  onAnswer: (isCorrect: boolean) => void;
  onClose: () => void;
}

const QuestionModal: React.FC<QuestionModalProps> = ({ question, onAnswer, onClose }) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  const handleOptionClick = (option: string) => {
    if (isSubmitted) return;
    setSelectedOption(option);
    setIsSubmitted(true);
    
    // Submit answer immediately so score counts even if timer runs out during feedback
    const isCorrect = option === question.answer;
    onAnswer(isCorrect);
  };

  useEffect(() => {
    if (isSubmitted) {
      // Delay closing to show feedback
      const timer = setTimeout(() => {
        onClose();
      }, 3000); // Show result for 3 seconds

      return () => clearTimeout(timer);
    }
  }, [isSubmitted, onClose]);

  return (
    <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl max-w-2xl w-full overflow-hidden border-4 border-slate-800">
        
        {/* Header */}
        <div className="bg-slate-100 p-6 border-b border-slate-200 text-center">
          <h3 className="text-xl font-bold text-slate-500 uppercase tracking-widest">{question.category}</h3>
          <div className="flex justify-center mt-2">
            <span className={`px-4 py-1 rounded-full text-white font-bold text-sm
              ${question.points === 1 ? 'bg-blue-400' : question.points === 2 ? 'bg-purple-500' : 'bg-rose-500'}
            `}>
              {question.points} {question.points === 1 ? 'Point' : 'Points'}
            </span>
          </div>
        </div>

        {/* Question Body */}
        <div className="p-8 text-center">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-800 mb-8 leading-tight">
            {question.question}
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {question.options.map((option, idx) => {
              let btnClass = "bg-slate-50 hover:bg-slate-100 border-2 border-slate-200 text-slate-700";
              
              if (isSubmitted) {
                if (option === question.answer) {
                  btnClass = "bg-green-100 border-green-500 text-green-800 shadow-[0_0_15px_rgba(34,197,94,0.4)]";
                } else if (option === selectedOption) {
                  btnClass = "bg-red-100 border-red-500 text-red-800";
                } else {
                  btnClass = "bg-slate-50 border-slate-100 text-slate-300 opacity-50";
                }
              }

              return (
                <button
                  key={idx}
                  onClick={() => handleOptionClick(option)}
                  disabled={isSubmitted}
                  className={`p-4 rounded-xl text-lg font-medium transition-all duration-300 transform active:scale-95 ${btnClass}`}
                >
                  {option}
                </button>
              );
            })}
          </div>

          {/* Feedback Message */}
          {isSubmitted && (
            <div className="mt-8 animate-in slide-in-from-bottom-4 fade-in duration-300">
              {selectedOption === question.answer ? (
                <div className="text-green-600 font-bold text-xl flex items-center justify-center gap-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                  </svg>
                  Correct! +{question.points}
                </div>
              ) : (
                <div className="text-red-500 font-bold text-xl flex items-center justify-center gap-2">
                   <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                  </svg>
                  Wrong! -{question.points}
                </div>
              )}
              {selectedOption !== question.answer && (
                <p className="text-slate-500 mt-2">The correct answer was: <span className="font-bold">{question.answer}</span></p>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default QuestionModal;