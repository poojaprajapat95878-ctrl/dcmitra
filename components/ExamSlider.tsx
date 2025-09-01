import React from 'react';

interface ExamSliderProps {
    exams: string[];
    onExamSelect: (exam: string | null) => void;
    selectedExam: string | null;
}

const ExamSlider: React.FC<ExamSliderProps> = ({ exams, onExamSelect, selectedExam }) => {
    if (exams.length === 0) return null;
    
    // Duplicate the array to create a seamless loop, only if there are enough items
    const extendedExams = exams.length > 5 ? [...exams, ...exams] : exams;
    const animationClass = exams.length > 5 ? 'animate-marquee' : '';

    const handleSelect = (exam: string) => {
        onExamSelect(selectedExam === exam ? null : exam);
    };

    return (
        <div className="relative w-full overflow-hidden group py-2">
            <div 
                className="absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-slate-50 to-transparent dark:from-slate-900"
                aria-hidden="true"
            ></div>
            <div 
                 className="absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-slate-50 to-transparent dark:from-slate-900"
                 aria-hidden="true"
            ></div>
            
            <div className={`flex ${animationClass} group-hover:[animation-play-state:paused]`}>
                {extendedExams.map((exam, index) => (
                    <button 
                        key={index}
                        onClick={() => handleSelect(exam)}
                        className={`flex-shrink-0 mx-3 px-5 py-2 border rounded-lg shadow-sm cursor-pointer transition-all duration-300 hover:shadow-md hover:-translate-y-0.5
                            ${selectedExam === exam 
                                ? 'bg-cyan-100 dark:bg-cyan-900/40 border-cyan-400 dark:border-cyan-500' 
                                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-cyan-400 dark:hover:border-cyan-500 hover:bg-cyan-50 dark:hover:bg-cyan-900/40'
                            }`}
                    >
                        <span className={`text-sm font-bold whitespace-nowrap tracking-tight 
                            ${selectedExam === exam 
                                ? 'text-cyan-700 dark:text-cyan-200' 
                                : 'text-slate-700 dark:text-slate-200'
                            }`}
                        >
                            {exam}
                        </span>
                    </button>
                ))}
            </div>

            <style>{`
                @keyframes marquee {
                    from { transform: translateX(0); }
                    to { transform: translateX(-50%); }
                }
                .animate-marquee {
                    animation: marquee 40s linear infinite;
                }
            `}</style>
        </div>
    );
};

export default ExamSlider;