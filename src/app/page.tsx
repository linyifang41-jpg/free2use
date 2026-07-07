"use client";

import { useState, useRef, useEffect } from "react";
import { tools } from "./data";
import { Tool, priceLabels, priceColors, categories as allCategories, PriceTier } from "./types";

export default function Home() {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<Tool[] | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [selectedPrice, setSelectedPrice] = useState<PriceTier | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const resultsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (hasSearched && resultsRef.current) {
      resultsRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }, [hasSearched, results]);

  const noResults = hasSearched && results?.length === 0;

  const doSearch = (q: string, cat: string | null, price: PriceTier | null) => {
    let filtered = tools;
    if (q.trim()) {
      const lower = q.trim().toLowerCase();
      filtered = filtered.filter(
        (t) =>
          t.name.toLowerCase().includes(lower) ||
          t.description.toLowerCase().includes(lower) ||
          t.tags.some((tag) => tag.toLowerCase().includes(lower)) ||
          t.alternativesTo.some((alt) => alt.toLowerCase().includes(lower))
      );
    }
    if (cat) filtered = filtered.filter((t) => t.category === cat);
    if (price) filtered = filtered.filter((t) => t.price === price);
    setResults(filtered);
    setHasSearched(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    doSearch(query, selectedCategory, selectedPrice);
  };

  const handleCategoryClick = (cat: string) => {
    const next = selectedCategory === cat ? null : cat;
    setSelectedCategory(next);
    doSearch(query, next, selectedPrice);
  };

  const handlePriceClick = (p: PriceTier) => {
    const next = selectedPrice === p ? null : p;
    setSelectedPrice(next);
    doSearch(query, selectedCategory, next);
  };

  const clearAll = () => {
    setQuery("");
    setSelectedCategory(null);
    setSelectedPrice(null);
    setResults(null);
    setHasSearched(false);
    inputRef.current?.focus();
  };

  const showResults = results !== null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-emerald-50 to-white">
      {/* Hero */}
      <section className="max-w-2xl mx-auto px-4 pt-16 pb-8 text-center">
        <h1 className="text-3xl font-bold text-emerald-800 mb-2">free2use</h1>
        <p className="text-sm text-gray-500 mb-8">
          学生党免费 / 低价工具搜索
        </p>

        <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder='搜工具名称、用途或替代品… 例如 "PDF 编辑"'
            className="flex-1 px-4 py-3 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400 focus:border-transparent bg-white shadow-sm"
          />
          <button
            type="submit"
            className="px-6 py-3 bg-emerald-600 text-white text-sm font-medium rounded-xl hover:bg-emerald-700 transition-colors shadow-sm"
          >
            搜索
          </button>
        </form>

        {/* 分类快捷筛选 */}
        <div className="flex flex-wrap justify-center gap-1.5 mb-3">
          {allCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleCategoryClick(cat)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                selectedCategory === cat
                  ? "bg-emerald-100 border-emerald-300 text-emerald-700"
                  : "bg-white border-gray-200 text-gray-500 hover:border-emerald-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* 价格筛选 */}
        <div className="flex flex-wrap justify-center gap-1.5">
          {(["free", "cheap", "student", "onetime"] as PriceTier[]).map((p) => (
            <button
              key={p}
              onClick={() => handlePriceClick(p)}
              className={`text-xs px-2.5 py-1 rounded-full border transition-colors ${
                selectedPrice === p
                  ? priceColors[p]
                  : "bg-white border-gray-200 text-gray-500"
              }`}
            >
              {priceLabels[p]}
            </button>
          ))}
        </div>

        {showResults && (
          <button
            onClick={clearAll}
            className="text-xs text-emerald-600 hover:text-emerald-700 mt-3 underline underline-offset-2"
          >
            清除筛选
          </button>
        )}
      </section>

      {/* 结果 */}
      <section ref={resultsRef} className="max-w-3xl mx-auto px-4 pb-16">
        {noResults ? (
          <div className="text-center py-16 text-gray-400">
            <p className="text-base mb-1">没找到匹配的工具</p>
            <p className="text-sm">试试其他关键词或分类</p>
          </div>
        ) : showResults ? (
          <>
            <p className="text-xs text-gray-400 mb-4 text-center">
              {results!.length} 个结果
            </p>
            <div className="space-y-3">
              {results!.map((tool) => (
                <div
                  key={tool.id}
                  className="bg-white border border-gray-200 rounded-xl p-4 hover:border-emerald-200 hover:shadow-sm transition-all"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h2 className="text-sm font-semibold text-gray-900">
                        {tool.name}
                      </h2>
                      <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                        {tool.description}
                      </p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        <span className={`text-[11px] px-1.5 py-0.5 rounded-full border font-medium ${priceColors[tool.price]}`}>
                          {priceLabels[tool.price]}
                        </span>
                        {tool.eduEmailRequired && (
                          <span className="text-[11px] px-1.5 py-0.5 rounded-full border border-blue-200 bg-blue-50 text-blue-600">
                            需教育邮箱
                          </span>
                        )}
                        {tool.tags.slice(0, 3).map((tag) => (
                          <span key={tag} className="text-[11px] px-1.5 py-0.5 rounded-full border border-gray-100 bg-gray-50 text-gray-400">
                            {tag}
                          </span>
                        ))}
                      </div>
                      <p className="text-[11px] text-gray-400 mt-1.5">{tool.priceNote}</p>
                    </div>
                    <a
                      href={tool.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="shrink-0 text-xs text-emerald-600 hover:text-emerald-700 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 rounded-lg transition-colors"
                    >
                      打开 →
                    </a>
                  </div>
                </div>
              ))}
            </div>
          </>
        ) : (
          /* 初始状态：展示推荐分类 */
          <div className="mt-12">
            <p className="text-xs text-gray-400 text-center mb-4">推荐热门分类</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-xl mx-auto">
              {[
                { cat: "办公套件", emoji: "📄" },
                { cat: "PDF & 文档处理", emoji: "📎" },
                { cat: "写作 & 笔记", emoji: "✏️" },
                { cat: "AI 助手", emoji: "🤖" },
                { cat: "云盘 & 同步", emoji: "☁️" },
                { cat: "日程 & 任务", emoji: "📋" },
              ].map(({ cat, emoji }) => (
                <button
                  key={cat}
                  onClick={() => {
                    setSelectedCategory(cat);
                    doSearch("", cat, null);
                  }}
                  className="bg-white border border-gray-200 rounded-xl p-3 text-center hover:border-emerald-200 hover:shadow-sm transition-all"
                >
                  <span className="text-lg">{emoji}</span>
                  <p className="text-xs text-gray-600 mt-1">{cat}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </section>

      <footer className="border-t border-gray-100 py-6 text-center text-xs text-gray-400">
        free2use — 信息仅供参考，价格可能随时变动
      </footer>
    </div>
  );
}
