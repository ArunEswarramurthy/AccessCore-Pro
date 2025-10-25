import React, { useState } from 'react';
import { GripVertical, Plus, Edit, Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Textarea } from '../ui/textarea';
import { Badge } from '../ui/badge';

interface Topic {
  id: string;
  title: string;
  description: string;
  type: 'text' | 'video' | 'document' | 'quiz' | 'test';
  duration: number;
  mandatory: boolean;
  order: number;
}

interface Module {
  id: string;
  title: string;
  description: string;
  topics: Topic[];
  order: number;
}

interface DragDropBuilderProps {
  modules: Module[];
  onChange: (modules: Module[]) => void;
}

const DragDropBuilder: React.FC<DragDropBuilderProps> = ({ modules, onChange }) => {
  const [expandedModules, setExpandedModules] = useState<Set<string>>(new Set());
  const [editingModule, setEditingModule] = useState<string | null>(null);
  const [editingTopic, setEditingTopic] = useState<string | null>(null);
  const [draggedItem, setDraggedItem] = useState<{ type: 'module' | 'topic'; id: string; moduleId?: string } | null>(null);

  const addModule = () => {
    const newModule: Module = {
      id: Date.now().toString(),
      title: 'New Module',
      description: '',
      topics: [],
      order: modules.length
    };
    onChange([...modules, newModule]);
    setEditingModule(newModule.id);
  };

  const updateModule = (id: string, updates: Partial<Module>) => {
    onChange(modules.map(m => m.id === id ? { ...m, ...updates } : m));
  };

  const deleteModule = (id: string) => {
    onChange(modules.filter(m => m.id !== id));
  };

  const addTopic = (moduleId: string) => {
    const newTopic: Topic = {
      id: Date.now().toString(),
      title: 'New Topic',
      description: '',
      type: 'text',
      duration: 10,
      mandatory: true,
      order: 0
    };
    
    onChange(modules.map(m => 
      m.id === moduleId 
        ? { ...m, topics: [...m.topics, { ...newTopic, order: m.topics.length }] }
        : m
    ));
    setEditingTopic(newTopic.id);
  };

  const updateTopic = (moduleId: string, topicId: string, updates: Partial<Topic>) => {
    onChange(modules.map(m => 
      m.id === moduleId 
        ? { ...m, topics: m.topics.map(t => t.id === topicId ? { ...t, ...updates } : t) }
        : m
    ));
  };

  const deleteTopic = (moduleId: string, topicId: string) => {
    onChange(modules.map(m => 
      m.id === moduleId 
        ? { ...m, topics: m.topics.filter(t => t.id !== topicId) }
        : m
    ));
  };

  const handleDragStart = (e: React.DragEvent, type: 'module' | 'topic', id: string, moduleId?: string) => {
    setDraggedItem({ type, id, moduleId });
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: React.DragEvent, targetType: 'module' | 'topic', targetId: string, targetModuleId?: string) => {
    e.preventDefault();
    if (!draggedItem) return;

    // Reorder logic here - simplified for brevity
    console.log('Reordering:', draggedItem, 'to', { targetType, targetId, targetModuleId });
    setDraggedItem(null);
  };

  const toggleModuleExpansion = (moduleId: string) => {
    const newExpanded = new Set(expandedModules);
    if (newExpanded.has(moduleId)) {
      newExpanded.delete(moduleId);
    } else {
      newExpanded.add(moduleId);
    }
    setExpandedModules(newExpanded);
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      text: '📝',
      video: '🎥',
      document: '📄',
      quiz: '🧠',
      test: '🏆'
    };
    return icons[type as keyof typeof icons] || '📝';
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Course Structure</h3>
        <Button onClick={addModule} className="bg-blue-600 hover:bg-blue-700">
          <Plus className="w-4 h-4 mr-2" />
          Add Module
        </Button>
      </div>

      <div className="space-y-4">
        {modules.sort((a, b) => a.order - b.order).map((module, moduleIndex) => (
          <div
            key={module.id}
            className="border border-gray-200 rounded-lg bg-white shadow-sm"
            draggable
            onDragStart={(e) => handleDragStart(e, 'module', module.id)}
            onDragOver={handleDragOver}
            onDrop={(e) => handleDrop(e, 'module', module.id)}
          >
            {/* Module Header */}
            <div className="p-4 border-b border-gray-200 bg-blue-50">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <GripVertical className="w-5 h-5 text-gray-400 cursor-move" />
                  <Badge variant="outline" className="bg-blue-100 text-blue-800">
                    Module {moduleIndex + 1}
                  </Badge>
                  {editingModule === module.id ? (
                    <Input
                      value={module.title}
                      onChange={(e) => updateModule(module.id, { title: e.target.value })}
                      onBlur={() => setEditingModule(null)}
                      onKeyPress={(e) => e.key === 'Enter' && setEditingModule(null)}
                      className="font-semibold"
                      autoFocus
                    />
                  ) : (
                    <h4 className="font-semibold text-gray-900">{module.title}</h4>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {module.topics.length} topics
                  </Badge>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setEditingModule(module.id)}
                  >
                    <Edit className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => deleteModule(module.id)}
                    className="text-red-600"
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => toggleModuleExpansion(module.id)}
                  >
                    {expandedModules.has(module.id) ? 
                      <ChevronUp className="w-4 h-4" /> : 
                      <ChevronDown className="w-4 h-4" />
                    }
                  </Button>
                </div>
              </div>
              {module.description && (
                <p className="text-sm text-gray-600 mt-2">{module.description}</p>
              )}
            </div>

            {/* Module Content */}
            {expandedModules.has(module.id) && (
              <div className="p-4">
                {/* Topics */}
                <div className="space-y-3">
                  {module.topics.sort((a, b) => a.order - b.order).map((topic, topicIndex) => (
                    <div
                      key={topic.id}
                      className="flex items-center justify-between p-3 bg-gray-50 rounded-lg border border-gray-200"
                      draggable
                      onDragStart={(e) => handleDragStart(e, 'topic', topic.id, module.id)}
                      onDragOver={handleDragOver}
                      onDrop={(e) => handleDrop(e, 'topic', topic.id, module.id)}
                    >
                      <div className="flex items-center gap-3">
                        <GripVertical className="w-4 h-4 text-gray-400 cursor-move" />
                        <span className="text-lg">{getTypeIcon(topic.type)}</span>
                        <div>
                          {editingTopic === topic.id ? (
                            <div className="space-y-2">
                              <Input
                                value={topic.title}
                                onChange={(e) => updateTopic(module.id, topic.id, { title: e.target.value })}
                                className="font-medium"
                              />
                              <div className="flex gap-2">
                                <select
                                  value={topic.type}
                                  onChange={(e) => updateTopic(module.id, topic.id, { type: e.target.value as Topic['type'] })}
                                  className="px-2 py-1 border border-gray-300 rounded text-sm"
                                >
                                  <option value="text">Text</option>
                                  <option value="video">Video</option>
                                  <option value="document">Document</option>
                                  <option value="quiz">Quiz</option>
                                  <option value="test">Test</option>
                                </select>
                                <Input
                                  type="number"
                                  value={topic.duration}
                                  onChange={(e) => updateTopic(module.id, topic.id, { duration: parseInt(e.target.value) })}
                                  className="w-20"
                                  placeholder="Duration"
                                />
                                <Button
                                  size="sm"
                                  onClick={() => setEditingTopic(null)}
                                >
                                  Save
                                </Button>
                              </div>
                            </div>
                          ) : (
                            <div>
                              <p className="font-medium text-gray-900">{topic.title}</p>
                              <div className="flex items-center gap-2 mt-1">
                                <Badge variant="outline" className="text-xs">
                                  {topic.type}
                                </Badge>
                                <span className="text-xs text-gray-500">{topic.duration}min</span>
                                {topic.mandatory && (
                                  <Badge variant="destructive" className="text-xs">
                                    Required
                                  </Badge>
                                )}
                              </div>
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setEditingTopic(topic.id)}
                        >
                          <Edit className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => deleteTopic(module.id, topic.id)}
                          className="text-red-600"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Topic Button */}
                <Button
                  variant="outline"
                  onClick={() => addTopic(module.id)}
                  className="w-full mt-4 border-dashed"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Topic
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {modules.length === 0 && (
        <div className="text-center py-12 bg-gray-50 rounded-lg border-2 border-dashed border-gray-300">
          <p className="text-gray-500 mb-4">No modules yet. Start building your course structure.</p>
          <Button onClick={addModule} className="bg-blue-600 hover:bg-blue-700">
            <Plus className="w-4 h-4 mr-2" />
            Add First Module
          </Button>
        </div>
      )}
    </div>
  );
};

export default DragDropBuilder;