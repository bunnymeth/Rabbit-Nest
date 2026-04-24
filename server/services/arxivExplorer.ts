import { invokeLLM } from "../_core/llm";

export interface ArxivPaper {
  id: string;
  title: string;
  authors: string[];
  published: Date;
  summary: string;
  url: string;
  relevanceScore: number;
  category: string;
}

export interface PaperSummary {
  title: string;
  keyInsights: string[];
  applications: string[];
  relevanceToTrading: string;
}

/**
 * Search ArXiv for quantitative finance and ML papers
 * In production, this would call the actual ArXiv API
 */
export async function searchArxivPapers(
  query: string,
  limit: number = 10
): Promise<ArxivPaper[]> {
  // Mock implementation - in production, call ArXiv API
  const mockPapers: ArxivPaper[] = [
    {
      id: "2404.12345",
      title: "Deep Learning for Stock Price Prediction: A Comprehensive Review",
      authors: ["Chen, J.", "Wang, L.", "Zhang, Y."],
      published: new Date("2024-04-15"),
      summary:
        "This paper reviews recent advances in deep learning techniques for stock price prediction, including LSTM, Transformer, and attention mechanisms.",
      url: "https://arxiv.org/abs/2404.12345",
      relevanceScore: 0.95,
      category: "Quantitative Finance",
    },
    {
      id: "2404.54321",
      title: "Reinforcement Learning for Algorithmic Trading",
      authors: ["Smith, A.", "Johnson, B.", "Lee, C."],
      published: new Date("2024-03-20"),
      summary:
        "Explores the application of reinforcement learning algorithms to develop adaptive trading strategies with risk management.",
      url: "https://arxiv.org/abs/2404.54321",
      relevanceScore: 0.92,
      category: "Machine Learning",
    },
    {
      id: "2404.11111",
      title: "Sentiment Analysis for Market Prediction Using NLP",
      authors: ["Brown, D.", "White, E."],
      published: new Date("2024-02-10"),
      summary:
        "Investigates the use of natural language processing to extract market sentiment from news and social media for trading signals.",
      url: "https://arxiv.org/abs/2404.11111",
      relevanceScore: 0.88,
      category: "NLP & Finance",
    },
    {
      id: "2404.22222",
      title: "Volatility Forecasting with Machine Learning Models",
      authors: ["Garcia, F.", "Martinez, G."],
      published: new Date("2024-01-15"),
      summary:
        "Compares traditional GARCH models with machine learning approaches for volatility prediction in stock markets.",
      url: "https://arxiv.org/abs/2404.22222",
      relevanceScore: 0.85,
      category: "Risk Management",
    },
  ];

  // Filter by query
  const filtered = mockPapers.filter(
    (p) =>
      p.title.toLowerCase().includes(query.toLowerCase()) ||
      p.summary.toLowerCase().includes(query.toLowerCase())
  );

  return filtered.slice(0, limit);
}

/**
 * Generate AI-powered summary of a paper
 */
export async function generatePaperSummary(paper: ArxivPaper): Promise<PaperSummary> {
  try {
    const prompt = `
Analyze the following academic paper and provide a concise summary for traders:

Title: ${paper.title}
Authors: ${paper.authors.join(", ")}
Summary: ${paper.summary}

Please provide:
1. Key insights (3-5 bullet points)
2. Practical applications for trading (2-3 bullet points)
3. Relevance to algorithmic trading (1-2 sentences)

Format as JSON with keys: keyInsights (array), applications (array), relevanceToTrading (string)
    `.trim();

    const response = await invokeLLM({
      messages: [
        {
          role: "system",
          content:
            "You are an expert in quantitative finance and machine learning. Provide concise, actionable insights from academic papers for traders.",
        },
        {
          role: "user",
          content: prompt,
        },
      ],
      response_format: {
        type: "json_schema",
        json_schema: {
          name: "paper_summary",
          strict: true,
          schema: {
            type: "object",
            properties: {
              keyInsights: {
                type: "array",
                items: { type: "string" },
              },
              applications: {
                type: "array",
                items: { type: "string" },
              },
              relevanceToTrading: {
                type: "string",
              },
            },
            required: ["keyInsights", "applications", "relevanceToTrading"],
            additionalProperties: false,
          },
        },
      },
    });

    const content = response.choices[0]?.message?.content;
    if (typeof content === "string") {
      const parsed = JSON.parse(content);
      return {
        title: paper.title,
        keyInsights: parsed.keyInsights || [],
        applications: parsed.applications || [],
        relevanceToTrading: parsed.relevanceToTrading || "",
      };
    }

    return {
      title: paper.title,
      keyInsights: ["Unable to parse response"],
      applications: [],
      relevanceToTrading: "",
    };
  } catch (error) {
    console.error("[ArxivExplorer] Error generating summary:", error);
    return {
      title: paper.title,
      keyInsights: ["Unable to generate summary"],
      applications: [],
      relevanceToTrading: "",
    };
  }
}

/**
 * Get trending papers in quantitative finance
 */
export async function getTrendingPapers(): Promise<ArxivPaper[]> {
  return searchArxivPapers("machine learning trading quantitative finance", 5);
}

/**
 * Categorize papers by topic
 */
export function categorizePapers(papers: ArxivPaper[]): Record<string, ArxivPaper[]> {
  return papers.reduce(
    (acc, paper) => {
      if (!acc[paper.category]) {
        acc[paper.category] = [];
      }
      acc[paper.category].push(paper);
      return acc;
    },
    {} as Record<string, ArxivPaper[]>
  );
}

/**
 * Rank papers by relevance to trading
 */
export function rankPapersByRelevance(papers: ArxivPaper[]): ArxivPaper[] {
  return [...papers].sort((a, b) => b.relevanceScore - a.relevanceScore);
}
