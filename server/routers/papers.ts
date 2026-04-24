import { z } from "zod";
import { publicProcedure, router } from "../_core/trpc";
import {
  searchArxivPapers,
  generatePaperSummary,
  getTrendingPapers,
  categorizePapers,
  rankPapersByRelevance,
} from "../services/arxivExplorer";

export const papersRouter = router({
  /**
   * Search ArXiv papers
   */
  search: publicProcedure
    .input(
      z.object({
        query: z.string(),
        limit: z.number().optional().default(10),
      })
    )
    .query(async ({ input }) => {
      return await searchArxivPapers(input.query, input.limit);
    }),

  /**
   * Get trending papers
   */
  trending: publicProcedure.query(async () => {
    return await getTrendingPapers();
  }),

  /**
   * Generate summary for a paper
   */
  generateSummary: publicProcedure
    .input(
      z.object({
        paperId: z.string(),
        title: z.string(),
        summary: z.string(),
        authors: z.array(z.string()),
      })
    )
    .query(async ({ input }) => {
      const paper = {
        id: input.paperId,
        title: input.title,
        summary: input.summary,
        authors: input.authors,
        published: new Date(),
        url: `https://arxiv.org/abs/${input.paperId}`,
        relevanceScore: 0.8,
        category: "Quantitative Finance",
      };

      return await generatePaperSummary(paper);
    }),

  /**
   * Categorize papers by topic
   */
  categorize: publicProcedure
    .input(
      z.object({
        papers: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            category: z.string(),
            relevanceScore: z.number(),
          })
        ),
      })
    )
    .query(({ input }) => {
      // Convert input to full paper objects for categorization
      const papers = input.papers.map((p) => ({
        id: p.id,
        title: p.title,
        authors: [],
        published: new Date(),
        summary: "",
        url: `https://arxiv.org/abs/${p.id}`,
        relevanceScore: p.relevanceScore,
        category: p.category,
      }));

      return categorizePapers(papers);
    }),

  /**
   * Rank papers by relevance
   */
  rankByRelevance: publicProcedure
    .input(
      z.object({
        papers: z.array(
          z.object({
            id: z.string(),
            title: z.string(),
            relevanceScore: z.number(),
          })
        ),
      })
    )
    .query(({ input }) => {
      // Convert input to full paper objects for ranking
      const papers = input.papers.map((p) => ({
        id: p.id,
        title: p.title,
        authors: [],
        published: new Date(),
        summary: "",
        url: `https://arxiv.org/abs/${p.id}`,
        relevanceScore: p.relevanceScore,
        category: "Quantitative Finance",
      }));

      return rankPapersByRelevance(papers);
    }),
});
