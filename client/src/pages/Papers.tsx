import DashboardLayout from "@/components/DashboardLayout";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Search, ExternalLink, Star } from "lucide-react";
import { useState } from "react";

interface Paper {
  id: string;
  title: string;
  authors: string;
  date: string;
  category: string;
  summary: string;
  url: string;
  relevance: number;
  saved: boolean;
}

const mockPapers: Paper[] = [
  {
    id: "1",
    title: "Deep Learning for Stock Market Prediction: A Systematic Review",
    authors: "Zhang et al., 2024",
    date: "2024-03-15",
    category: "Machine Learning",
    summary: "本論文綜合評估深度學習在股票市場預測中的應用，涵蓋 LSTM、CNN 和 Transformer 等架構的性能比較。",
    url: "https://arxiv.org/abs/2403.12345",
    relevance: 0.95,
    saved: true,
  },
  {
    id: "2",
    title: "Reinforcement Learning for Algorithmic Trading",
    authors: "Chen & Liu, 2024",
    date: "2024-02-20",
    category: "Reinforcement Learning",
    summary: "探討強化學習在自動交易策略中的應用，包括 Q-Learning 和 Policy Gradient 方法的實現。",
    url: "https://arxiv.org/abs/2402.54321",
    relevance: 0.88,
    saved: false,
  },
  {
    id: "3",
    title: "Attention Mechanisms in Financial Time Series Analysis",
    authors: "Wang et al., 2024",
    date: "2024-01-10",
    category: "Neural Networks",
    summary: "介紹注意力機制在金融時間序列分析中的創新應用，提高預測準確度。",
    url: "https://arxiv.org/abs/2401.98765",
    relevance: 0.82,
    saved: false,
  },
  {
    id: "4",
    title: "Sentiment Analysis for Market Prediction Using NLP",
    authors: "Kumar & Patel, 2024",
    date: "2024-01-05",
    category: "NLP",
    summary: "利用自然語言處理技術分析市場情緒，預測股價走勢。",
    url: "https://arxiv.org/abs/2401.11111",
    relevance: 0.75,
    saved: false,
  },
];

export default function Papers() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [savedOnly, setSavedOnly] = useState(false);
  const [papers, setPapers] = useState(mockPapers);

  const categories = Array.from(new Set(papers.map((p) => p.category)));

  const filteredPapers = papers.filter((paper) => {
    const matchesSearch =
      paper.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      paper.authors.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = !selectedCategory || paper.category === selectedCategory;
    const matchesSaved = !savedOnly || paper.saved;
    return matchesSearch && matchesCategory && matchesSaved;
  });

  const toggleSave = (id: string) => {
    setPapers(
      papers.map((p) => (p.id === id ? { ...p, saved: !p.saved } : p))
    );
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold text-foreground">ArXiv 論文探索</h1>
          <p className="text-muted-foreground mt-2">最新量化交易與機器學習研究論文</p>
        </div>

        {/* Search and Filters */}
        <div className="space-y-4">
          <div className="relative">
            <Search className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="搜尋論文標題或作者..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedCategory === null ? "default" : "outline"}
              onClick={() => setSelectedCategory(null)}
            >
              全部分類
            </Button>
            {categories.map((cat) => (
              <Button
                key={cat}
                variant={selectedCategory === cat ? "default" : "outline"}
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </Button>
            ))}
            <Button
              variant={savedOnly ? "default" : "outline"}
              onClick={() => setSavedOnly(!savedOnly)}
              className="ml-auto"
            >
              <Star className="w-4 h-4 mr-2" />
              已保存
            </Button>
          </div>
        </div>

        {/* Papers List */}
        <div className="space-y-4">
          {filteredPapers.length === 0 ? (
            <Card className="p-12 text-center">
              <BookOpen className="w-12 h-12 mx-auto text-muted-foreground mb-4" />
              <p className="text-muted-foreground">未找到符合條件的論文</p>
            </Card>
          ) : (
            filteredPapers.map((paper) => (
              <Card key={paper.id} className="p-6 hover:shadow-lg transition-shadow">
                <div className="space-y-3">
                  {/* Title and Category */}
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-foreground mb-2">{paper.title}</h3>
                      <p className="text-sm text-muted-foreground mb-2">{paper.authors}</p>
                      <div className="flex gap-2 flex-wrap">
                        <Badge variant="secondary">{paper.category}</Badge>
                        <Badge variant="outline">{paper.date}</Badge>
                        <Badge
                          variant="default"
                          className={`${
                            paper.relevance > 0.9
                              ? "bg-green-600"
                              : paper.relevance > 0.8
                              ? "bg-blue-600"
                              : "bg-gray-600"
                          }`}
                        >
                          相關度: {(paper.relevance * 100).toFixed(0)}%
                        </Badge>
                      </div>
                    </div>
                    <button
                      onClick={() => toggleSave(paper.id)}
                      className="p-2 hover:bg-muted rounded-lg transition-colors"
                    >
                      <Star
                        className={`w-5 h-5 ${
                          paper.saved ? "fill-yellow-400 text-yellow-400" : "text-muted-foreground"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Summary */}
                  <p className="text-sm text-muted-foreground bg-muted/50 p-3 rounded-lg">
                    {paper.summary}
                  </p>

                  {/* Actions */}
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      variant="default"
                      className="gap-2"
                      onClick={() => window.open(paper.url, "_blank")}
                    >
                      <ExternalLink className="w-4 h-4" />
                      查看論文
                    </Button>
                    <Button size="sm" variant="outline">
                      添加到分析
                    </Button>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>

        {/* Recommendations */}
        <Card className="p-6 bg-accent/5 border-accent/20">
          <h3 className="font-bold text-lg mb-3">推薦閱讀</h3>
          <p className="text-sm text-muted-foreground mb-4">
            根據您的交易策略，以下論文可能對您有幫助：
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li className="flex gap-2">
              <span className="text-accent">→</span>
              <span>深度學習在股票預測中的應用 (相關度: 95%)</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent">→</span>
              <span>強化學習算法交易策略 (相關度: 88%)</span>
            </li>
            <li className="flex gap-2">
              <span className="text-accent">→</span>
              <span>注意力機制在時間序列分析中的應用 (相關度: 82%)</span>
            </li>
          </ul>
        </Card>
      </div>
    </DashboardLayout>
  );
}
