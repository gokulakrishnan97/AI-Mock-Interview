import { Question } from '../types';

export const INITIAL_QUESTIONS: Question[] = [
  {
    id: 'two-sum-optimal',
    title: 'Two Sum & Optimization',
    category: 'dsa',
    difficulty: 'Easy',
    companyTags: ['Google', 'Meta', 'Amazon', 'Apple'],
    description: `Given an array of integers \`nums\` and an integer \`target\`, return indices of the two numbers such that they add up to \`target\`.

You may assume that each input would have **exactly one solution**, and you may not use the same element twice.

Return the indices in an array \`[index1, index2]\`. Your goal is to achieve optimal time complexity of **O(N)**.`,
    examples: [
      {
        input: 'nums = [2, 7, 11, 15], target = 9',
        output: '[0, 1]',
        explanation: 'Because nums[0] + nums[1] == 9, we return [0, 1].',
      },
      {
        input: 'nums = [3, 2, 4], target = 6',
        output: '[1, 2]',
      },
    ],
    constraints: [
      '2 <= nums.length <= 10^4',
      '-10^9 <= nums[i] <= 10^9',
      '-10^9 <= target <= 10^9',
      'Only one valid answer exists.',
    ],
    starterCode: {
      javascript: `function twoSum(nums, target) {
  // Write your solution here
  // Tip: Try to optimize from O(N^2) to O(N) using a Hash Map
  
}

// Example invocation for testing:
console.log(twoSum([2, 7, 11, 15], 9));`,
      typescript: `function twoSum(nums: number[], target: number): number[] {
  // Write your solution here
  const map = new Map<number, number>();
  for (let i = 0; i < nums.length; i++) {
    const diff = target - nums[i];
    if (map.has(diff)) {
      return [map.get(diff)!, i];
    }
    map.set(nums[i], i);
  }
  return [];
}`,
      python: `def two_sum(nums: list[int], target: int) -> list[int]:
    # Write your solution here
    seen = {}
    for i, num in enumerate(nums):
        diff = target - num
        if diff in seen:
            return [seen[diff], i]
        seen[num] = i
    return []`,
      java: `import java.util.HashMap;

class Solution {
    public int[] twoSum(int[] nums, int target) {
        HashMap<Integer, Integer> map = new HashMap<>();
        for (int i = 0; i < nums.length; i++) {
            int complement = target - nums[i];
            if (map.containsKey(complement)) {
                return new int[] { map.get(complement), i };
            }
            map.put(nums[i], i);
        }
        return new int[]{};
    }
}`,
      cpp: `#include <vector>
#include <unordered_map>

class Solution {
public:
    std::vector<int> twoSum(std::vector<int>& nums, int target) {
        std::unordered_map<int, int> seen;
        for (int i = 0; i < nums.size(); ++i) {
            int diff = target - nums[i];
            if (seen.find(diff) != seen.end()) {
                return {seen[diff], i};
            }
            seen[nums[i]] = i;
        }
        return {};
    }
};`,
    },
    testCases: [
      { id: 't1', input: 'nums = [2, 7, 11, 15], target = 9', expectedOutput: '[0, 1]' },
      { id: 't2', input: 'nums = [3, 2, 4], target = 6', expectedOutput: '[1, 2]' },
      { id: 't3', input: 'nums = [3, 3], target = 6', expectedOutput: '[0, 1]' },
    ],
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    hints: [
      'A brute force solution uses two nested loops resulting in O(N^2) time complexity.',
      'Can you store complements in a Hash Map to reduce lookup time from O(N) to O(1)?',
    ],
  },
  {
    id: 'valid-parentheses',
    title: 'Valid Parentheses & Stack Logic',
    category: 'dsa',
    difficulty: 'Easy',
    companyTags: ['Amazon', 'Microsoft', 'Bloomberg'],
    description: `Given a string \`s\` containing just the characters \`'('\`, \`')'\`, \`'{'\`, \`'}'\`, \`'['\` and \`']'\`, determine if the input string is valid.

An input string is valid if:
1. Open brackets must be closed by the same type of brackets.
2. Open brackets must be closed in the correct order.
3. Every close bracket has a corresponding open bracket of the same type.`,
    examples: [
      { input: 's = "()"', output: 'true' },
      { input: 's = "()[]{}"', output: 'true' },
      { input: 's = "(]"', output: 'false' },
    ],
    constraints: [
      '1 <= s.length <= 10^4',
      's consists of parentheses only \'()[]{}\'.',
    ],
    starterCode: {
      javascript: `function isValid(s) {
  // Use a stack to track matching open brackets
  const stack = [];
  const map = { ')': '(', '}': '{', ']': '[' };
  
  for (let char of s) {
    if (char in map) {
      if (stack.pop() !== map[char]) return false;
    } else {
      stack.push(char);
    }
  }
  return stack.length === 0;
}`,
      typescript: `function isValid(s: string): boolean {
  const stack: string[] = [];
  const pairs: Record<string, string> = { ')': '(', '}': '{', ']': '[' };
  for (const char of s) {
    if (pairs[char]) {
      if (stack.pop() !== pairs[char]) return false;
    } else {
      stack.push(char);
    }
  }
  return stack.length === 0;
}`,
      python: `def is_valid(s: str) -> bool:
    stack = []
    mapping = {")": "(", "}": "{", "]": "["}
    for char in s:
        if char in mapping:
            top = stack.pop() if stack else '#'
            if mapping[char] != top:
                return False
        else:
            stack.append(char)
    return not stack`,
      java: `import java.util.Stack;

class Solution {
    public boolean isValid(String s) {
        Stack<Character> stack = new Stack<>();
        for (char c : s.toCharArray()) {
            if (c == '(') stack.push(')');
            else if (c == '{') stack.push('}');
            else if (c == '[') stack.push(']');
            else if (stack.isEmpty() || stack.pop() != c) return false;
        }
        return stack.isEmpty();
    }
}`,
      cpp: `#include <string>
#include <stack>

class Solution {
public:
    bool isValid(std::string s) {
        std::stack<char> st;
        for (char c : s) {
            if (c == '(' || c == '{' || c == '[') st.push(c);
            else {
                if (st.empty()) return false;
                if (c == ')' && st.top() != '(') return false;
                if (c == '}' && st.top() != '{') return false;
                if (c == ']' && st.top() != '[') return false;
                st.pop();
            }
        }
        return st.empty();
    }
};`,
    },
    testCases: [
      { id: 't1', input: 's = "()"', expectedOutput: 'true' },
      { id: 't2', input: 's = "()[]{}"', expectedOutput: 'true' },
      { id: 't3', input: 's = "(]"', expectedOutput: 'false' },
      { id: 't4', input: 's = "([)]"', expectedOutput: 'false' },
    ],
    expectedTimeComplexity: 'O(N)',
    expectedSpaceComplexity: 'O(N)',
    hints: [
      'Think about last-in, first-out (LIFO) behavior. A Stack data structure naturally pairs closing brackets with the most recent unclosed bracket.',
    ],
  },
  {
    id: 'lru-cache-design',
    title: 'LRU Cache System Design & Implementation',
    category: 'backend',
    difficulty: 'Hard',
    companyTags: ['Google', 'Meta', 'Netflix', 'Uber'],
    description: `Design a data structure that follows the constraints of a **Least Recently Used (LRU) Cache**.

Implement the \`LRUCache\` class:
- \`LRUCache(capacity)\`: Initialize LRU cache with positive size \`capacity\`.
- \`get(key)\`: Return value of \`key\` if key exists, otherwise return \`-1\`.
- \`put(key, value)\`: Update or insert the value. If capacity is reached, evict the least recently used key before inserting.

Both \`get\` and \`put\` operations MUST run in **O(1)** average time complexity.`,
    examples: [
      {
        input: 'LRUCache lru = new LRUCache(2); lru.put(1,1); lru.put(2,2); lru.get(1); lru.put(3,3); lru.get(2);',
        output: 'get(1) => 1; get(2) => -1 (evicted)',
      },
    ],
    constraints: [
      '1 <= capacity <= 3000',
      '0 <= key <= 10^4',
      '0 <= value <= 10^5',
      'At most 2 * 10^5 calls to get and put.',
    ],
    starterCode: {
      javascript: `class LRUCache {
  constructor(capacity) {
    this.capacity = capacity;
    this.cache = new Map(); // Map preserves insertion order in JS
  }

  get(key) {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key);
    // Refresh position by deleting and re-setting
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key, value) {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      // Evict least recently used (first item in Map iterator)
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey);
    }
    this.cache.set(key, value);
  }
}`,
      typescript: `class LRUCache {
  private capacity: number;
  private cache: Map<number, number>;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.cache = new Map();
  }

  get(key: number): number {
    if (!this.cache.has(key)) return -1;
    const val = this.cache.get(key)!;
    this.cache.delete(key);
    this.cache.set(key, val);
    return val;
  }

  put(key: number, value: number): void {
    if (this.cache.has(key)) {
      this.cache.delete(key);
    } else if (this.cache.size >= this.capacity) {
      const oldestKey = this.cache.keys().next().value;
      this.cache.delete(oldestKey!);
    }
    this.cache.set(key, value);
  }
}`,
      python: `class LRUCache:
    def __init__(self, capacity: int):
        self.capacity = capacity
        self.cache = {}

    def get(self, key: int) -> int:
        if key not in self.cache:
            return -1
        val = self.cache.pop(key)
        self.cache[key] = val
        return val

    def put(self, key: int, value: int) -> None:
        if key in self.cache:
            self.cache.pop(key)
        elif len(self.cache) >= self.capacity:
            oldest = next(iter(self.cache))
            del self.cache[oldest]
        self.cache[key] = value`,
      java: `import java.util.LinkedHashMap;
import java.util.Map;

class LRUCache extends LinkedHashMap<Integer, Integer> {
    private int capacity;

    public LRUCache(int capacity) {
        super(capacity, 0.75f, true);
        this.capacity = capacity;
    }

    public int get(int key) {
        return super.getOrDefault(key, -1);
    }

    public void put(int key, int value) {
        super.put(key, value);
    }

    @Override
    protected boolean removeEldestEntry(Map.Entry<Integer, Integer> eldest) {
        return size() > capacity;
    }
}`,
      cpp: `#include <unordered_map>
#include <list>

class LRUCache {
    int capacity;
    std::list<std::pair<int, int>> items;
    std::unordered_map<int, std::list<std::pair<int, int>>::iterator> cache;
public:
    LRUCache(int cap) : capacity(cap) {}
    
    int get(int key) {
        if (cache.find(key) == cache.end()) return -1;
        items.splice(items.begin(), items, cache[key]);
        return cache[key]->second;
    }
    
    void put(int key, int value) {
        if (cache.find(key) != cache.end()) {
            cache[key]->second = value;
            items.splice(items.begin(), items, cache[key]);
            return;
        }
        if (items.size() == capacity) {
            auto last = items.back();
            cache.erase(last.first);
            items.pop_back();
        }
        items.push_front({key, value});
        cache[key] = items.begin();
    }
};`,
    },
    testCases: [
      { id: 't1', input: 'capacity=2, put(1,1), put(2,2), get(1), put(3,3), get(2)', expectedOutput: '1, -1' },
    ],
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(Capacity)',
    hints: [
      'To achieve O(1) for lookups AND O(1) for updating node order, combine a Doubly Linked List with a Hash Map.',
    ],
  },
  {
    id: 'debounce-decorator',
    title: 'Custom Debounce Function & Event Performance',
    category: 'frontend',
    difficulty: 'Medium',
    companyTags: ['Meta', 'Airbnb', 'Lyft'],
    description: `Implement a \`debounce(func, wait)\` higher-order function that delays invoking \`func\` until after \`wait\` milliseconds have elapsed since the last time the debounced function was invoked.

The debounced function must pass along all arguments to the original function and preserve the \`this\` context.`,
    examples: [
      {
        input: 'debounce(fetchSuggestions, 300)',
        output: 'Only fires fetchSuggestions 300ms after user stops typing.',
      },
    ],
    constraints: [
      'wait >= 0',
      'Should handle rapid successive calls correctly by resetting timer.',
    ],
    starterCode: {
      javascript: `function debounce(func, wait) {
  let timeoutId = null;
  
  return function(...args) {
    const context = this;
    clearTimeout(timeoutId);
    
    timeoutId = setTimeout(() => {
      func.apply(context, args);
    }, wait);
  };
}`,
      typescript: `function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeoutId: ReturnType<typeof setTimeout> | null = null;

  return function (this: any, ...args: Parameters<T>) {
    if (timeoutId) clearTimeout(timeoutId);
    timeoutId = setTimeout(() => {
      func.apply(this, args);
    }, wait);
  };
}`,
      python: `import time
from functools import wraps

def debounce(wait_seconds):
    def decorator(fn):
        last_call = [0]
        @wraps(fn)
        def debounced(*args, **kwargs):
            now = time.time()
            if now - last_call[0] >= wait_seconds:
                last_call[0] = now
                return fn(*args, **kwargs)
        return debounced
    return decorator`,
      java: `// Java debouncer simulation interface
import java.util.concurrent.*;

public class Debouncer {
    private final ScheduledExecutorService scheduler = Executors.newSingleThreadScheduledExecutor();
    private ConcurrentHashMap<Object, ScheduledFuture<?>> delayedFutures = new ConcurrentHashMap<>();

    public void debounce(Object key, Runnable runnable, long delay, TimeUnit unit) {
        ScheduledFuture<?> prev = delayedFutures.put(key, scheduler.schedule(runnable, delay, unit));
        if (prev != null) prev.cancel(false);
    }
}`,
      cpp: `#include <functional>
#include <chrono>
#include <thread>

template<typename Function>
auto debounce(Function fn, std::chrono::milliseconds wait) {
    // Basic concept for delayed execution
    return [fn, wait](auto&&... args) {
        std::this_thread::sleep_for(wait);
        fn(std::forward<decltype(args)>(args)...);
    };
}`,
    },
    testCases: [
      { id: 't1', input: 'call 3 times within 50ms (wait=100ms)', expectedOutput: 'Fires only once after 100ms delay' },
    ],
    expectedTimeComplexity: 'O(1)',
    expectedSpaceComplexity: 'O(1)',
    hints: [
      'Remember to call clearTimeout on existing timeout handles before setting a new timer.',
    ],
  },
];
