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
}

export type PriceTier = Tool["price"];

export const categories = [
  "办公套件",
  "文档 & 写作",
  "表格 & 数据",
  "PPT & 演示",
  "PDF & 文档处理",
  "邮件 & 通讯",
  "日程 & 任务",
  "云盘 & 同步",
  "协作 & 团队",
  "AI 助手",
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
