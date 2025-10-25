import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { User, IdCard } from 'lucide-react';

interface StudentDetailsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (details: { name: string; id: string }) => void;
}

const StudentDetailsModal = ({ isOpen, onClose, onSave }: StudentDetailsModalProps) => {
  const [name, setName] = useState('');
  const [id, setId] = useState('');

  useEffect(() => {
    // Load existing details if available
    const existingName = localStorage.getItem('studentName');
    const existingId = localStorage.getItem('studentId');
    
    if (existingName) setName(existingName);
    if (existingId) setId(existingId);
  }, [isOpen]);

  const handleSave = () => {
    if (name.trim() && id.trim()) {
      localStorage.setItem('studentName', name.trim());
      localStorage.setItem('studentId', id.trim());
      onSave({ name: name.trim(), id: id.trim() });
      onClose();
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5 text-blue-600" />
            Student Details
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="space-y-2">
            <Label htmlFor="studentName" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Full Name
            </Label>
            <Input
              id="studentName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your full name"
              className="w-full"
            />
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="studentId" className="flex items-center gap-2">
              <IdCard className="w-4 h-4" />
              Student ID
            </Label>
            <Input
              id="studentId"
              value={id}
              onChange={(e) => setId(e.target.value)}
              placeholder="Enter your student ID"
              className="w-full"
            />
          </div>
        </div>
        
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button 
            onClick={handleSave}
            disabled={!name.trim() || !id.trim()}
            className="bg-blue-600 hover:bg-blue-700"
          >
            Save Details
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StudentDetailsModal;