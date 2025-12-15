import mongoose from 'mongoose';
import dotenv from 'dotenv';
import Problem from '../models/Problem';
import User from '../models/User';

dotenv.config();

const problems = [
  {
    title: 'Two Sum',
    description: 'Given an array of integers nums and an integer target, return indices of the two numbers such that they add up to target.',
    difficulty: 'easy',
    timeLimit: 1000,
    memoryLimit: 128,
    sampleInput: 'nums = [2,7,11,15], target = 9',
    sampleOutput: '[0,1]',
    constraints: '2 <= nums.length <= 10^4\n-10^9 <= nums[i] <= 10^9\n-10^9 <= target <= 10^9\nOnly one valid answer exists.',
    tags: ['array', 'hash-table'],
    testCases: [
      { input: '2 7 11 15|9', expectedOutput: '0 1', isHidden: true },
      { input: '3 2 4|6', expectedOutput: '1 2', isHidden: true },
    ]
  },
  {
    title: 'Valid Parentheses',
    description: 'Given a string containing just the characters (), {}, and [], determine if the input string is valid.',
    difficulty: 'easy',
    timeLimit: 1000,
    memoryLimit: 128,
    sampleInput: 's = "()[{}]"',
    sampleOutput: 'true',
    constraints: '1 <= s.length <= 10^4',
    tags: ['stack', 'string'],
    testCases: [
      { input: '()[]{}', expectedOutput: 'true', isHidden: true },
      { input: '([)]', expectedOutput: 'false', isHidden: true },
    ]
  },
  {
    title: 'Merge Two Sorted Lists',
    description: 'Merge two sorted linked lists and return it as a sorted list.',
    difficulty: 'easy',
    timeLimit: 1000,
    memoryLimit: 128,
    sampleInput: 'l1 = [1,2,4], l2 = [1,3,4]',
    sampleOutput: '[1,1,2,3,4,4]',
    constraints: 'Both lists are in non-decreasing order.\n0 <= nodes <= 50',
    tags: ['linked-list', 'recursion'],
    testCases: [
      { input: '1 2 4|1 3 4', expectedOutput: '1 1 2 3 4 4', isHidden: true },
      { input: '|0', expectedOutput: '0', isHidden: true },
    ]
  },
  {
    title: 'Best Time to Buy and Sell Stock',
    description: 'Given an array prices where prices[i] is the price of a given stock on the ith day, maximize profit by choosing one day to buy and a different day to sell.',
    difficulty: 'easy',
    timeLimit: 1000,
    memoryLimit: 128,
    sampleInput: 'prices = [7,1,5,3,6,4]',
    sampleOutput: '5',
    constraints: '1 <= prices.length <= 10^5\n0 <= prices[i] <= 10^4',
    tags: ['array', 'dynamic-programming'],
    testCases: [
      { input: '7 1 5 3 6 4', expectedOutput: '5', isHidden: true },
      { input: '7 6 4 3 1', expectedOutput: '0', isHidden: true },
    ]
  },
  {
    title: 'Binary Tree Inorder Traversal',
    description: 'Given the root of a binary tree, return the inorder traversal of its nodes values.',
    difficulty: 'easy',
    timeLimit: 1000,
    memoryLimit: 128,
    sampleInput: 'root = [1,null,2,3]',
    sampleOutput: '[1,3,2]',
    constraints: '0 <= Node count <= 100',
    tags: ['stack', 'tree', 'depth-first-search'],
    testCases: [
      { input: '1 null 2 3', expectedOutput: '1 3 2', isHidden: true },
      { input: 'null', expectedOutput: '[]', isHidden: true },
    ]
  },
  {
    title: 'Climbing Stairs',
    description: 'You are climbing a staircase. It takes n steps to reach the top. Each time you can climb 1 or 2 steps. In how many distinct ways can you climb to the top?',
    difficulty: 'easy',
    timeLimit: 1000,
    memoryLimit: 128,
    sampleInput: 'n = 3',
    sampleOutput: '3',
    constraints: '1 <= n <= 45',
    tags: ['dynamic-programming', 'math'],
    testCases: [
      { input: '2', expectedOutput: '2', isHidden: true },
      { input: '3', expectedOutput: '3', isHidden: true },
    ]
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    description: 'Given a string s, find the length of the longest substring without repeating characters.',
    difficulty: 'medium',
    timeLimit: 1500,
    memoryLimit: 128,
    sampleInput: 's = "abcabcbb"',
    sampleOutput: '3',
    constraints: '0 <= s.length <= 5 * 10^4',
    tags: ['hash-table', 'string', 'sliding-window'],
    testCases: [
      { input: 'abcabcbb', expectedOutput: '3', isHidden: true },
      { input: 'bbbbb', expectedOutput: '1', isHidden: true },
    ]
  },
  {
    title: '3Sum',
    description: 'Given an integer array nums, return all triplets [nums[i], nums[j], nums[k]] such that i != j != k and nums[i] + nums[j] + nums[k] == 0.',
    difficulty: 'medium',
    timeLimit: 2000,
    memoryLimit: 256,
    sampleInput: 'nums = [-1,0,1,2,-1,-4]',
    sampleOutput: '[[-1,-1,2],[-1,0,1]]',
    constraints: '-10^5 <= nums[i] <= 10^5\n0 <= nums.length <= 3000',
    tags: ['array', 'two-pointers', 'sorting'],
    testCases: [
      { input: '-1 0 1 2 -1 -4', expectedOutput: '-1 -1 2|-1 0 1', isHidden: true },
      { input: '0 0 0 0', expectedOutput: '0 0 0', isHidden: true },
    ]
  },
  {
    title: 'Binary Tree Level Order Traversal',
    description: 'Return the level order traversal of a binary tree as lists of level nodes.',
    difficulty: 'medium',
    timeLimit: 1500,
    memoryLimit: 128,
    sampleInput: 'root = [3,9,20,null,null,15,7]',
    sampleOutput: '[[3],[9,20],[15,7]]',
    constraints: '0 <= Node count <= 2000',
    tags: ['tree', 'breadth-first-search'],
    testCases: [
      { input: '3 9 20 null null 15 7', expectedOutput: '3|9 20|15 7', isHidden: true },
      { input: 'null', expectedOutput: '[]', isHidden: true },
    ]
  },
  {
    title: 'Word Break',
    description: 'Given a string s and a dictionary of strings wordDict, return true if s can be segmented into a sequence of one or more dictionary words.',
    difficulty: 'medium',
    timeLimit: 2000,
    memoryLimit: 128,
    sampleInput: 's = "leetcode", wordDict = ["leet","code"]',
    sampleOutput: 'true',
    constraints: '1 <= s.length <= 300\n1 <= wordDict.length <= 1000',
    tags: ['dynamic-programming', 'hash-table'],
    testCases: [
      { input: 'leetcode|leet code', expectedOutput: 'true', isHidden: true },
      { input: 'catsandog|cats dog sand and cat', expectedOutput: 'false', isHidden: true },
    ]
  },
];

async function seedProblems() {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://localhost:27017/cloud-code-judge';
    await mongoose.connect(mongoUri);
    console.log('✅ Connected to MongoDB');

    const creator = await User.findOne({ role: 'admin' });
    if (!creator) {
      console.error('❌ No admin user found. Please create an admin user before seeding problems.');
      process.exit(1);
    }

    const payload = problems.map(p => ({
      ...p,
      createdBy: creator._id,
      totalSubmissions: 0,
      acceptedSubmissions: 0,
      isActive: true
    }));

    await Problem.deleteMany({ title: { $in: payload.map(p => p.title) } });
    await Problem.insertMany(payload);

    console.log(`✅ Seeded ${payload.length} problems`);
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding problems:', error);
    process.exit(1);
  }
}

seedProblems();

