import React, { useState } from 'react';
import { Bold, Italic, Underline, List, ListOrdered, Link, Code } from 'lucide-react';
import { Button } from '../ui/button';

interface RichTextEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const RichTextEditor: React.FC<RichTextEditorProps> = ({ value, onChange, placeholder }) => {
  const formatText = (command: string) => {
    document.execCommand(command, false);
  };

  return (
    <div className="border border-gray-300 rounded-lg overflow-hidden">
      <div className="bg-gray-50 border-b border-gray-300 p-2 flex gap-1">
        <Button type="button" variant="ghost" size="sm" onClick={() => formatText('bold')} className="p-2">
          <Bold className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => formatText('italic')} className="p-2">
          <Italic className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => formatText('underline')} className="p-2">
          <Underline className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => formatText('insertUnorderedList')} className="p-2">
          <List className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => formatText('insertOrderedList')} className="p-2">
          <ListOrdered className="w-4 h-4" />
        </Button>
        <Button type="button" variant="ghost" size="sm" onClick={() => formatText('formatBlock')} className="p-2">
          <Code className="w-4 h-4" />
        </Button>
      </div>
      <div
        contentEditable
        className="p-4 min-h-[200px] focus:outline-none"
        dangerouslySetInnerHTML={{ __html: value }}
        onInput={(e) => onChange(e.currentTarget.innerHTML)}
        data-placeholder={placeholder}
      />
    </div>
  );
};

export default RichTextEditor;