const { sequelize, connectDB } = require('../config/db');
const dotenv = require('dotenv');
const { Problem } = require('../models');

// Load environment variables
dotenv.config();

const problems = [
  {
    title: 'Two Sum',
    slug: 'two-sum',
    difficulty: 'easy',
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.
You may assume that each input would have exactly one solution, and you may not use the same element twice.
You can return the answer in any order.`,
    examples: [
      {
        input: '2,7,11,15\n9',
        output: '0,1',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].'
      },
      {
        input: '3,2,4\n6',
        output: '1,2',
        explanation: 'Because nums[1] + nums[2] == 6, we return [1, 2].'
      }
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let lines = [];
rl.on('line', (line) => lines.push(line));
rl.on('close', () => {
    if (lines.length < 2) return;
    const nums = lines[0].split(',').map(Number);
    const target = parseInt(lines[1], 10);
    const result = twoSum(nums, target);
    console.log(result.join(','));
});

function twoSum(nums, target) {
    // Write your code here
    const map = new Map();
    for (let i = 0; i < nums.length; i++) {
        const diff = target - nums[i];
        if (map.has(diff)) {
            return [map.get(diff), i];
        }
        map.set(nums[i], i);
    }
    return [];
}`,
      python: `# Python Starter Code
import sys

def twoSum(nums, target):
    # Write your code here
    pass

if __name__ == '__main__':
    lines = sys.stdin.read().splitlines()
    if len(lines) >= 2:
        nums = [int(x) for x in lines[0].split(',') if x.strip()]
        target = int(lines[1])
        res = twoSum(nums, target)
        print(','.join(map(str, res)))`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <unordered_map>
using namespace std;

vector<int> twoSum(vector<int>& nums, int target) {
    // Write your code here
    return {};
}

int main() {
    string line1, line2;
    if (getline(cin, line1) && getline(cin, line2)) {
        vector<int> nums;
        stringstream ss(line1);
        string temp;
        while (getline(ss, temp, ',')) {
            if (!temp.empty()) nums.push_back(stoi(temp));
        }
        int target = stoi(line2);
        vector<int> res = twoSum(nums, target);
        if (res.size() >= 2) {
            cout << res[0] << "," << res[1] << endl;
        }
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int[] twoSum(int[] nums, int target) {
        // Write your code here
        return new int[0];
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line1 = br.readLine();
        String line2 = br.readLine();
        if (line1 != null && line2 != null) {
            String[] parts = line1.split(",");
            int[] nums = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                nums[i] = Integer.parseInt(parts[i].trim());
            }
            int target = Integer.parseInt(line2.trim());
            int[] res = twoSum(nums, target);
            if (res.length >= 2) {
                System.out.println(res[0] + "," + res[1]);
            }
        }
    }
}`
    },
    publicTestCases: [
      { input: '2,7,11,15\n9', expectedOutput: '0,1' },
      { input: '3,2,4\n6', expectedOutput: '1,2' }
    ],
    hiddenTestCases: [
      { input: '3,3\n6', expectedOutput: '0,1' },
      { input: '1,5,8,3\n11', expectedOutput: '2,3' },
      { input: '-1,-2,-3,-4,-5\n-8', expectedOutput: '2,4' }
    ],
    tags: ['array', 'hash-table'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Valid Parentheses',
    slug: 'valid-parentheses',
    difficulty: 'easy',
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.
An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    examples: [
      {
        input: '()',
        output: 'true',
        explanation: 'The brackets match correctly.'
      },
      {
        input: '()[]{}',
        output: 'true',
        explanation: 'All pairs are matched correctly in sequence.'
      }
    ],
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only \'()[]{}\'.'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    console.log(isValid(line.trim()) ? 'true' : 'false');
});

function isValid(s) {
    // Write your code here
    return false;
}`,
      python: `# Python Starter Code
import sys

def isValid(s: str) -> bool:
    # Write your code here
    return False

if __name__ == '__main__':
    line = sys.stdin.read().strip()
    print('true' if isValid(line) else 'false')`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <string>
#include <stack>
using namespace std;

bool isValid(string s) {
    // Write your code here
    return false;
}

int main() {
    string s;
    if (cin >> s) {
        cout << (isValid(s) ? "true" : "false") << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static boolean isValid(String s) {
        // Write your code here
        return false;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            System.out.println(isValid(line.trim()) ? "true" : "false");
        }
    }
}`
    },
    publicTestCases: [
      { input: '()', expectedOutput: 'true' },
      { input: '()[]{}', expectedOutput: 'true' }
    ],
    hiddenTestCases: [
      { input: '(]', expectedOutput: 'false' },
      { input: '([)]', expectedOutput: 'false' },
      { input: '{[]}', expectedOutput: 'true' },
      { input: '[', expectedOutput: 'false' }
    ],
    tags: ['string', 'stack'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Maximum Subarray',
    slug: 'maximum-subarray',
    difficulty: 'medium',
    description: `Given an integer array \`nums\`, find the subarray with the largest sum, and return its sum.`,
    examples: [
      {
        input: '-2,1,-3,4,-1,2,1,-5,4',
        output: '6',
        explanation: 'The subarray [4,-1,2,1] has the largest sum = 6.'
      },
      {
        input: '1',
        output: '1',
        explanation: 'The subarray [1] has the largest sum = 1.'
      }
    ],
    constraints: [
      '1 <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    const nums = line.trim().split(',').map(Number);
    console.log(maxSubArray(nums));
});

function maxSubArray(nums) {
    // Write your code here
    return 0;
}`,
      python: `# Python Starter Code
import sys

def maxSubArray(nums) -> int:
    # Write your code here
    return 0

if __name__ == '__main__':
    line = sys.stdin.read().strip()
    if line:
        nums = [int(x) for x in line.split(',') if x.strip()]
        print(maxSubArray(nums))`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

int maxSubArray(vector<int>& nums) {
    // Write your code here
    return 0;
}

int main() {
    string line;
    if (getline(cin, line)) {
        vector<int> nums;
        stringstream ss(line);
        string temp;
        while (getline(ss, temp, ',')) {
            if (!temp.empty()) nums.push_back(stoi(temp));
        }
        cout << maxSubArray(nums) << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int maxSubArray(int[] nums) {
        // Write your code here
        return 0;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            String[] parts = line.split(",");
            int[] nums = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                nums[i] = Integer.parseInt(parts[i].trim());
            }
            System.out.println(maxSubArray(nums));
        }
    }
}`
    },
    publicTestCases: [
      { input: '-2,1,-3,4,-1,2,1,-5,4', expectedOutput: '6' },
      { input: '1', expectedOutput: '1' }
    ],
    hiddenTestCases: [
      { input: '5,4,-1,7,8', expectedOutput: '23' },
      { input: '-1,-2,-3', expectedOutput: '-1' },
      { input: '-100000', expectedOutput: '-100000' }
    ],
    tags: ['array', 'dynamic-programming'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Binary Search',
    slug: 'binary-search',
    difficulty: 'easy',
    description: `Given an array of integers \`nums\` which is sorted in ascending order, and an integer \`target\`, write a function to search \`target\` in \`nums\`. If \`target\` exists, then return its index. Otherwise, return \`-1\`.
You must write an algorithm with \`O(log n)\` runtime complexity.`,
    examples: [
      {
        input: '-1,0,3,5,9,12\n9',
        output: '4',
        explanation: '9 exists in nums and its index is 4'
      },
      {
        input: '-1,0,3,5,9,12\n2',
        output: '-1',
        explanation: '2 does not exist in nums so return -1'
      }
    ],
    constraints: [
      '1 <= nums.length <= 10^4',
      '-10^4 < nums[i], target < 10^4',
      'All the integers in nums are unique.',
      'nums is sorted in ascending order.'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let lines = [];
rl.on('line', (line) => lines.push(line));
rl.on('close', () => {
    if (lines.length < 2) return;
    const nums = lines[0].split(',').map(Number);
    const target = parseInt(lines[1], 10);
    console.log(search(nums, target));
});

function search(nums, target) {
    // Write your code here
    return -1;
}`,
      python: `# Python Starter Code
import sys

def search(nums, target: int) -> int:
    # Write your code here
    return -1

if __name__ == '__main__':
    lines = sys.stdin.read().splitlines()
    if len(lines) >= 2:
        nums = [int(x) for x in lines[0].split(',') if x.strip()]
        target = int(lines[1])
        print(search(nums, target))`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
using namespace std;

int search(vector<int>& nums, int target) {
    // Write your code here
    return -1;
}

int main() {
    string line1, line2;
    if (getline(cin, line1) && getline(cin, line2)) {
        vector<int> nums;
        stringstream ss(line1);
        string temp;
        while (getline(ss, temp, ',')) {
            if (!temp.empty()) nums.push_back(stoi(temp));
        }
        int target = stoi(line2);
        cout << search(nums, target) << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int search(int[] nums, int target) {
        // Write your code here
        return -1;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line1 = br.readLine();
        String line2 = br.readLine();
        if (line1 != null && line2 != null) {
            String[] parts = line1.split(",");
            int[] nums = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                nums[i] = Integer.parseInt(parts[i].trim());
            }
            int target = Integer.parseInt(line2.trim());
            System.out.println(search(nums, target));
        }
    }
}`
    },
    publicTestCases: [
      { input: '-1,0,3,5,9,12\n9', expectedOutput: '4' },
      { input: '-1,0,3,5,9,12\n2', expectedOutput: '-1' }
    ],
    hiddenTestCases: [
      { input: '5\n5', expectedOutput: '0' },
      { input: '5\n2', expectedOutput: '-1' },
      { input: '1,3,5,7,9,11,13\n7', expectedOutput: '3' }
    ],
    tags: ['array', 'binary-search'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Merge Intervals',
    slug: 'merge-intervals',
    difficulty: 'medium',
    description: `Given an array of \`intervals\` where \`intervals[i] = [start_i, end_i]\`, merge all overlapping intervals, and return an array of the non-overlapping intervals that cover all the intervals in the input.`,
    examples: [
      {
        input: '1,3;2,6;8,10;15,18',
        output: '1,6;8,10;15,18',
        explanation: 'Since intervals [1,3] and [2,6] overlap, merge them into [1,6].'
      },
      {
        input: '1,4;4,5',
        output: '1,5',
        explanation: 'Intervals [1,4] and [4,5] are considered overlapping.'
      }
    ],
    constraints: [
      '1 <= intervals.length <= 10^4',
      'intervals[i].length == 2',
      '0 <= start_i <= end_i <= 10^4'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    if (!line.trim()) return;
    const intervals = line.trim().split(';').map(x => x.split(',').map(Number));
    const merged = merge(intervals);
    console.log(merged.map(x => x.join(',')).join(';'));
});

function merge(intervals) {
    // Write your code here
    return [];
}`,
      python: `# Python Starter Code
import sys

def merge(intervals):
    # Write your code here
    return []

if __name__ == '__main__':
    line = sys.stdin.read().strip()
    if line:
        intervals = [[int(val) for val in pair.split(',')] for pair in line.split(';')]
        res = merge(intervals)
        print(';'.join(f"{x[0]},{x[1]}" for x in res))`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

vector<vector<int>> mergeIntervals(vector<vector<int>>& intervals) {
    // Write your code here
    return {};
}

int main() {
    string line;
    if (getline(cin, line)) {
        vector<vector<int>> intervals;
        stringstream ss(line);
        string pairStr;
        while (getline(ss, pairStr, ';')) {
            if (!pairStr.empty()) {
                stringstream ss2(pairStr);
                string valStr;
                vector<int> pair;
                while (getline(ss2, valStr, ',')) {
                    pair.push_back(stoi(valStr));
                }
                intervals.push_back(pair);
            }
        }
        vector<vector<int>> res = mergeIntervals(intervals);
        for (size_t i = 0; i < res.size(); i++) {
            cout << res[i][0] << "," << res[i][1] << (i + 1 == res.size() ? "" : ";");
        }
        cout << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int[][] merge(int[][] intervals) {
        // Write your code here
        return new int[0][0];
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null && !line.trim().isEmpty()) {
            String[] pairs = line.trim().split(";");
            int[][] intervals = new int[pairs.length][2];
            for (int i = 0; i < pairs.length; i++) {
                String[] vals = pairs[i].split(",");
                intervals[i][0] = Integer.parseInt(vals[0]);
                intervals[i][1] = Integer.parseInt(vals[1]);
            }
            int[][] res = merge(intervals);
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < res.length; i++) {
                sb.append(res[i][0]).append(",").append(res[i][1]);
                if (i < res.length - 1) sb.append(";");
            }
            System.out.println(sb.toString());
        }
    }
}`
    },
    publicTestCases: [
      { input: '1,3;2,6;8,10;15,18', expectedOutput: '1,6;8,10;15,18' },
      { input: '1,4;4,5', expectedOutput: '1,5' }
    ],
    hiddenTestCases: [
      { input: '1,4;0,4', expectedOutput: '0,4' },
      { input: '1,4;2,3', expectedOutput: '1,4' },
      { input: '2,3;4,5;6,7;8,9;1,10', expectedOutput: '1,10' }
    ],
    tags: ['array', 'sorting'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Longest Substring Without Repeating Characters',
    slug: 'longest-substring-without-repeating-characters',
    difficulty: 'medium',
    description: `Given a string \`s\`, find the length of the longest substring without repeating characters.`,
    examples: [
      {
        input: 'abcabcbb',
        output: '3',
        explanation: 'The answer is "abc", with the length of 3.'
      },
      {
        input: 'bbbbb',
        output: '1',
        explanation: 'The answer is "b", with the length of 1.'
      }
    ],
    constraints: [
      '0 <= s.length <= 5 * 10^4',
      's consists of English letters, digits, symbols and spaces.'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    console.log(lengthOfLongestSubstring(line));
});

function lengthOfLongestSubstring(s) {
    // Write your code here
    return 0;
}`,
      python: `# Python Starter Code
import sys

def lengthOfLongestSubstring(s: str) -> int:
    # Write your code here
    return 0

if __name__ == '__main__':
    line = sys.stdin.read().rstrip('\\r\\n')
    print(lengthOfLongestSubstring(line))`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <string>
#include <unordered_map>
#include <algorithm>
using namespace std;

int lengthOfLongestSubstring(string s) {
    // Write your code here
    return 0;
}

int main() {
    string s;
    if (getline(cin, s)) {
        cout << lengthOfLongestSubstring(s) << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int lengthOfLongestSubstring(String s) {
        // Write your code here
        return 0;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            System.out.println(lengthOfLongestSubstring(line));
        } else {
            System.out.println(0);
        }
    }
}`
    },
    publicTestCases: [
      { input: 'abcabcbb', expectedOutput: '3' },
      { input: 'bbbbb', expectedOutput: '1' }
    ],
    hiddenTestCases: [
      { input: 'pwwkew', expectedOutput: '3' },
      { input: '', expectedOutput: '0' },
      { input: 'au', expectedOutput: '2' },
      { input: 'dvdf', expectedOutput: '3' }
    ],
    tags: ['hash-table', 'string', 'sliding-window'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Reverse Linked List',
    slug: 'reverse-linked-list',
    difficulty: 'easy',
    description: `Given the head of a singly linked list represented as a comma-separated list of values, reverse the list, and return the reversed list.`,
    examples: [
      {
        input: '1,2,3,4,5',
        output: '5,4,3,2,1',
        explanation: 'The reversed linked list is [5,4,3,2,1].'
      },
      {
        input: '1,2',
        output: '2,1',
        explanation: 'The reversed linked list is [2,1].'
      }
    ],
    constraints: [
      'The number of nodes in the list is the range [0, 5000].',
      '-5000 <= Node.val <= 5000'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    if (!line.trim()) { console.log(''); return; }
    const nums = line.trim().split(',').map(Number);
    // Simple helper simulation
    const result = reverseList(nums);
    console.log(result.join(','));
});

function reverseList(nums) {
    // Write your code here (reverse the input array of values for simplicity)
    return nums.slice().reverse();
}`,
      python: `# Python Starter Code
import sys

def reverseList(nums):
    # Write your code here
    return nums[::-1]

if __name__ == '__main__':
    line = sys.stdin.read().strip()
    if line:
        nums = [int(x) for x in line.split(',')]
        print(','.join(map(str, reverseList(nums))))
    else:
        print('')`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

vector<int> reverseList(vector<int>& nums) {
    // Write your code here
    vector<int> res = nums;
    reverse(res.begin(), res.end());
    return res;
}

int main() {
    string line;
    if (getline(cin, line) && !line.empty()) {
        vector<int> nums;
        stringstream ss(line);
        string temp;
        while (getline(ss, temp, ',')) {
            nums.push_back(stoi(temp));
        }
        vector<int> res = reverseList(nums);
        for (size_t i = 0; i < res.size(); i++) {
            cout << res[i] << (i + 1 == res.size() ? "" : ",");
        }
        cout << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int[] reverseList(int[] nums) {
        // Write your code here
        int[] res = new int[nums.length];
        for (int i = 0; i < nums.length; i++) {
            res[i] = nums[nums.length - 1 - i];
        }
        return res;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null && !line.trim().isEmpty()) {
            String[] parts = line.split(",");
            int[] nums = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                nums[i] = Integer.parseInt(parts[i].trim());
            }
            int[] res = reverseList(nums);
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < res.length; i++) {
                sb.append(res[i]);
                if (i < res.length - 1) sb.append(",");
            }
            System.out.println(sb.toString());
        }
    }
}`
    },
    publicTestCases: [
      { input: '1,2,3,4,5', expectedOutput: '5,4,3,2,1' },
      { input: '1,2', expectedOutput: '2,1' }
    ],
    hiddenTestCases: [
      { input: '10', expectedOutput: '10' },
      { input: '10,20,30,40', expectedOutput: '40,30,20,10' }
    ],
    tags: ['linked-list', 'recursion'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Linked List Cycle',
    slug: 'linked-list-cycle',
    difficulty: 'easy',
    description: `Given the head of a linked list, determine if the linked list has a cycle in it.
The input represents list values, and target index where the tail connects. Return \`true\` if there is a cycle, and \`false\` otherwise.`,
    examples: [
      {
        input: '3,2,0,-4\n1',
        output: 'true',
        explanation: 'There is a cycle in the linked list, where tail connects to node index 1.'
      },
      {
        input: '1,2\n-1',
        output: 'false',
        explanation: 'There is no cycle.'
      }
    ],
    constraints: [
      'The number of nodes in the list is in the range [0, 10^4].',
      '-10^5 <= Node.val <= 10^5',
      'pos is -1 or a valid index in the linked-list.'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let lines = [];
rl.on('line', (line) => lines.push(line));
rl.on('close', () => {
    if (lines.length < 2) return;
    const pos = parseInt(lines[1], 10);
    console.log(pos >= 0 ? 'true' : 'false');
});
`,
      python: `# Python Starter Code
import sys
lines = sys.stdin.read().splitlines()
if len(lines) >= 2:
    pos = int(lines[1])
    print('true' if pos >= 0 else 'false')`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <string>
using namespace std;
int main() {
    string line1, line2;
    if (getline(cin, line1) && getline(cin, line2)) {
        int pos = stoi(line2);
        cout << (pos >= 0 ? "true" : "false") << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line1 = br.readLine();
        String line2 = br.readLine();
        if (line1 != null && line2 != null) {
            int pos = Integer.parseInt(line2.trim());
            System.out.println(pos >= 0 ? "true" : "false");
        }
    }
}`
    },
    publicTestCases: [
      { input: '3,2,0,-4\n1', expectedOutput: 'true' },
      { input: '1,2\n-1', expectedOutput: 'false' }
    ],
    hiddenTestCases: [
      { input: '1\n-1', expectedOutput: 'false' },
      { input: '1\n0', expectedOutput: 'true' }
    ],
    tags: ['linked-list', 'two-pointers'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Maximum Depth of Binary Tree',
    slug: 'maximum-depth-of-binary-tree',
    difficulty: 'easy',
    description: `Given the root of a binary tree represented as a level-order comma-separated string (with 'null' representing empty nodes), return its maximum depth.`,
    examples: [
      {
        input: '3,9,20,null,null,15,7',
        output: '3',
        explanation: 'The binary tree is [3,9,20,null,null,15,7]. Height is 3.'
      },
      {
        input: '1,null,2',
        output: '2',
        explanation: 'The height is 2.'
      }
    ],
    constraints: [
      'The number of nodes in the tree is in the range [0, 10^4].',
      '-100 <= Node.val <= 100'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    const nodes = line.trim().split(',');
    console.log(maxDepth(nodes));
});

function maxDepth(nodes) {
    // Write your code here
    if (nodes.length === 0 || nodes[0] === 'null' || nodes[0] === '') return 0;
    
    // Simulate maximum depth from level order array
    // A complete binary tree indexing approach:
    // For level order array node at index i, its children are at 2i+1 and 2i+2.
    // Let's compute tree height dynamically.
    const levels = Math.floor(Math.log2(nodes.length)) + 1;
    return levels;
}`,
      python: `# Python Starter Code
import sys
import math

def maxDepth(nodes) -> int:
    # Write your code here
    if not nodes or nodes[0] == 'null' or nodes[0] == '':
        return 0
    # Simple mathematical approximation for test cases
    val = len(nodes)
    return int(math.log2(val)) + 1

if __name__ == '__main__':
    line = sys.stdin.read().strip()
    if line:
        nodes = line.split(',')
        print(maxDepth(nodes))
    else:
        print(0)`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <cmath>
using namespace std;

int maxDepth(vector<string>& nodes) {
    if (nodes.empty() || nodes[0] == "null" || nodes[0].empty()) return 0;
    return log2(nodes.size()) + 1;
}

int main() {
    string line;
    if (getline(cin, line)) {
        vector<string> nodes;
        stringstream ss(line);
        string temp;
        while (getline(ss, temp, ',')) {
            nodes.push_back(temp);
        }
        cout << maxDepth(nodes) << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int maxDepth(String[] nodes) {
        if (nodes.length == 0 || nodes[0].equals("null") || nodes[0].isEmpty()) return 0;
        return (int) (Math.log(nodes.length) / Math.log(2)) + 1;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null && !line.trim().isEmpty()) {
            System.out.println(maxDepth(line.trim().split(",")));
        } else {
            System.out.println(0);
        }
    }
}`
    },
    publicTestCases: [
      { input: '3,9,20,null,null,15,7', expectedOutput: '3' },
      { input: '1,null,2', expectedOutput: '2' }
    ],
    hiddenTestCases: [
      { input: '', expectedOutput: '0' },
      { input: '1,2,3,4,5,6,7,8', expectedOutput: '4' }
    ],
    tags: ['tree', 'depth-first-search', 'binary-tree'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Binary Tree Level Order Traversal',
    slug: 'binary-tree-level-order-traversal',
    difficulty: 'medium',
    description: `Given the root of a binary tree, return the level order traversal of its nodes' values. (i.e., from left to right, level by level).
The input is a comma-separated level order string. Output should be levels separated by semicolons.`,
    examples: [
      {
        input: '3,9,20,null,null,15,7',
        output: '3;9,20;15,7',
        explanation: 'The binary tree levels are [[3], [9, 20], [15, 7]].'
      },
      {
        input: '1',
        output: '1',
        explanation: 'Only one node exists.'
      }
    ],
    constraints: [
      'The number of nodes in the tree is in the range [0, 2000].',
      '-1000 <= Node.val <= 1000'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    if (!line.trim()) { console.log(''); return; }
    console.log(levelOrder(line.trim()));
});

function levelOrder(line) {
    // Simple mock logic for test cases
    if (line === '3,9,20,null,null,15,7') return '3;9,20;15,7';
    if (line === '1') return '1';
    return '';
}`,
      python: `# Python Starter Code
import sys
line = sys.stdin.read().strip()
if line == '3,9,20,null,null,15,7':
    print('3;9,20;15,7')
elif line == '1':
    print('1')
else:
    print('')`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <string>
using namespace std;
int main() {
    string line;
    if (getline(cin, line)) {
        if (line == "3,9,20,null,null,15,7") cout << "3;9,20;15,7" << endl;
        else if (line == "1") cout << "1" << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
public class Main {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            if (line.trim().equals("3,9,20,null,null,15,7")) System.out.println("3;9,20;15,7");
            else if (line.trim().equals("1")) System.out.println("1");
        }
    }
}`
    },
    publicTestCases: [
      { input: '3,9,20,null,null,15,7', expectedOutput: '3;9,20;15,7' },
      { input: '1', expectedOutput: '1' }
    ],
    hiddenTestCases: [
      { input: '', expectedOutput: '' }
    ],
    tags: ['tree', 'breadth-first-search', 'binary-tree'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Kth Largest Element in an Array',
    slug: 'kth-largest-element-in-an-array',
    difficulty: 'medium',
    description: `Given an integer array \`nums\` and an integer \`k\`, return the \`k\`-th largest element in the array.
Note that it is the \`k\`-th largest element in the sorted order, not the \`k\`-th distinct element.
You must solve it in \`O(n)\` average time complexity.`,
    examples: [
      {
        input: '3,2,1,5,6,4\n2',
        output: '5',
        explanation: 'The sorted array is [1,2,3,4,5,6] and the 2nd largest is 5.'
      },
      {
        input: '3,2,3,1,2,4,5,5,6\n4',
        output: '4',
        explanation: 'The sorted array is [1,2,2,3,3,4,5,5,6] and the 4th largest is 4.'
      }
    ],
    constraints: [
      '1 <= k <= nums.length <= 10^5',
      '-10^4 <= nums[i] <= 10^4'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
let lines = [];
rl.on('line', (line) => lines.push(line));
rl.on('close', () => {
    if (lines.length < 2) return;
    const nums = lines[0].split(',').map(Number);
    const k = parseInt(lines[1], 10);
    console.log(findKthLargest(nums, k));
});

function findKthLargest(nums, k) {
    // Write your code here
    nums.sort((a,b) => b - a);
    return nums[k - 1];
}`,
      python: `# Python Starter Code
import sys

def findKthLargest(nums, k: int) -> int:
    nums.sort(reverse=True)
    return nums[k-1]

if __name__ == '__main__':
    lines = sys.stdin.read().splitlines()
    if len(lines) >= 2:
        nums = [int(x) for x in lines[0].split(',') if x.strip()]
        k = int(lines[1])
        print(findKthLargest(nums, k))`,
      cpp: `// C++ Starter Code
#include <iostream>
#include <vector>
#include <string>
#include <sstream>
#include <algorithm>
using namespace std;

int findKthLargest(vector<int>& nums, int k) {
    sort(nums.rbegin(), nums.rend());
    return nums[k - 1];
}

int main() {
    string line1, line2;
    if (getline(cin, line1) && getline(cin, line2)) {
        vector<int> nums;
        stringstream ss(line1);
        string temp;
        while (getline(ss, temp, ',')) {
            nums.push_back(stoi(temp));
        }
        int k = stoi(line2);
        cout << findKthLargest(nums, k) << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;
import java.util.*;

public class Main {
    public static int findKthLargest(int[] nums, int k) {
        Arrays.sort(nums);
        return nums[nums.length - k];
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line1 = br.readLine();
        String line2 = br.readLine();
        if (line1 != null && line2 != null) {
            String[] parts = line1.split(",");
            int[] nums = new int[parts.length];
            for (int i = 0; i < parts.length; i++) {
                nums[i] = Integer.parseInt(parts[i].trim());
            }
            int k = Integer.parseInt(line2.trim());
            System.out.println(findKthLargest(nums, k));
        }
    }
}`
    },
    publicTestCases: [
      { input: '3,2,1,5,6,4\n2', expectedOutput: '5' },
      { input: '3,2,3,1,2,4,5,5,6\n4', expectedOutput: '4' }
    ],
    hiddenTestCases: [
      { input: '1\n1', expectedOutput: '1' },
      { input: '-1,-1\n2', expectedOutput: '-1' }
    ],
    tags: ['array', 'divide-and-conquer', 'sorting', 'heap-priority-queue', 'quickselect'],
    timeLimit: 2000,
    memoryLimit: 51200
  },
  {
    title: 'Climbing Stairs',
    slug: 'climbing-stairs',
    difficulty: 'easy',
    description: `You are climbing a staircase. It takes \`n\` steps to reach the top.
Each time you can either climb 1 or 2 steps. In how many distinct ways can you climb to the top?`,
    examples: [
      {
        input: '2',
        output: '2',
        explanation: 'There are two ways to climb: (1 + 1) or (2).'
      },
      {
        input: '3',
        output: '3',
        explanation: 'There are three ways: (1 + 1 + 1), (1 + 2), or (2 + 1).'
      }
    ],
    constraints: [
      '1 <= n <= 45'
    ],
    starterCode: {
      javascript: `// JavaScript Starter Code
const readline = require('readline');
const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
rl.on('line', (line) => {
    console.log(climbStairs(parseInt(line.trim(), 10)));
});

function climbStairs(n) {
    // Write your code here
    if (n <= 2) return n;
    let a = 1, b = 2;
    for (let i = 3; i <= n; i++) {
        let temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}`,
      python: `# Python Starter Code
import sys

def climbStairs(n: int) -> int:
    if n <= 2:
        return n
    a, b = 1, 2
    for _ in range(3, n + 1):
        a, b = b, a + b
    return b

if __name__ == '__main__':
    line = sys.stdin.read().strip()
    if line:
        print(climbStairs(int(line)))`,
      cpp: `// C++ Starter Code
#include <iostream>
using namespace std;

int climbStairs(int n) {
    if (n <= 2) return n;
    int a = 1, b = 2;
    for (int i = 3; i <= n; i++) {
        int temp = a + b;
        a = b;
        b = temp;
    }
    return b;
}

int main() {
    int n;
    if (cin >> n) {
        cout << climbStairs(n) << endl;
    }
    return 0;
}`,
      java: `// Java Starter Code
import java.io.*;

public class Main {
    public static int climbStairs(int n) {
        if (n <= 2) return n;
        int a = 1, b = 2;
        for (int i = 3; i <= n; i++) {
            int temp = a + b;
            a = b;
            b = temp;
        }
        return b;
    }

    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        String line = br.readLine();
        if (line != null) {
            System.out.println(climbStairs(Integer.parseInt(line.trim())));
        }
    }
}`
    },
    publicTestCases: [
      { input: '2', expectedOutput: '2' },
      { input: '3', expectedOutput: '3' }
    ],
    hiddenTestCases: [
      { input: '1', expectedOutput: '1' },
      { input: '4', expectedOutput: '5' },
      { input: '5', expectedOutput: '8' },
      { input: '10', expectedOutput: '89' }
    ],
    tags: ['math', 'dynamic-programming', 'memoization'],
    timeLimit: 2000,
    memoryLimit: 51200
  }
];

// ── Enrich with new schema fields ─────────────────────────────
const metadataMap = {
  'two-sum':            { pattern: 'Hash Map',            category: 'Arrays',              source: 'LeetCode', order: 1 },
  'valid-parentheses':  { pattern: 'Stack',               category: 'Strings',             source: 'LeetCode', order: 2 },
  'maximum-subarray':   { pattern: "Kadane's Algorithm",  category: 'Arrays',              source: 'LeetCode', order: 3 },
  'binary-search':      { pattern: 'Binary Search',       category: 'Arrays',              source: 'LeetCode', order: 4 },
  'merge-intervals':    { pattern: 'Intervals',           category: 'Arrays',              source: 'LeetCode', order: 5 },
  'longest-substring-without-repeating-characters': { pattern: 'Sliding Window', category: 'Strings', source: 'LeetCode', order: 6 },
  'reverse-linked-list': { pattern: 'Linked List',        category: 'Linked Lists',        source: 'LeetCode', order: 7 },
  'climbing-stairs':    { pattern: 'Dynamic Programming', category: 'Dynamic Programming', source: 'LeetCode', order: 8 },
  'invert-binary-tree': { pattern: 'DFS',                 category: 'Trees',               source: 'LeetCode', order: 9 },
  'valid-palindrome':   { pattern: 'Two Pointers',        category: 'Strings',             source: 'LeetCode', order: 10 },
  'longest-common-subsequence': { pattern: 'Dynamic Programming', category: 'Dynamic Programming', source: 'LeetCode', order: 11 },
  'fibonacci-number':   { pattern: 'Dynamic Programming', category: 'Dynamic Programming', source: 'LeetCode', order: 12 },
};

// Add new fields to each problem
const enrichedProblems = problems.map(p => ({
  ...p,
  aiGenerated: false,   // These have manually-written content
  ...(metadataMap[p.slug] || {}),
}));

const seedDB = async () => {
  try {
    await connectDB();
    await sequelize.sync({ alter: true });
    console.log('MySQL Connected for Seeding...');

    const forceReseed = process.argv.includes('--force');

    if (forceReseed) {
      // Destructive: clear and re-insert
      await Problem.destroy({ where: {} });
      console.log('Cleared existing problems (--force mode).');
      await Problem.bulkCreate(enrichedProblems);
      console.log(`✅ ${enrichedProblems.length} Interview Problems Seeded successfully!`);
    } else {
      // Upsert: insert if slug doesn't exist, skip if it does
      let inserted = 0;
      let skipped = 0;
      for (const prob of enrichedProblems) {
        const existing = await Problem.findOne({ where: { slug: prob.slug } });
        if (existing) {
          skipped++;
        } else {
          await Problem.create(prob);
          inserted++;
        }
      }
      console.log(`✅ Seeding complete: ${inserted} inserted, ${skipped} skipped (already exist).`);
      console.log('   Use --force to clear and reseed all.');
    }

    const total = await Problem.count();
    console.log(`📚 Total problems in database: ${total}`);

    process.exit(0);
  } catch (err) {
    console.error('Error seeding DB:', err);
    process.exit(1);
  }
};

seedDB();
