import React, { useState } from 'react';
import { Plus, Trash2, Edit, Save, X } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

interface Question {
  id: string;
  type: 'mcq' | 'true-false' | 'short-answer' | 'essay';
  question: string;
  options?: string[];
  correctAnswer: string | number;
  explanation?: string;
  points: number;
}

interface QuizBuilderProps {
  questions: Question[];
  onChange: (questions: Question[]) => void;
  quizSettings: {
    passingScore: number;
    maxAttempts: number;
    timeLimit?: number;
    randomizeQuestions: boolean;
  };
  onSettingsChange: (settings: any) => void;
}

const QuizBuilder: React.FC<QuizBuilderProps> = ({
  questions,
  onChange,
  quizSettings,
  onSettingsChange
}) => {
  const [editingQuestion, setEditingQuestion] = useState<string | null>(null);
  const [newQuestion, setNewQuestion] = useState<Partial<Question>>({
    type: 'mcq',
    question: '',
    options: ['', '', '', ''],
    correctAnswer: 0,
    points: 1
  });

  const addQuestion = () => {
    const question: Question = {
      id: Date.now().toString(),
      type: newQuestion.type as Question['type'],
      question: newQuestion.question || '',
      options: newQuestion.type === 'mcq' ? newQuestion.options : undefined,
      correctAnswer: newQuestion.correctAnswer || 0,
      explanation: newQuestion.explanation,
      points: newQuestion.points || 1
    };
    
    onChange([...questions, question]);
    setNewQuestion({
      type: 'mcq',
      question: '',
      options: ['', '', '', ''],
      correctAnswer: 0,
      points: 1
    });
  };

  const updateQuestion = (id: string, updates: Partial<Question>) => {
    onChange(questions.map(q => q.id === id ? { ...q, ...updates } : q));
  };

  const deleteQuestion = (id: string) => {
    onChange(questions.filter(q => q.id !== id));
  };

  const renderQuestionForm = (question: Partial<Question>, isNew = false) => (
    <div className="space-y-4 p-4 border border-gray-200 rounded-lg bg-gray-50">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-medium mb-2">Question Type</label>
          <select
            value={question.type}
            onChange={(e) => isNew 
              ? setNewQuestion({ ...newQuestion, type: e.target.value as Question['type'] })
              : updateQuestion(question.id!, { type: e.target.value as Question['type'] })
            }
            className="w-full px-3 py-2 border border-gray-300 rounded-md"
          >
            <option value="mcq">Multiple Choice</option>
            <option value="true-false">True/False</option>
            <option value="short-answer">Short Answer</option>
            <option value="essay">Essay</option>
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-2">Points</label>
          <Input
            type="number"
            min="1"
            value={question.points}
            onChange={(e) => isNew
              ? setNewQuestion({ ...newQuestion, points: parseInt(e.target.value) })
              : updateQuestion(question.id!, { points: parseInt(e.target.value) })
            }
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium mb-2">Question</label>
        <Textarea
          value={question.question}
          onChange={(e) => isNew
            ? setNewQuestion({ ...newQuestion, question: e.target.value })
            : updateQuestion(question.id!, { question: e.target.value })
          }
          placeholder="Enter your question here..."
          rows={3}
        />
      </div>

      {question.type === 'mcq' && (
        <div>
          <label className="block text-sm font-medium mb-2">Options</label>
          <div className="space-y-2">
            {question.options?.map((option, index) => (
              <div key={index} className="flex items-center gap-2">
                <input
                  type="radio"
                  name={`correct-${question.id || 'new'}`}
                  checked={question.correctAnswer === index}
                  onChange={() => isNew
                    ? setNewQuestion({ ...newQuestion, correctAnswer: index })
                    : updateQuestion(question.id!, { correctAnswer: index })
                  }
                />
                <Input
                  value={option}
                  onChange={(e) => {
                    const newOptions = [...(question.options || [])];
                    newOptions[index] = e.target.value;
                    isNew
                      ? setNewQuestion({ ...newQuestion, options: newOptions })
                      : updateQuestion(question.id!, { options: newOptions });
                  }}
                  placeholder={`Option ${index + 1}`}
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {question.type === 'true-false' && (
        <div>
          <label className="block text-sm font-medium mb-2">Correct Answer</label>
          <div className="flex gap-4">
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`tf-${question.id || 'new'}`}
                checked={question.correctAnswer === 'true'}
                onChange={() => isNew
                  ? setNewQuestion({ ...newQuestion, correctAnswer: 'true' })
                  : updateQuestion(question.id!, { correctAnswer: 'true' })
                }
              />
              True
            </label>
            <label className="flex items-center gap-2">
              <input
                type="radio"
                name={`tf-${question.id || 'new'}`}
                checked={question.correctAnswer === 'false'}
                onChange={() => isNew
                  ? setNewQuestion({ ...newQuestion, correctAnswer: 'false' })
                  : updateQuestion(question.id!, { correctAnswer: 'false' })
                }
              />
              False
            </label>
          </div>
        </div>
      )}

      <div>
        <label className="block text-sm font-medium mb-2">Explanation (Optional)</label>
        <Textarea
          value={question.explanation || ''}
          onChange={(e) => isNew
            ? setNewQuestion({ ...newQuestion, explanation: e.target.value })
            : updateQuestion(question.id!, { explanation: e.target.value })
          }
          placeholder="Explain the correct answer..."
          rows={2}
        />
      </div>

      <div className="flex gap-2">
        {isNew ? (
          <Button onClick={addQuestion} disabled={!question.question}>
            <Plus className="w-4 h-4 mr-2" />
            Add Question
          </Button>
        ) : (
          <Button onClick={() => setEditingQuestion(null)}>
            <Save className="w-4 h-4 mr-2" />
            Save
          </Button>
        )}
        {!isNew && (
          <Button variant="outline" onClick={() => setEditingQuestion(null)}>
            <X className="w-4 h-4 mr-2" />
            Cancel
          </Button>
        )}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Quiz Settings */}
      <div className="bg-blue-50 p-4 rounded-lg">
        <h3 className="font-semibold text-blue-900 mb-4">Quiz Settings</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium mb-2">Passing Score (%)</label>
            <Input
              type="number"
              min="0"
              max="100"
              value={quizSettings.passingScore}
              onChange={(e) => onSettingsChange({
                ...quizSettings,
                passingScore: parseInt(e.target.value)
              })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Max Attempts</label>
            <Input
              type="number"
              min="1"
              value={quizSettings.maxAttempts}
              onChange={(e) => onSettingsChange({
                ...quizSettings,
                maxAttempts: parseInt(e.target.value)
              })}
            />
          </div>
          <div>
            <label className="block text-sm font-medium mb-2">Time Limit (minutes)</label>
            <Input
              type="number"
              min="0"
              value={quizSettings.timeLimit || ''}
              onChange={(e) => onSettingsChange({
                ...quizSettings,
                timeLimit: e.target.value ? parseInt(e.target.value) : undefined
              })}
              placeholder="No limit"
            />
          </div>
        </div>
        <div className="mt-4">
          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={quizSettings.randomizeQuestions}
              onChange={(e) => onSettingsChange({
                ...quizSettings,
                randomizeQuestions: e.target.checked
              })}
            />
            Randomize question order
          </label>
        </div>
      </div>

      {/* Existing Questions */}
      <div className="space-y-4">
        <h3 className="font-semibold text-gray-900">Questions ({questions.length})</h3>
        {questions.map((question, index) => (
          <div key={question.id} className="border border-gray-200 rounded-lg p-4">
            {editingQuestion === question.id ? (
              renderQuestionForm(question)
            ) : (
              <div>
                <div className="flex justify-between items-start mb-2">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline">{question.type.toUpperCase()}</Badge>
                    <span className="text-sm text-gray-500">Question {index + 1}</span>
                    <Badge variant="secondary">{question.points} pts</Badge>
                  </div>
                  <div className="flex gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setEditingQuestion(question.id)}
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteQuestion(question.id)}
                      className="text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <p className="font-medium mb-2">{question.question}</p>
                {question.options && (
                  <div className="space-y-1">
                    {question.options.map((option, optIndex) => (
                      <div
                        key={optIndex}
                        className={`text-sm p-2 rounded ${
                          question.correctAnswer === optIndex
                            ? 'bg-green-100 text-green-800'
                            : 'bg-gray-100'
                        }`}
                      >
                        {String.fromCharCode(65 + optIndex)}. {option}
                      </div>
                    ))}
                  </div>
                )}
                {question.explanation && (
                  <p className="text-sm text-gray-600 mt-2 italic">
                    Explanation: {question.explanation}
                  </p>
                )}
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Add New Question */}
      <div>
        <h3 className="font-semibold text-gray-900 mb-4">Add New Question</h3>
        {renderQuestionForm(newQuestion, true)}
      </div>
    </div>
  );
};

export default QuizBuilder;