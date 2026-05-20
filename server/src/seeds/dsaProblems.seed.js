export const DSA_PROBLEMS_SEED = [
  {
    slug: "minimum-cost-network-cables",
    title: "Minimum Cost Network Cables",
    difficulty: "Hard",
    topic: "Graph",
    tags: ["graph", "mst", "union-find"],
    companies: ["Infosys"],
    premium: false,
    description:
      "Infosys engineers are designing a secure office network connecting multiple systems. Each cable connection has a cost. Find the minimum total cost required to connect all systems.\n\nInput Format\n- First line: integers n and m\n- Next m lines: u v w representing a cable between u and v with cost w\n\nOutput Format\n- Print minimum cost required to connect all systems.",
    constraintsText:
      "1 ≤ n ≤ 1e5\n1 ≤ m ≤ 2e5",
    examples: [
      {
        input: "4 5\n1 2 1\n1 3 4\n2 3 2\n2 4 5\n3 4 3",
        output: "6",
      },
    ],
    tests: [
      {
        stdin: "4 5\n1 2 1\n1 3 4\n2 3 2\n2 4 5\n3 4 3\n",
        expectedOutput: "6\n",
        sample: true,
      },
      {
        stdin: "3 3\n1 2 10\n2 3 5\n1 3 1\n",
        expectedOutput: "6\n",
        sample: false,
      },
    ],
  },

  {
    slug: "warehouse-robot-paths",
    title: "Warehouse Robot Paths",
    difficulty: "Medium",
    topic: "Dynamic Programming",
    tags: ["dp", "matrix"],
    companies: ["Infosys"],
    premium: false,
    description:
      "An automated warehouse robot moves only right or down inside a grid. Some cells are blocked. Find the number of unique paths from the top-left corner to the bottom-right corner.\n\nInput Format\n- First line: integers n and m\n- Next n lines: grid values where 0 means free cell and 1 means blocked\n\nOutput Format\n- Print number of unique paths.",
    constraintsText:
      "1 ≤ n, m ≤ 1000",
    examples: [
      {
        input: "3 3\n0 0 0\n0 1 0\n0 0 0",
        output: "2",
      },
    ],
    tests: [
      {
        stdin: "3 3\n0 0 0\n0 1 0\n0 0 0\n",
        expectedOutput: "2\n",
        sample: true,
      },
      {
        stdin: "2 2\n0 1\n0 0\n",
        expectedOutput: "1\n",
        sample: false,
      },
    ],
  },

  {
    slug: "smart-city-electric-grid",
    title: "Smart City Electric Grid",
    difficulty: "Hard",
    topic: "Graph",
    tags: ["graph", "dijkstra", "heap"],
    companies: ["Infosys"],
    premium: false,
    description:
      "A smart city distributes electricity through weighted underground connections. Find the shortest transmission cost from the main station to all other stations.\n\nInput Format\n- First line: integers n and m\n- Next m lines: u v w representing a connection with cost w\n- Last line: source node\n\nOutput Format\n- Print shortest distances from source to all nodes.",
    constraintsText:
      "1 ≤ n ≤ 1e5\n1 ≤ m ≤ 2e5",
    examples: [
      {
        input: "5 6\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n4 5 1\n1",
        output: "0 2 3 9 6",
      },
    ],
    tests: [
      {
        stdin: "5 6\n1 2 2\n1 3 4\n2 3 1\n2 4 7\n3 5 3\n4 5 1\n1\n",
        expectedOutput: "0 2 3 9 6\n",
        sample: true,
      },
      {
        stdin: "4 4\n1 2 1\n2 3 2\n1 4 7\n3 4 1\n1\n",
        expectedOutput: "0 1 3 4\n",
        sample: false,
      },
    ],
  },

  {
    slug: "cyber-security-log-analysis",
    title: "Cyber Security Log Analysis",
    difficulty: "Hard",
    topic: "Sliding Window",
    tags: ["sliding-window", "hashmap", "string"],
    companies: ["Infosys"],
    premium: false,
    description:
      "A cybersecurity system analyzes a stream of login attempts. Find the length of the smallest substring containing all unique characters present in the entire log string.\n\nInput Format\n- First line: string s\n\nOutput Format\n- Print length of the smallest valid substring.",
    constraintsText:
      "1 ≤ |s| ≤ 1e5",
    examples: [
      {
        input: "aabcbcdbca",
        output: "4",
      },
    ],
    tests: [
      {
        stdin: "aabcbcdbca\n",
        expectedOutput: "4\n",
        sample: true,
      },
      {
        stdin: "aaaa\n",
        expectedOutput: "1\n",
        sample: false,
      },
    ],
  },

  {
    slug: "ai-server-load-balancer",
    title: "AI Server Load Balancer",
    difficulty: "Hard",
    topic: "Heap",
    tags: ["heap", "greedy"],
    companies: ["Infosys"],
    premium: false,
    description:
      "Infosys AI servers process tasks with varying loads. Each second, the most loaded server can reduce its load by half. Find the minimum possible total load after performing k operations.\n\nInput Format\n- First line: integers n and k\n- Second line: server loads\n\nOutput Format\n- Print minimum possible total load.",
    constraintsText:
      "1 ≤ n ≤ 1e5\n1 ≤ k ≤ 1e5",
    examples: [
      {
        input: "3 3\n10 20 7",
        output: "14",
      },
    ],
    tests: [
      {
        stdin: "3 3\n10 20 7\n",
        expectedOutput: "14\n",
        sample: true,
      },
      {
        stdin: "4 2\n8 4 6 2\n",
        expectedOutput: "13\n",
        sample: false,
      },
    ],
  },
];