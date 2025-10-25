import { useState, useEffect } from "react";
import AdminLayout from "@/components/AdminLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { PlusCircle, Upload, FileText, Edit, Trash2, Eye, BookOpen } from "lucide-react";
import axios from "axios";
import { toast } from "sonner";

interface PracticeTopic {
  id: number;
  name: string;
  description: string;
  isActive: boolean;
  questionCount: number;
  mcqCount: number;
  codingCount: number;
  createdAt: string;
}

interface Question {
  id: number;
  question: string;
  questionType: 'mcq' | 'coding';
  options?: any;
  correctAnswer: string;
  explanation: string;
  difficulty: 'easy' | 'medium' | 'hard';
  testCases?: string;
  constraints?: string;
}

const AdminPracticeTopics = () => {
  return null; // Hidden
  const [topics, setTopics] = useState<PracticeTopic[]>([]);
  const [selectedTopic, setSelectedTopic] = useState<PracticeTopic | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [loading, setLoading] = useState(false);
  const [showCreateTopic, setShowCreateTopic] = useState(false);
  const [showAddQuestion, setShowAddQuestion] = useState(false);
  const [showUpload, setShowUpload] = useState(false);
  
  const [newTopic, setNewTopic] = useState({
    name: "",
    description: ""
  });

  const [newQuestion, setNewQuestion] = useState({
    question: "",
    questionType: "mcq" as "mcq" | "coding",
    options: { A: "", B: "", C: "", D: "" },
    correctAnswer: "",
    explanation: "",
    difficulty: "medium" as "easy" | "medium" | "hard",
    testCases: "",
    constraints: ""
  });

  const [uploadFile, setUploadFile] = useState<File | null>(null);

  useEffect(() => {
    fetchTopics();
  }, []);

  const fetchTopics = async () => {
    try {
      setLoading(true);
      const response = await axios.get("http://localhost:5000/api/enhanced-practice/admin/topics");
      setTopics(response.data.data || []);
    } catch (error) {
      console.error("Error fetching topics:", error);
      toast.error("Failed to load topics");
    } finally {
      setLoading(false);
    }
  };

  const fetchTopicQuestions = async (topicId: number) => {
    try {
      setLoading(true);
      const response = await axios.get(`http://localhost:5000/api/enhanced-practice/admin/topics/${topicId}/questions`);
      setQuestions(response.data.data.questions || []);
    } catch (error) {
      console.error("Error fetching questions:", error);
      toast.error("Failed to load questions");
    } finally {
      setLoading(false);
    }
  };

  const handleCreateTopic = async () => {
    try {
      if (!newTopic.name.trim()) {
        toast.error("Topic name is required");
        return;
      }

      setLoading(true);
      const response = await axios.post("http://localhost:5000/api/enhanced-practice/admin/topics", newTopic);
      
      setTopics(prev => [response.data.data, ...prev]);
      setNewTopic({ name: "", description: "" });
      setShowCreateTopic(false);
      toast.success("Topic created successfully");
    } catch (error: any) {
      console.error("Error creating topic:", error);
      toast.error(error.response?.data?.error || "Failed to create topic");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteTopic = async (topicId: number) => {
    if (!confirm("Are you sure you want to delete this topic? This will also delete all questions.")) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`http://localhost:5000/api/enhanced-practice/admin/topics/${topicId}`);
      
      setTopics(prev => prev.filter(t => t.id !== topicId));
      if (selectedTopic?.id === topicId) {
        setSelectedTopic(null);
        setQuestions([]);
      }
      toast.success("Topic deleted successfully");
    } catch (error) {
      console.error("Error deleting topic:", error);
      toast.error("Failed to delete topic");
    } finally {
      setLoading(false);
    }
  };

  const handleAddQuestion = async () => {
    try {
      if (!selectedTopic || !newQuestion.question.trim() || !newQuestion.correctAnswer.trim()) {
        toast.error("Please fill all required fields");
        return;
      }

      setLoading(true);
      const questionData = {
        ...newQuestion,
        options: newQuestion.questionType === 'mcq' ? JSON.stringify(newQuestion.options) : undefined
      };

      const response = await axios.post(
        `http://localhost:5000/api/enhanced-practice/admin/topics/${selectedTopic.id}/questions`,
        questionData
      );
      
      setQuestions(prev => [response.data.data, ...prev]);
      setNewQuestion({
        question: "",
        questionType: "mcq",
        options: { A: "", B: "", C: "", D: "" },
        correctAnswer: "",
        explanation: "",
        difficulty: "medium",
        testCases: "",
        constraints: ""
      });
      setShowAddQuestion(false);
      toast.success("Question added successfully");
      
      // Update topic question count
      setTopics(prev => prev.map(t => 
        t.id === selectedTopic.id 
          ? { ...t, questionCount: t.questionCount + 1, mcqCount: newQuestion.questionType === 'mcq' ? t.mcqCount + 1 : t.mcqCount, codingCount: newQuestion.questionType === 'coding' ? t.codingCount + 1 : t.codingCount }
          : t
      ));
    } catch (error: any) {
      console.error("Error adding question:", error);
      toast.error(error.response?.data?.error || "Failed to add question");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadQuestions = async () => {
    try {
      if (!selectedTopic || !uploadFile) {
        toast.error("Please select a file");
        return;
      }

      setLoading(true);
      const formData = new FormData();
      formData.append('file', uploadFile);

      const response = await axios.post(
        `http://localhost:5000/api/enhanced-practice/admin/topics/${selectedTopic.id}/upload`,
        formData,
        {
          headers: { 'Content-Type': 'multipart/form-data' }
        }
      );
      
      toast.success(response.data.message);
      setUploadFile(null);
      setShowUpload(false);
      fetchTopicQuestions(selectedTopic.id);
      fetchTopics(); // Refresh to update counts
    } catch (error: any) {
      console.error("Error uploading questions:", error);
      toast.error(error.response?.data?.error || "Failed to upload questions");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteQuestion = async (questionId: number) => {
    if (!confirm("Are you sure you want to delete this question?")) {
      return;
    }

    try {
      setLoading(true);
      await axios.delete(`http://localhost:5000/api/enhanced-practice/admin/questions/${questionId}`);
      
      setQuestions(prev => prev.filter(q => q.id !== questionId));
      toast.success("Question deleted successfully");
      
      // Update topic question count
      if (selectedTopic) {
        setTopics(prev => prev.map(t => 
          t.id === selectedTopic.id 
            ? { ...t, questionCount: Math.max(0, t.questionCount - 1) }
            : t
        ));
      }
    } catch (error) {
      console.error("Error deleting question:", error);
      toast.error("Failed to delete question");
    } finally {
      setLoading(false);
    }
  };

  const downloadTemplate = () => {
    const link = document.createElement('a');
    link.href = 'http://localhost:5000/api/test/template/download';
    link.download = 'practice-question-template.xlsx';
    link.click();
  };

  return (
    <AdminLayout>
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold text-primary">Practice Management</h1>
            <p className="text-gray-600 mt-2">Manage practice topics and questions</p>
          </div>
          <Dialog open={showCreateTopic} onOpenChange={setShowCreateTopic}>
            <DialogTrigger asChild>
              <Button>
                <PlusCircle className="w-4 h-4 mr-2" />
                Create Topic
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Practice Topic</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Topic Name"
                  value={newTopic.name}
                  onChange={(e) => setNewTopic(prev => ({ ...prev, name: e.target.value }))}
                />
                <Textarea
                  placeholder="Description (optional)"
                  value={newTopic.description}
                  onChange={(e) => setNewTopic(prev => ({ ...prev, description: e.target.value }))}
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" onClick={() => setShowCreateTopic(false)}>
                    Cancel
                  </Button>
                  <Button onClick={handleCreateTopic} disabled={loading}>
                    {loading ? "Creating..." : "Create Topic"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Topics List */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Practice Topics ({topics.length})
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {loading && topics.length === 0 ? (
                  <div className="text-center py-4">Loading...</div>
                ) : topics.length === 0 ? (
                  <div className="text-center py-4 text-gray-500">
                    No topics found. Create your first topic!
                  </div>
                ) : (
                  topics.map((topic) => (
                    <div
                      key={topic.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-all ${
                        selectedTopic?.id === topic.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => {
                        setSelectedTopic(topic);
                        fetchTopicQuestions(topic.id);
                      }}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold text-gray-900 truncate">{topic.name}</h3>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteTopic(topic.id);
                            }}
                            className="text-red-600 hover:text-red-800"
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        </div>
                      </div>
                      
                      {topic.description && (
                        <p className="text-sm text-gray-600 mb-2 line-clamp-2">{topic.description}</p>
                      )}
                      
                      <div className="flex gap-2 flex-wrap">
                        <Badge variant="secondary" className="text-xs">
                          {topic.questionCount} Questions
                        </Badge>
                        {topic.mcqCount > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {topic.mcqCount} MCQ
                          </Badge>
                        )}
                        {topic.codingCount > 0 && (
                          <Badge variant="outline" className="text-xs">
                            {topic.codingCount} Coding
                          </Badge>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </CardContent>
            </Card>
          </div>

          {/* Questions Management */}
          <div className="lg:col-span-2">
            {selectedTopic ? (
              <Card>
                <CardHeader>
                  <div className="flex justify-between items-center">
                    <div>
                      <CardTitle>{selectedTopic.name}</CardTitle>
                      <p className="text-sm text-gray-600 mt-1">{questions.length} questions</p>
                    </div>
                    <div className="flex gap-2">
                      <Dialog open={showUpload} onOpenChange={setShowUpload}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Excel
                          </Button>
                        </DialogTrigger>
                        <DialogContent>
                          <DialogHeader>
                            <DialogTitle>Upload Questions from Excel</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4">
                            <div className="text-sm text-gray-600">
                              <p>Upload questions in bulk using an Excel file.</p>
                              <Button
                                variant="link"
                                onClick={downloadTemplate}
                                className="p-0 h-auto text-blue-600"
                              >
                                <FileText className="w-4 h-4 mr-1" />
                                Download Template
                              </Button>
                            </div>
                            <Input
                              type="file"
                              accept=".xlsx,.xls"
                              onChange={(e) => setUploadFile(e.target.files?.[0] || null)}
                            />
                            <div className="flex justify-end gap-2">
                              <Button variant="outline" onClick={() => setShowUpload(false)}>
                                Cancel
                              </Button>
                              <Button onClick={handleUploadQuestions} disabled={loading || !uploadFile}>
                                {loading ? "Uploading..." : "Upload"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>

                      <Dialog open={showAddQuestion} onOpenChange={setShowAddQuestion}>
                        <DialogTrigger asChild>
                          <Button size="sm">
                            <PlusCircle className="w-4 h-4 mr-2" />
                            Add Question
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-2xl">
                          <DialogHeader>
                            <DialogTitle>Add New Question</DialogTitle>
                          </DialogHeader>
                          <div className="space-y-4 max-h-96 overflow-y-auto">
                            <div className="grid grid-cols-2 gap-4">
                              <Select
                                value={newQuestion.questionType}
                                onValueChange={(value: "mcq" | "coding") => 
                                  setNewQuestion(prev => ({ ...prev, questionType: value }))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="mcq">Multiple Choice</SelectItem>
                                  <SelectItem value="coding">Coding</SelectItem>
                                </SelectContent>
                              </Select>

                              <Select
                                value={newQuestion.difficulty}
                                onValueChange={(value: "easy" | "medium" | "hard") => 
                                  setNewQuestion(prev => ({ ...prev, difficulty: value }))
                                }
                              >
                                <SelectTrigger>
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  <SelectItem value="easy">Easy</SelectItem>
                                  <SelectItem value="medium">Medium</SelectItem>
                                  <SelectItem value="hard">Hard</SelectItem>
                                </SelectContent>
                              </Select>
                            </div>

                            <Textarea
                              placeholder="Question"
                              value={newQuestion.question}
                              onChange={(e) => setNewQuestion(prev => ({ ...prev, question: e.target.value }))}
                              rows={3}
                            />

                            {newQuestion.questionType === 'mcq' ? (
                              <>
                                <div className="grid grid-cols-2 gap-2">
                                  <Input
                                    placeholder="Option A"
                                    value={newQuestion.options.A}
                                    onChange={(e) => setNewQuestion(prev => ({
                                      ...prev,
                                      options: { ...prev.options, A: e.target.value }
                                    }))}
                                  />
                                  <Input
                                    placeholder="Option B"
                                    value={newQuestion.options.B}
                                    onChange={(e) => setNewQuestion(prev => ({
                                      ...prev,
                                      options: { ...prev.options, B: e.target.value }
                                    }))}
                                  />
                                  <Input
                                    placeholder="Option C"
                                    value={newQuestion.options.C}
                                    onChange={(e) => setNewQuestion(prev => ({
                                      ...prev,
                                      options: { ...prev.options, C: e.target.value }
                                    }))}
                                  />
                                  <Input
                                    placeholder="Option D"
                                    value={newQuestion.options.D}
                                    onChange={(e) => setNewQuestion(prev => ({
                                      ...prev,
                                      options: { ...prev.options, D: e.target.value }
                                    }))}
                                  />
                                </div>
                                <Input
                                  placeholder="Correct Answer (A, B, C, or D)"
                                  value={newQuestion.correctAnswer}
                                  onChange={(e) => setNewQuestion(prev => ({ ...prev, correctAnswer: e.target.value }))}
                                />
                              </>
                            ) : (
                              <>
                                <Textarea
                                  placeholder="Test Cases (JSON format)"
                                  value={newQuestion.testCases}
                                  onChange={(e) => setNewQuestion(prev => ({ ...prev, testCases: e.target.value }))}
                                  rows={3}
                                />
                                <Textarea
                                  placeholder="Constraints"
                                  value={newQuestion.constraints}
                                  onChange={(e) => setNewQuestion(prev => ({ ...prev, constraints: e.target.value }))}
                                  rows={2}
                                />
                                <Input
                                  placeholder="Expected Output/Solution"
                                  value={newQuestion.correctAnswer}
                                  onChange={(e) => setNewQuestion(prev => ({ ...prev, correctAnswer: e.target.value }))}
                                />
                              </>
                            )}

                            <Textarea
                              placeholder="Explanation (optional)"
                              value={newQuestion.explanation}
                              onChange={(e) => setNewQuestion(prev => ({ ...prev, explanation: e.target.value }))}
                              rows={2}
                            />

                            <div className="flex justify-end gap-2">
                              <Button variant="outline" onClick={() => setShowAddQuestion(false)}>
                                Cancel
                              </Button>
                              <Button onClick={handleAddQuestion} disabled={loading}>
                                {loading ? "Adding..." : "Add Question"}
                              </Button>
                            </div>
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {loading && questions.length === 0 ? (
                    <div className="text-center py-8">Loading questions...</div>
                  ) : questions.length === 0 ? (
                    <div className="text-center py-8 text-gray-500">
                      No questions found. Add your first question!
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {questions.map((question, index) => (
                        <div key={question.id} className="border rounded-lg p-4">
                          <div className="flex justify-between items-start mb-2">
                            <div className="flex gap-2">
                              <Badge variant={question.questionType === 'mcq' ? 'default' : 'secondary'}>
                                {question.questionType.toUpperCase()}
                              </Badge>
                              <Badge variant="outline">{question.difficulty}</Badge>
                            </div>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleDeleteQuestion(question.id)}
                              className="text-red-600 hover:text-red-800"
                            >
                              <Trash2 className="w-4 h-4" />
                            </Button>
                          </div>
                          
                          <p className="text-sm font-medium mb-2">
                            Q{index + 1}: {question.question}
                          </p>
                          
                          {question.questionType === 'mcq' && question.options && (
                            <div className="text-xs text-gray-600 space-y-1">
                              {Object.entries(JSON.parse(question.options)).map(([key, value]) => (
                                <div key={key} className={key === question.correctAnswer ? 'font-semibold text-green-600' : ''}>
                                  {key}: {value as string}
                                </div>
                              ))}
                            </div>
                          )}
                          
                          {question.explanation && (
                            <p className="text-xs text-gray-500 mt-2">
                              <strong>Explanation:</strong> {question.explanation}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card>
                <CardContent className="flex items-center justify-center h-64">
                  <div className="text-center text-gray-500">
                    <BookOpen className="w-12 h-12 mx-auto mb-4 opacity-50" />
                    <p>Select a topic to manage questions</p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </AdminLayout>
  );
};

export default AdminPracticeTopics;