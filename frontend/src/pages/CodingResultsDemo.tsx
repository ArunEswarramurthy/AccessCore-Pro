import React from 'react';
import AdminLayout from '@/components/AdminLayout';
import CodingTestResults from '@/components/CodingTestResults';

const CodingResultsDemo = () => {
  const sampleResults = [
    {
      questionNumber: 1,
      questionName: 'Problem 1',
      language: 'Java',
      grade: 'A+',
      status: 'All Passed',
      testCasesPassed: 1,
      totalTestCases: 1,
      score: 100,
      maxScore: 100,
      percentage: 100,
      executionTime: 0,
      memoryUsed: 0,
      userCode: `public class Solution {
    public int[] twoSum(int[] nums, int target) {
        Map<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[0];
    }
}`
    },
    {
      questionNumber: 2,
      questionName: 'Array Manipulation',
      language: 'Python',
      grade: 'B+',
      status: 'Partially Passed',
      testCasesPassed: 3,
      totalTestCases: 5,
      score: 60,
      maxScore: 100,
      percentage: 60,
      executionTime: 15,
      memoryUsed: 128,
      userCode: `def solve_array(arr):
    result = []
    for i in range(len(arr)):
        if arr[i] % 2 == 0:
            result.append(arr[i] * 2)
        else:
            result.append(arr[i] + 1)
    return result`
    },
    {
      questionNumber: 3,
      questionName: 'String Processing',
      language: 'JavaScript',
      grade: 'C',
      status: 'Failed',
      testCasesPassed: 1,
      totalTestCases: 4,
      score: 25,
      maxScore: 100,
      percentage: 25,
      executionTime: 8,
      memoryUsed: 64,
      userCode: `function processString(str) {
    return str.split('').reverse().join('').toUpperCase();
}`
    }
  ];

  return (
    <AdminLayout>
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Coding Test Results</h1>
            <p className="text-gray-600 mt-1">Student performance on coding challenges</p>
          </div>
        </div>

        <CodingTestResults results={sampleResults} />
      </div>
    </AdminLayout>
  );
};

export default CodingResultsDemo;