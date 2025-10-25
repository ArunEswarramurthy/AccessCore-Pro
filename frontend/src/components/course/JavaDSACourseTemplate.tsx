import React from 'react';
import { Button } from '../ui/button';
import { Code, BookOpen, Target, Zap } from 'lucide-react';

interface JavaDSACourseTemplateProps {
  onApplyTemplate: (courseData: any) => void;
}

const JavaDSACourseTemplate: React.FC<JavaDSACourseTemplateProps> = ({ onApplyTemplate }) => {
  const javaTemplate = {
    title: "Complete Java + Data Structures & Algorithms Mastery",
    description: "Master Java programming fundamentals and advanced Data Structures & Algorithms. From basic syntax to complex algorithmic problem-solving, this comprehensive course covers everything needed for technical interviews and professional development.",
    category: "Programming",
    difficulty: "Intermediate",
    language: "English",
    estimatedDuration: "2400",
    prerequisites: "Basic programming knowledge helpful but not required",
    modules: [
      {
        id: "temp_1",
        title: "Java Fundamentals",
        description: "Core Java concepts, syntax, and object-oriented programming principles",
        orderIndex: 1,
        contents: [
          {
            id: "temp_1_1",
            title: "Java Environment Setup",
            type: "text",
            content: "Learn to install JDK, set up IDE, and create your first Java program",
            orderIndex: 1,
            duration: 30
          },
          {
            id: "temp_1_2", 
            title: "Variables and Data Types",
            type: "video",
            videoUrl: "https://www.youtube.com/watch?v=eIrMbAQSU34",
            orderIndex: 2,
            duration: 45
          },
          {
            id: "temp_1_3",
            title: "Control Structures Quiz",
            type: "quiz",
            content: "Test your understanding of if-else, loops, and switch statements",
            orderIndex: 3,
            duration: 20
          }
        ]
      },
      {
        id: "temp_2",
        title: "Object-Oriented Programming",
        description: "Classes, objects, inheritance, polymorphism, and encapsulation",
        orderIndex: 2,
        contents: [
          {
            id: "temp_2_1",
            title: "Classes and Objects",
            type: "text",
            content: "Understanding the foundation of OOP - creating and using classes and objects",
            orderIndex: 1,
            duration: 40
          },
          {
            id: "temp_2_2",
            title: "Inheritance Demo",
            type: "video", 
            videoUrl: "https://www.youtube.com/watch?v=9JpNY-XAseg",
            orderIndex: 2,
            duration: 35
          },
          {
            id: "temp_2_3",
            title: "OOP Coding Challenge",
            type: "coding",
            content: "Create a class hierarchy for a library management system",
            orderIndex: 3,
            duration: 60
          }
        ]
      },
      {
        id: "temp_3",
        title: "Arrays and Strings",
        description: "Working with arrays, strings, and basic algorithmic problems",
        orderIndex: 3,
        contents: [
          {
            id: "temp_3_1",
            title: "Array Operations",
            type: "text",
            content: "Learn array declaration, initialization, and common operations",
            orderIndex: 1,
            duration: 30
          },
          {
            id: "temp_3_2",
            title: "String Manipulation",
            type: "coding",
            content: "Solve problems involving string reversal, palindromes, and pattern matching",
            orderIndex: 2,
            duration: 45
          }
        ]
      },
      {
        id: "temp_4",
        title: "Linear Data Structures",
        description: "Stacks, queues, linked lists implementation and applications",
        orderIndex: 4,
        contents: [
          {
            id: "temp_4_1",
            title: "Stack Implementation",
            type: "coding",
            content: "Implement stack using arrays and linked lists",
            orderIndex: 1,
            duration: 50
          },
          {
            id: "temp_4_2",
            title: "Queue Applications",
            type: "text",
            content: "Understanding BFS, task scheduling, and circular queues",
            orderIndex: 2,
            duration: 40
          },
          {
            id: "temp_4_3",
            title: "Linked List Problems",
            type: "coding",
            content: "Reverse linked list, detect cycles, merge sorted lists",
            orderIndex: 3,
            duration: 60
          }
        ]
      },
      {
        id: "temp_5",
        title: "Trees and Binary Search Trees",
        description: "Tree traversals, BST operations, and tree-based algorithms",
        orderIndex: 5,
        contents: [
          {
            id: "temp_5_1",
            title: "Binary Tree Traversals",
            type: "video",
            videoUrl: "https://www.youtube.com/watch?v=9RHO6jU--GU",
            orderIndex: 1,
            duration: 45
          },
          {
            id: "temp_5_2",
            title: "BST Operations",
            type: "coding",
            content: "Insert, delete, search operations in Binary Search Tree",
            orderIndex: 2,
            duration: 55
          },
          {
            id: "temp_5_3",
            title: "Tree Problems Test",
            type: "test",
            content: "Comprehensive assessment on tree algorithms and implementations",
            orderIndex: 3,
            duration: 90
          }
        ]
      },
      {
        id: "temp_6",
        title: "Sorting and Searching",
        description: "Classic sorting algorithms and efficient searching techniques",
        orderIndex: 6,
        contents: [
          {
            id: "temp_6_1",
            title: "Bubble Sort vs Quick Sort",
            type: "text",
            content: "Compare time complexities and implementations of sorting algorithms",
            orderIndex: 1,
            duration: 35
          },
          {
            id: "temp_6_2",
            title: "Binary Search Implementation",
            type: "coding",
            content: "Implement binary search and solve search-related problems",
            orderIndex: 2,
            duration: 40
          }
        ]
      },
      {
        id: "temp_7",
        title: "Dynamic Programming",
        description: "Memoization, tabulation, and classic DP problems",
        orderIndex: 7,
        contents: [
          {
            id: "temp_7_1",
            title: "DP Fundamentals",
            type: "video",
            videoUrl: "https://www.youtube.com/watch?v=oBt53YbR9Kk",
            orderIndex: 1,
            duration: 50
          },
          {
            id: "temp_7_2",
            title: "Fibonacci and Climbing Stairs",
            type: "coding",
            content: "Solve classic DP problems with optimal substructure",
            orderIndex: 2,
            duration: 45
          },
          {
            id: "temp_7_3",
            title: "Knapsack Problem",
            type: "coding",
            content: "0/1 Knapsack and unbounded knapsack variations",
            orderIndex: 3,
            duration: 60
          }
        ]
      },
      {
        id: "temp_8",
        title: "Graph Algorithms",
        description: "Graph representation, BFS, DFS, and shortest path algorithms",
        orderIndex: 8,
        contents: [
          {
            id: "temp_8_1",
            title: "Graph Representation",
            type: "text",
            content: "Adjacency matrix vs adjacency list representations",
            orderIndex: 1,
            duration: 30
          },
          {
            id: "temp_8_2",
            title: "BFS and DFS Implementation",
            type: "coding",
            content: "Implement breadth-first and depth-first search algorithms",
            orderIndex: 2,
            duration: 55
          },
          {
            id: "temp_8_3",
            title: "Dijkstra's Algorithm",
            type: "coding",
            content: "Find shortest paths in weighted graphs",
            orderIndex: 3,
            duration: 65
          }
        ]
      },
      {
        id: "temp_9",
        title: "Advanced Topics",
        description: "Heaps, hash tables, and advanced algorithmic techniques",
        orderIndex: 9,
        contents: [
          {
            id: "temp_9_1",
            title: "Heap Operations",
            type: "coding",
            content: "Min-heap and max-heap implementation with priority queue",
            orderIndex: 1,
            duration: 50
          },
          {
            id: "temp_9_2",
            title: "Hash Table Design",
            type: "text",
            content: "Collision resolution techniques and hash function design",
            orderIndex: 2,
            duration: 40
          }
        ]
      },
      {
        id: "temp_10",
        title: "Interview Preparation",
        description: "Common coding interview patterns and problem-solving strategies",
        orderIndex: 10,
        contents: [
          {
            id: "temp_10_1",
            title: "Two Pointers Technique",
            type: "coding",
            content: "Master the two-pointers approach for array and string problems",
            orderIndex: 1,
            duration: 45
          },
          {
            id: "temp_10_2",
            title: "Sliding Window Problems",
            type: "coding",
            content: "Solve substring and subarray problems efficiently",
            orderIndex: 2,
            duration: 50
          },
          {
            id: "temp_10_3",
            title: "Mock Interview Test",
            type: "test",
            content: "Comprehensive coding interview simulation with time constraints",
            orderIndex: 3,
            duration: 120
          }
        ]
      },
      {
        id: "temp_11",
        title: "System Design Basics",
        description: "Introduction to scalable system design concepts",
        orderIndex: 11,
        contents: [
          {
            id: "temp_11_1",
            title: "Scalability Principles",
            type: "text",
            content: "Load balancing, caching, and database sharding concepts",
            orderIndex: 1,
            duration: 40
          },
          {
            id: "temp_11_2",
            title: "Design a URL Shortener",
            type: "document",
            content: "Step-by-step system design case study with architecture diagrams",
            orderIndex: 2,
            duration: 60
          }
        ]
      },
      {
        id: "temp_12",
        title: "Final Project",
        description: "Capstone project implementing a complete data structure library",
        orderIndex: 12,
        contents: [
          {
            id: "temp_12_1",
            title: "Project Requirements",
            type: "document",
            content: "Build a comprehensive Java library with all major data structures",
            orderIndex: 1,
            duration: 30
          },
          {
            id: "temp_12_2",
            title: "Implementation Phase",
            type: "coding",
            content: "Code and test your complete data structures library",
            orderIndex: 2,
            duration: 180
          },
          {
            id: "temp_12_3",
            title: "Final Assessment",
            type: "test",
            content: "Comprehensive evaluation covering all course topics",
            orderIndex: 3,
            duration: 150
          }
        ]
      }
    ]
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-xl p-6 border-2 border-dashed border-orange-300">
      <div className="flex items-center gap-3 mb-4">
        <div className="p-3 bg-orange-100 rounded-lg">
          <Code className="w-8 h-8 text-orange-600" />
        </div>
        <div>
          <h3 className="text-xl font-bold text-orange-900">Java + DSA Complete Course</h3>
          <p className="text-orange-700 text-sm">Ready-to-use comprehensive programming course</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="bg-white rounded-lg p-4 text-center">
          <BookOpen className="w-6 h-6 text-blue-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">12 Modules</div>
          <div className="text-xs text-gray-600">Structured Learning</div>
        </div>
        <div className="bg-white rounded-lg p-4 text-center">
          <Target className="w-6 h-6 text-green-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">40+ Hours</div>
          <div className="text-xs text-gray-600">Content Duration</div>
        </div>
        <div className="bg-white rounded-lg p-4 text-center">
          <Zap className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-lg font-bold text-gray-900">35+ Exercises</div>
          <div className="text-xs text-gray-600">Hands-on Practice</div>
        </div>
      </div>
      
      <div className="bg-white rounded-lg p-4 mb-6">
        <h4 className="font-semibold text-gray-900 mb-3">Course Highlights:</h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-gray-700">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>Java Fundamentals to Advanced</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>Complete DSA Coverage</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>Interview Preparation</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>Hands-on Coding Challenges</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>System Design Basics</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
            <span>Final Capstone Project</span>
          </div>
        </div>
      </div>
      
      <Button 
        onClick={() => onApplyTemplate(javaTemplate)}
        className="w-full bg-orange-600 hover:bg-orange-700 text-white py-3 text-lg font-semibold"
      >
        <Code className="w-5 h-5 mr-2" />
        Use Java + DSA Template
      </Button>
    </div>
  );
};

export default JavaDSACourseTemplate;