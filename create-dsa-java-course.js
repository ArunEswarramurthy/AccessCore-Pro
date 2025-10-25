const { Course, CourseModule, CourseContent } = require('./backend/models');

async function createDSAJavaCourse() {
  try {
    console.log('Creating Advanced DSA Java Course...');
    
    const dsaCourse = await Course.create({
      title: 'Advanced Data Structures & Algorithms in Java',
      description: `<h2>Master Advanced DSA Concepts</h2>
      <p>Comprehensive course covering advanced data structures and algorithms using Java. Perfect for technical interviews and competitive programming.</p>
      <h3>What You'll Learn:</h3>
      <ul>
        <li>Advanced Tree Structures (AVL, Red-Black, B-Trees)</li>
        <li>Graph Algorithms (Dijkstra, Floyd-Warshall, MST)</li>
        <li>Dynamic Programming Patterns</li>
        <li>Advanced Sorting & Searching</li>
        <li>System Design Fundamentals</li>
      </ul>
      <h3>Prerequisites:</h3>
      <p>Basic Java programming, understanding of basic data structures (arrays, linked lists, stacks, queues)</p>`,
      category: 'Computer Science',
      difficulty: 'Advanced',
      language: 'English',
      estimatedDuration: 960, // 16 hours
      prerequisites: 'Java fundamentals, basic data structures knowledge',
      createdBy: 1,
      isPublished: true,
      publishDate: new Date(),
      enrollmentType: 'free',
      certificateEnabled: true,
      completionCriteria: 100
    });

    console.log('✅ Course created:', dsaCourse.title);

    // Module 1: Advanced Trees
    const treesModule = await CourseModule.create({
      courseId: dsaCourse.id,
      title: 'Advanced Tree Structures',
      description: 'Self-balancing trees, B-trees, and tree traversal algorithms',
      orderIndex: 1
    });

    await CourseContent.create({
      moduleId: treesModule.id,
      title: 'AVL Trees Implementation',
      type: 'text',
      content: `<h3>AVL Trees - Self-Balancing Binary Search Trees</h3>
      <p>AVL trees maintain balance through rotations, ensuring O(log n) operations.</p>
      <h4>Key Concepts:</h4>
      <ul>
        <li>Balance Factor: height(left) - height(right)</li>
        <li>Rotations: Left, Right, Left-Right, Right-Left</li>
        <li>Insertion and Deletion with rebalancing</li>
      </ul>
      <pre><code>class AVLNode {
    int data, height;
    AVLNode left, right;
    
    AVLNode(int data) {
        this.data = data;
        this.height = 1;
    }
}</code></pre>`,
      orderIndex: 1,
      duration: 45,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: treesModule.id,
      title: 'AVL Tree Operations Video',
      type: 'video',
      content: 'Visual explanation of AVL tree rotations and operations',
      videoUrl: 'https://www.youtube.com/watch?v=jDM6_TnYIqE',
      orderIndex: 2,
      duration: 30,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: treesModule.id,
      title: 'AVL Tree Coding Challenge',
      type: 'coding',
      content: `Implement a complete AVL Tree with insertion, deletion, and search operations.
      
Requirements:
1. Implement AVLNode class
2. Implement insert() with rotations
3. Implement delete() with rebalancing
4. Implement search() method
5. Handle all rotation cases

Test your implementation with various inputs and verify the tree remains balanced.`,
      orderIndex: 3,
      duration: 90,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: treesModule.id,
      title: 'Tree Structures Quiz',
      type: 'quiz',
      content: 'Test your understanding of advanced tree structures and operations',
      orderIndex: 4,
      duration: 20,
      mandatory: true
    });

    // Module 2: Graph Algorithms
    const graphModule = await CourseModule.create({
      courseId: dsaCourse.id,
      title: 'Advanced Graph Algorithms',
      description: 'Shortest path algorithms, minimum spanning trees, and graph traversals',
      orderIndex: 2
    });

    await CourseContent.create({
      moduleId: graphModule.id,
      title: 'Dijkstra\'s Algorithm',
      type: 'text',
      content: `<h3>Dijkstra's Shortest Path Algorithm</h3>
      <p>Find shortest paths from a source vertex to all other vertices in a weighted graph.</p>
      <h4>Algorithm Steps:</h4>
      <ol>
        <li>Initialize distances: source = 0, others = ∞</li>
        <li>Use priority queue to get minimum distance vertex</li>
        <li>Update distances of adjacent vertices</li>
        <li>Repeat until all vertices processed</li>
      </ol>
      <h4>Time Complexity: O((V + E) log V)</h4>
      <pre><code>public int[] dijkstra(int[][] graph, int src) {
    int V = graph.length;
    int[] dist = new int[V];
    boolean[] visited = new boolean[V];
    
    Arrays.fill(dist, Integer.MAX_VALUE);
    dist[src] = 0;
    
    PriorityQueue<int[]> pq = new PriorityQueue<>((a, b) -> a[1] - b[1]);
    pq.offer(new int[]{src, 0});
    
    while (!pq.isEmpty()) {
        int[] curr = pq.poll();
        int u = curr[0];
        
        if (visited[u]) continue;
        visited[u] = true;
        
        for (int v = 0; v < V; v++) {
            if (graph[u][v] != 0 && !visited[v]) {
                int newDist = dist[u] + graph[u][v];
                if (newDist < dist[v]) {
                    dist[v] = newDist;
                    pq.offer(new int[]{v, newDist});
                }
            }
        }
    }
    return dist;
}</code></pre>`,
      orderIndex: 1,
      duration: 50,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: graphModule.id,
      title: 'Graph Algorithms Visualization',
      type: 'video',
      content: 'Visual walkthrough of Dijkstra\'s algorithm and MST algorithms',
      videoUrl: 'https://www.youtube.com/watch?v=pVfj6mxhdMw',
      orderIndex: 2,
      duration: 40,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: graphModule.id,
      title: 'Minimum Spanning Tree',
      type: 'text',
      content: `<h3>Kruskal's and Prim's Algorithms</h3>
      <p>Find minimum spanning tree of a connected, weighted graph.</p>
      <h4>Kruskal's Algorithm:</h4>
      <ul>
        <li>Sort edges by weight</li>
        <li>Use Union-Find to detect cycles</li>
        <li>Add edge if it doesn't create cycle</li>
      </ul>
      <pre><code>class UnionFind {
    int[] parent, rank;
    
    UnionFind(int n) {
        parent = new int[n];
        rank = new int[n];
        for (int i = 0; i < n; i++) parent[i] = i;
    }
    
    int find(int x) {
        if (parent[x] != x) parent[x] = find(parent[x]);
        return parent[x];
    }
    
    boolean union(int x, int y) {
        int px = find(x), py = find(y);
        if (px == py) return false;
        if (rank[px] < rank[py]) parent[px] = py;
        else if (rank[px] > rank[py]) parent[py] = px;
        else { parent[py] = px; rank[px]++; }
        return true;
    }
}</code></pre>`,
      orderIndex: 3,
      duration: 40,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: graphModule.id,
      title: 'Graph Algorithms Test',
      type: 'test',
      content: 'Comprehensive test on graph algorithms including shortest path and MST',
      orderIndex: 4,
      duration: 45,
      mandatory: true
    });

    // Module 3: Dynamic Programming
    const dpModule = await CourseModule.create({
      courseId: dsaCourse.id,
      title: 'Advanced Dynamic Programming',
      description: 'Complex DP patterns, optimization techniques, and real-world applications',
      orderIndex: 3
    });

    await CourseContent.create({
      moduleId: dpModule.id,
      title: 'DP Patterns & Techniques',
      type: 'text',
      content: `<h3>Advanced Dynamic Programming Patterns</h3>
      <h4>1. Interval DP</h4>
      <p>Problems involving intervals or ranges (Matrix Chain Multiplication)</p>
      <h4>2. Digit DP</h4>
      <p>Count numbers with specific digit properties</p>
      <h4>3. Bitmask DP</h4>
      <p>Use bitmasks to represent states (Traveling Salesman)</p>
      <h4>4. Tree DP</h4>
      <p>DP on trees (Maximum path sum, tree diameter)</p>
      
      <h3>Matrix Chain Multiplication Example:</h3>
      <pre><code>public int matrixChainOrder(int[] p) {
    int n = p.length - 1;
    int[][] dp = new int[n][n];
    
    for (int len = 2; len <= n; len++) {
        for (int i = 0; i <= n - len; i++) {
            int j = i + len - 1;
            dp[i][j] = Integer.MAX_VALUE;
            
            for (int k = i; k < j; k++) {
                int cost = dp[i][k] + dp[k+1][j] + p[i]*p[k+1]*p[j+1];
                dp[i][j] = Math.min(dp[i][j], cost);
            }
        }
    }
    return dp[0][n-1];
}</code></pre>`,
      orderIndex: 1,
      duration: 60,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: dpModule.id,
      title: 'DP Problem Solving Session',
      type: 'video',
      content: 'Live problem solving session covering various DP patterns',
      videoUrl: 'https://www.youtube.com/watch?v=oBt53YbR9Kk',
      orderIndex: 2,
      duration: 75,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: dpModule.id,
      title: 'Advanced DP Challenge',
      type: 'coding',
      content: `Solve the "Edit Distance" problem using dynamic programming.

Problem: Given two strings word1 and word2, return the minimum number of operations required to convert word1 to word2.

Operations allowed:
1. Insert a character
2. Delete a character  
3. Replace a character

Example:
Input: word1 = "horse", word2 = "ros"
Output: 3
Explanation: 
horse -> rorse (replace 'h' with 'r')
rorse -> rose (remove 'r')
rose -> ros (remove 'e')

Implement the solution with O(mn) time and space complexity.`,
      orderIndex: 3,
      duration: 60,
      mandatory: true
    });

    // Module 4: System Design Basics
    const systemModule = await CourseModule.create({
      courseId: dsaCourse.id,
      title: 'System Design Fundamentals',
      description: 'Scalability, load balancing, caching, and distributed systems basics',
      orderIndex: 4
    });

    await CourseContent.create({
      moduleId: systemModule.id,
      title: 'Scalability Principles',
      type: 'text',
      content: `<h3>System Design Fundamentals</h3>
      <h4>Key Concepts:</h4>
      <ul>
        <li><strong>Scalability:</strong> Horizontal vs Vertical scaling</li>
        <li><strong>Load Balancing:</strong> Distribute traffic across servers</li>
        <li><strong>Caching:</strong> Redis, Memcached, CDN</li>
        <li><strong>Database:</strong> SQL vs NoSQL, sharding, replication</li>
        <li><strong>Microservices:</strong> Service decomposition</li>
      </ul>
      
      <h4>Load Balancer Implementation:</h4>
      <pre><code>class LoadBalancer {
    private List<String> servers;
    private int currentIndex = 0;
    
    public LoadBalancer(List<String> servers) {
        this.servers = new ArrayList<>(servers);
    }
    
    // Round Robin Algorithm
    public String getServer() {
        if (servers.isEmpty()) return null;
        String server = servers.get(currentIndex);
        currentIndex = (currentIndex + 1) % servers.size();
        return server;
    }
    
    // Weighted Round Robin
    public String getWeightedServer(Map<String, Integer> weights) {
        // Implementation for weighted distribution
        return selectByWeight(weights);
    }
}</code></pre>`,
      orderIndex: 1,
      duration: 45,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: systemModule.id,
      title: 'System Design Interview',
      type: 'video',
      content: 'How to approach system design interviews with real examples',
      videoUrl: 'https://www.youtube.com/watch?v=UzLMhqg3_Wc',
      orderIndex: 2,
      duration: 50,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: systemModule.id,
      title: 'Design a URL Shortener',
      type: 'coding',
      content: `Design and implement a URL shortener service like bit.ly

Requirements:
1. Shorten long URLs to 6-character codes
2. Redirect short URLs to original URLs
3. Handle 100M URLs per day
4. 100:1 read/write ratio

Design considerations:
- Database schema
- URL encoding algorithm
- Caching strategy
- Rate limiting
- Analytics

Implement the core URL shortening and retrieval logic in Java.`,
      orderIndex: 3,
      duration: 90,
      mandatory: true
    });

    await CourseContent.create({
      moduleId: systemModule.id,
      title: 'Final Assessment',
      type: 'test',
      content: 'Comprehensive test covering all advanced DSA and system design concepts',
      orderIndex: 4,
      duration: 60,
      mandatory: true
    });

    console.log('✅ All modules and content created successfully!');
    console.log(`
🎉 ADVANCED DSA JAVA COURSE CREATED!

📚 Course: ${dsaCourse.title}
🎯 Level: ${dsaCourse.difficulty}
⏱️  Duration: ${dsaCourse.estimatedDuration} minutes (16 hours)
📖 Modules: 4
📝 Content Items: 16

Modules Created:
1. Advanced Tree Structures (AVL Trees, Rotations)
2. Advanced Graph Algorithms (Dijkstra, MST)
3. Advanced Dynamic Programming (Complex patterns)
4. System Design Fundamentals (Scalability, Load Balancing)

Ready for students to enroll and start learning!
    `);

  } catch (error) {
    console.error('❌ Error creating DSA course:', error);
  }
}

// Run the function
createDSAJavaCourse();