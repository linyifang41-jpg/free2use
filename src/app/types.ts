export interface Tool {
  id: string;
  name: string;
  description: string;
  category: string;
  tags: string[];
  price: "free" | "cheap" | "student" | "onetime";
  priceNote: string;
  url: string;
  alternativesTo: string[];
  chinaAccessible: boolean;
  eduEmailRequired: boolean;
  /** 最近一次连通性检查结果，由维护脚本更新 */
  lastCheckResult?: {
    ok: boolean;
    statusCode: number;
    checkedAt: string; // ISO date
    error?: string;
  };
}

export type PriceTier = Tool["price"];

export const categories = [
  "办公 & 文档",
  "写作 & 笔记",
  "AI & 工具",
  "设计 & 图片",
  "开发 & 代码",
  "视频 & 音频",
  "存储 & 同步",
  "生产力 & 协作",
  "学习 & 教育",
  "营销 & SEO",
] as const;

export const priceLabels: Record<PriceTier, string> = {
  free: "免费",
  cheap: "低价",
  student: "学生优惠",
  onetime: "买断",
};

export const priceColors: Record<PriceTier, string> = {
  free: "bg-emerald-100 text-emerald-700 border-emerald-200",
  cheap: "bg-sky-100 text-sky-700 border-sky-200",
  student: "bg-purple-100 text-purple-700 border-purple-200",
  onetime: "bg-amber-100 text-amber-700 border-amber-200",
};
