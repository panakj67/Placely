import OpenAI from "openai";

/**
 * AI Load Balancer - Distributes requests across multiple API keys
 * Strategies: round-robin, least-used, random
 */
class AILoadBalancer {
  constructor(apiKeys = [], strategy = "round-robin", baseURL = "https://openrouter.ai/api/v1") {
    this.apiKeys = apiKeys.filter(Boolean); // Remove empty keys
    this.baseURL = baseURL;
    this.strategy = strategy;
    this.currentIndex = 0;
    this.history = [];
    // Store up to 30 days of history (approximately 100k events at typical volume)
    // Can be configured via AI_STATS_MAX_HISTORY env var
    this.maxHistory = parseInt(process.env.AI_STATS_MAX_HISTORY || "100000", 10);
    
    // Track usage per key
    this.keyStats = {};
    this.apiKeys.forEach((key, idx) => {
      this.keyStats[idx] = {
        requests: 0,
        errors: 0,
        totalLatency: 0,
        lastUsed: null,
        status: "healthy",
        tokens: 0,
      };
    });

    if (this.apiKeys.length === 0) {
      throw new Error("No API keys provided to AILoadBalancer");
    }

    console.log(`[AILoadBalancer] Initialized with ${this.apiKeys.length} keys using ${strategy} strategy`);
  }

  /**
   * Select next API key based on strategy
   */
  selectKey() {
    if (this.strategy === "round-robin") {
      return this._roundRobin();
    } else if (this.strategy === "least-used") {
      return this._leastUsed();
    } else if (this.strategy === "random") {
      return this._random();
    }
    return 0;
  }

  _roundRobin() {
    const index = this.currentIndex % this.apiKeys.length;
    this.currentIndex++;
    return index;
  }

  _leastUsed() {
    let minRequests = Infinity;
    let selectedIndex = 0;

    for (let i = 0; i < this.apiKeys.length; i++) {
      if (this.keyStats[i].status === "healthy" && this.keyStats[i].requests < minRequests) {
        minRequests = this.keyStats[i].requests;
        selectedIndex = i;
      }
    }

    return selectedIndex;
  }

  _random() {
    const healthyKeys = Object.keys(this.keyStats).filter(
      (idx) => this.keyStats[idx].status === "healthy"
    );
    if (healthyKeys.length === 0) return 0;
    return parseInt(healthyKeys[Math.floor(Math.random() * healthyKeys.length)]);
  }

  /**
   * Get OpenAI client with selected API key
   */
  getClient() {
    const keyIndex = this.selectKey();
    const apiKey = this.apiKeys[keyIndex];
    
    return {
      client: new OpenAI({
        apiKey,
        baseURL: this.baseURL,
      }),
      keyIndex,
    };
  }

  _extractTokens(result) {
    try {
      if (!result || typeof result !== "object") return 0;
      return Number(
        result?.usage?.total_tokens ??
          result?.usage?.totalTokens ??
          result?.usage?.total ??
          0
      ) || 0;
    } catch {
      return 0;
    }
  }

  _recordHistory(entry) {
    this.history.push({
      timestamp: new Date().toISOString(),
      ...entry,
    });

    if (this.history.length > this.maxHistory) {
      this.history.splice(0, this.history.length - this.maxHistory);
    }
  }

  /**
   * Execute request with automatic retry on failure
   */
  async executeRequest(requestFn, maxRetries = 2) {
    let lastError;
    const startTime = Date.now();

    for (let attempt = 0; attempt < maxRetries; attempt++) {
      const { client, keyIndex } = this.getClient();
      try {
        const result = await requestFn(client);

        // Success
        const latency = Date.now() - startTime;
        const tokensUsed = this._extractTokens(result);
        this.keyStats[keyIndex].requests++;
        this.keyStats[keyIndex].totalLatency += latency;
        this.keyStats[keyIndex].lastUsed = new Date();
        this.keyStats[keyIndex].tokens += tokensUsed;
        this._recordHistory({
          keyIndex,
          type: "success",
          latency,
          tokens: tokensUsed,
        });

        console.log(
          `[AILoadBalancer] Key #${keyIndex} ✓ (${latency}ms) - Total: ${this.keyStats[keyIndex].requests} requests - Tokens: ${this.keyStats[keyIndex].tokens}`
        );

        return result;
      } catch (error) {
        lastError = error;
        this.keyStats[keyIndex].errors++;
        this._recordHistory({
          keyIndex,
          type: "error",
          latency: Date.now() - startTime,
          errorStatus: error?.status ?? null,
          message: error?.message ?? "Unknown error",
        });

        if (error?.status === 429) {
          // Rate limited - mark as unhealthy temporarily
          this.keyStats[keyIndex].status = "rate-limited";
          console.warn(`[AILoadBalancer] Key #${keyIndex} rate-limited. Retrying...`);
          
          // Reset status after 60 seconds
          setTimeout(() => {
            this.keyStats[keyIndex].status = "healthy";
          }, 60000);
        } else if (error?.status === 401) {
          // Invalid key - mark as dead
          this.keyStats[keyIndex].status = "dead";
          console.error(`[AILoadBalancer] Key #${keyIndex} is invalid (401). Disabling.`);
        }

        if (attempt < maxRetries - 1) {
          console.warn(
            `[AILoadBalancer] Attempt ${attempt + 1}/${maxRetries} failed. Retrying with next key...`
          );
          // Small delay before retry
          await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
        }
      }
    }

    throw new Error(
      `AILoadBalancer exhausted all retries. Last error: ${lastError?.message}`
    );
  }

  /**
   * Get balancer statistics
   */
  getStats() {
    return Object.entries(this.keyStats).map(([idx, stats]) => ({
      keyIndex: parseInt(idx),
      keyPreview: `...${this.apiKeys[idx]?.slice(-8)}`,
      ...stats,
      history: this.history.filter((entry) => entry.keyIndex === parseInt(idx)),
      avgLatency: stats.requests > 0 ? Math.round(stats.totalLatency / stats.requests) : 0,
      errorRate: stats.requests > 0 ? Math.round((stats.errors / stats.requests) * 100) : 0,
      tokens: stats.tokens ?? 0,
      tokensPerRequest: stats.requests > 0 ? Math.round((stats.tokens ?? 0) / stats.requests) : 0,
    }));
  }

  /**
   * Print formatted stats
   */
  printStats() {
    console.log("\n=== AI Load Balancer Statistics ===");
    this.getStats().forEach((stat) => {
      console.log(`Key #${stat.keyIndex} (${stat.keyPreview})`);
      console.log(`  Status: ${stat.status}`);
      console.log(`  Requests: ${stat.requests} | Errors: ${stat.errors} | Error Rate: ${stat.errorRate}%`);
      console.log(`  Avg Latency: ${stat.avgLatency}ms`);
      console.log(`  Last Used: ${stat.lastUsed ? new Date(stat.lastUsed).toLocaleString() : "Never"}`);
      console.log(`  Tokens: ${stat.tokens ?? 0} | Tokens/req: ${stat.tokensPerRequest ?? 0}`);
    });
    console.log("=====================================\n");
  }
}

export default AILoadBalancer;
