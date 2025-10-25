import React from 'react';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Edit, MoreVertical, EyeOff, Users } from 'lucide-react';

const CourseCard: React.FC = () => {
  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 space-y-4">
      <div className="flex items-start justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Java</h3>
          <Badge className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
            Published
          </Badge>
        </div>
        <span className="text-sm text-gray-500">1 Module</span>
      </div>

      <p className="text-gray-600 text-sm leading-relaxed">
        Learn Java programming fundamentals and build solid foundation for software development.
      </p>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-lg font-bold text-gray-900">0</div>
          <div className="text-xs text-gray-600">Minutes</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-4 text-center">
          <div className="text-lg font-bold text-gray-900">1</div>
          <div className="text-xs text-gray-600">Module</div>
        </div>
      </div>

      <div className="flex gap-2">
        <Badge variant="outline" className="text-xs px-2 py-1">Beginner</Badge>
        <Badge variant="outline" className="text-xs px-2 py-1">Programming</Badge>
        <Badge variant="outline" className="text-xs px-2 py-1">English</Badge>
      </div>

      <div className="flex gap-2 pt-2">
        <Button variant="destructive" size="sm" className="flex-1">
          <EyeOff className="w-4 h-4 mr-1" />
          Unpublish
        </Button>
        <Button variant="outline" size="sm" className="flex-1">
          <Users className="w-4 h-4 mr-1" />
          Enrollments
        </Button>
        <Button variant="outline" size="sm" className="px-3">
          <Edit className="w-4 h-4" />
        </Button>
        <Button variant="outline" size="sm" className="px-3">
          <MoreVertical className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};

export default CourseCard;