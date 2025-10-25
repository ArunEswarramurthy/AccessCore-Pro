-- Advanced DSA Java Course Creation Script
-- Run this in your MySQL database

USE test_platform;

-- Insert the main course
INSERT INTO courses (
    title, 
    description, 
    category, 
    difficulty, 
    language, 
    estimatedDuration, 
    prerequisites, 
    createdBy, 
    isPublished, 
    publishDate, 
    enrollmentType, 
    certificateEnabled, 
    completionCriteria,
    createdAt,
    updatedAt
) VALUES (
    'Advanced Data Structures & Algorithms in Java',
    '<h2>Master Advanced DSA Concepts</h2><p>Comprehensive course covering advanced data structures and algorithms using Java. Perfect for technical interviews and competitive programming.</p><h3>What You''ll Learn:</h3><ul><li>Advanced Tree Structures (AVL, Red-Black, B-Trees)</li><li>Graph Algorithms (Dijkstra, Floyd-Warshall, MST)</li><li>Dynamic Programming Patterns</li><li>Advanced Sorting & Searching</li><li>System Design Fundamentals</li></ul><h3>Prerequisites:</h3><p>Basic Java programming, understanding of basic data structures (arrays, linked lists, stacks, queues)</p>',
    'Computer Science',
    'Advanced',
    'English',
    960,
    'Java fundamentals, basic data structures knowledge',
    1,
    1,
    NOW(),
    'free',
    1,
    100,
    NOW(),
    NOW()
);

-- Get the course ID (assuming it's the last inserted course)
SET @course_id = LAST_INSERT_ID();

-- Module 1: Advanced Tree Structures
INSERT INTO course_modules (courseId, title, description, orderIndex, createdAt, updatedAt) VALUES
(@course_id, 'Advanced Tree Structures', 'Self-balancing trees, B-trees, and tree traversal algorithms', 1, NOW(), NOW());
SET @trees_module_id = LAST_INSERT_ID();

-- Module 2: Advanced Graph Algorithms  
INSERT INTO course_modules (courseId, title, description, orderIndex, createdAt, updatedAt) VALUES
(@course_id, 'Advanced Graph Algorithms', 'Shortest path algorithms, minimum spanning trees, and graph traversals', 2, NOW(), NOW());
SET @graph_module_id = LAST_INSERT_ID();

-- Module 3: Advanced Dynamic Programming
INSERT INTO course_modules (courseId, title, description, orderIndex, createdAt, updatedAt) VALUES
(@course_id, 'Advanced Dynamic Programming', 'Complex DP patterns, optimization techniques, and real-world applications', 3, NOW(), NOW());
SET @dp_module_id = LAST_INSERT_ID();

-- Module 4: System Design Fundamentals
INSERT INTO course_modules (courseId, title, description, orderIndex, createdAt, updatedAt) VALUES
(@course_id, 'System Design Fundamentals', 'Scalability, load balancing, caching, and distributed systems basics', 4, NOW(), NOW());
SET @system_module_id = LAST_INSERT_ID();

-- Content for Module 1: Advanced Tree Structures
INSERT INTO course_contents (moduleId, title, type, content, orderIndex, duration, mandatory, createdAt, updatedAt) VALUES
(@trees_module_id, 'AVL Trees Implementation', 'text', 
'<h3>AVL Trees - Self-Balancing Binary Search Trees</h3><p>AVL trees maintain balance through rotations, ensuring O(log n) operations.</p><h4>Key Concepts:</h4><ul><li>Balance Factor: height(left) - height(right)</li><li>Rotations: Left, Right, Left-Right, Right-Left</li><li>Insertion and Deletion with rebalancing</li></ul><pre><code>class AVLNode {\n    int data, height;\n    AVLNode left, right;\n    \n    AVLNode(int data) {\n        this.data = data;\n        this.height = 1;\n    }\n}</code></pre>', 
1, 45, 1, NOW(), NOW()),

(@trees_module_id, 'AVL Tree Operations Video', 'video',
'Visual explanation of AVL tree rotations and operations',
2, 30, 1, NOW(), NOW()),

(@trees_module_id, 'AVL Tree Coding Challenge', 'coding',
'Implement a complete AVL Tree with insertion, deletion, and search operations.\n\nRequirements:\n1. Implement AVLNode class\n2. Implement insert() with rotations\n3. Implement delete() with rebalancing\n4. Implement search() method\n5. Handle all rotation cases\n\nTest your implementation with various inputs and verify the tree remains balanced.',
3, 90, 1, NOW(), NOW()),

(@trees_module_id, 'Tree Structures Quiz', 'quiz',
'Test your understanding of advanced tree structures and operations',
4, 20, 1, NOW(), NOW());

-- Content for Module 2: Advanced Graph Algorithms
INSERT INTO course_contents (moduleId, title, type, content, orderIndex, duration, mandatory, createdAt, updatedAt) VALUES
(@graph_module_id, 'Dijkstra''s Algorithm', 'text',
'<h3>Dijkstra''s Shortest Path Algorithm</h3><p>Find shortest paths from a source vertex to all other vertices in a weighted graph.</p><h4>Algorithm Steps:</h4><ol><li>Initialize distances: source = 0, others = ∞</li><li>Use priority queue to get minimum distance vertex</li><li>Update distances of adjacent vertices</li><li>Repeat until all vertices processed</li></ol><h4>Time Complexity: O((V + E) log V)</h4><pre><code>public int[] dijkstra(int[][] graph, int src) {\n    int V = graph.length;\n    int[] dist = new int[V];\n    boolean[] visited = new boolean[V];\n    \n    Arrays.fill(dist, Integer.MAX_VALUE);\n    dist[src] = 0;\n    \n    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);\n    pq.offer(new int[]{src, 0});\n    \n    while (!pq.isEmpty()) {\n        int[] curr = pq.poll();\n        int u = curr[0];\n        \n        if (visited[u]) continue;\n        visited[u] = true;\n        \n        for (int v = 0; v < V; v++) {\n            if (graph[u][v] != 0 && !visited[v]) {\n                int newDist = dist[u] + graph[u][v];\n                if (newDist < dist[v]) {\n                    dist[v] = newDist;\n                    pq.offer(new int[]{v, newDist});\n                }\n            }\n        }\n    }\n    return dist;\n}</code></pre>',
1, 50, 1, NOW(), NOW()),

(@graph_module_id, 'Graph Algorithms Visualization', 'video',
'Visual walkthrough of Dijkstra''s algorithm and MST algorithms',
2, 40, 1, NOW(), NOW()),

(@graph_module_id, 'Minimum Spanning Tree', 'text',
'<h3>Kruskal''s and Prim''s Algorithms</h3><p>Find minimum spanning tree of a connected, weighted graph.</p><h4>Kruskal''s Algorithm:</h4><ul><li>Sort edges by weight</li><li>Use Union-Find to detect cycles</li><li>Add edge if it doesn''t create cycle</li></ul><pre><code>class UnionFind {\n    int[] parent, rank;\n    \n    UnionFind(int n) {\n        parent = new int[n];\n        rank = new int[n];\n        for (int i = 0; i < n; i++) parent[i] = i;\n    }\n    \n    int find(int x) {\n        if (parent[x] != x) parent[x] = find(parent[x]);\n        return parent[x];\n    }\n    \n    boolean union(int x, int y) {\n        int px = find(x), py = find(y);\n        if (px == py) return false;\n        if (rank[px] < rank[py]) parent[px] = py;\n        else if (rank[px] > rank[py]) parent[py] = px;\n        else { parent[py] = px; rank[px]++; }\n        return true;\n    }\n}</code></pre>',
3, 40, 1, NOW(), NOW()),

(@graph_module_id, 'Graph Algorithms Test', 'test',
'Comprehensive test on graph algorithms including shortest path and MST',
4, 45, 1, NOW(), NOW());

-- Content for Module 3: Advanced Dynamic Programming
INSERT INTO course_contents (moduleId, title, type, content, orderIndex, duration, mandatory, createdAt, updatedAt) VALUES
(@dp_module_id, 'DP Patterns & Techniques', 'text',
'<h3>Advanced Dynamic Programming Patterns</h3><h4>1. Interval DP</h4><p>Problems involving intervals or ranges (Matrix Chain Multiplication)</p><h4>2. Digit DP</h4><p>Count numbers with specific digit properties</p><h4>3. Bitmask DP</h4><p>Use bitmasks to represent states (Traveling Salesman)</p><h4>4. Tree DP</h4><p>DP on trees (Maximum path sum, tree diameter)</p><h3>Matrix Chain Multiplication Example:</h3><pre><code>public int matrixChainOrder(int[] p) {\n    int n = p.length - 1;\n    int[][] dp = new int[n][n];\n    \n    for (int len = 2; len <= n; len++) {\n        for (int i = 0; i <= n - len; i++) {\n            int j = i + len - 1;\n            dp[i][j] = Integer.MAX_VALUE;\n            \n            for (int k = i; k < j; k++) {\n                int cost = dp[i][k] + dp[k+1][j] + p[i]*p[k+1]*p[j+1];\n                dp[i][j] = Math.min(dp[i][j], cost);\n            }\n        }\n    }\n    return dp[0][n-1];\n}</code></pre>',
1, 60, 1, NOW(), NOW()),

(@dp_module_id, 'DP Problem Solving Session', 'video',
'Live problem solving session covering various DP patterns',
2, 75, 1, NOW(), NOW()),

(@dp_module_id, 'Advanced DP Challenge', 'coding',
'Solve the "Edit Distance" problem using dynamic programming.\n\nProblem: Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2.\n\nOperations allowed:\n1. Insert a character\n2. Delete a character\n3. Replace a character\n\nExample:\nInput: word1 = "horse", word2 = "ros"\nOutput: 3\nExplanation:\nhorse -> rorse (replace ''h'' with ''r'')\nrorse -> rose (remove ''r'')\nrose -> ros (remove ''e'')\n\nImplement the solution with O(mn) time and space complexity.',
3, 60, 1, NOW(), NOW());

-- Content for Module 4: System Design Fundamentals
INSERT INTO course_contents (moduleId, title, type, content, orderIndex, duration, mandatory, createdAt, updatedAt) VALUES
(@system_module_id, 'Scalability Principles', 'text',
'<h3>System Design Fundamentals</h3><h4>Key Concepts:</h4><ul><li><strong>Scalability:</strong> Horizontal vs Vertical scaling</li><li><strong>Load Balancing:</strong> Distribute traffic across servers</li><li><strong>Caching:</strong> Redis, Memcached, CDN</li><li><strong>Database:</strong> SQL vs NoSQL, sharding, replication</li><li><strong>Microservices:</strong> Service decomposition</li></ul><h4>Load Balancer Implementation:</h4><pre><code>class LoadBalancer {\n    private List<String> servers;\n    private int currentIndex = 0;\n    \n    public LoadBalancer(List<String> servers) {\n        this.servers = new ArrayList<>(servers);\n    }\n    \n    // Round Robin Algorithm\n    public String getServer() {\n        if (servers.isEmpty()) return null;\n        String server = servers.get(currentIndex);\n        currentIndex = (currentIndex + 1) % servers.size();\n        return server;\n    }\n    \n    // Weighted Round Robin\n    public String getWeightedServer(Map<String, Integer> weights) {\n        // Implementation for weighted distribution\n        return selectByWeight(weights);\n    }\n}</code></pre>',
1, 45, 1, NOW(), NOW()),

(@system_module_id, 'System Design Interview', 'video',
'How to approach system design interviews with real examples',
2, 50, 1, NOW(), NOW()),

(@system_module_id, 'Design a URL Shortener', 'coding',
'Design and implement a URL shortener service like bit.ly\n\nRequirements:\n1. Shorten long URLs to 6-character codes\n2. Redirect short URLs to original URLs\n3. Handle 100M URLs per day\n4. 100:1 read/write ratio\n\nDesign considerations:\n- Database schema\n- URL encoding algorithm\n- Caching strategy\n- Rate limiting\n- Analytics\n\nImplement the core URL shortening and retrieval logic in Java.',
3, 90, 1, NOW(), NOW()),

(@system_module_id, 'Final Assessment', 'test',
'Comprehensive test covering all advanced DSA and system design concepts',
4, 60, 1, NOW(), NOW());

-- Update video URLs for actual content
UPDATE course_contents SET videoUrl = 'https://www.youtube.com/watch?v=jDM6_TnYIqE' WHERE title = 'AVL Tree Operations Video';
UPDATE course_contents SET videoUrl = 'https://www.youtube.com/watch?v=pVfj6mxhdMw' WHERE title = 'Graph Algorithms Visualization';
UPDATE course_contents SET videoUrl = 'https://www.youtube.com/watch?v=oBt53YbR9Kk' WHERE title = 'DP Problem Solving Session';
UPDATE course_contents SET videoUrl = 'https://www.youtube.com/watch?v=UzLMhqg3_Wc' WHERE title = 'System Design Interview';

SELECT 'Advanced DSA Java Course Created Successfully!' as Status;
SELECT 
    c.title as 'Course Title',
    c.difficulty as 'Level',
    c.estimatedDuration as 'Duration (minutes)',
    COUNT(DISTINCT cm.id) as 'Modules',
    COUNT(cc.id) as 'Content Items'
FROM courses c
LEFT JOIN course_modules cm ON c.id = cm.courseId
LEFT JOIN course_contents cc ON cm.id = cc.moduleId
WHERE c.id = @course_id
GROUP BY c.id;