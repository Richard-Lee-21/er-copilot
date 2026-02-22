"use client";

import { Lightbulb, AlertTriangle, HelpCircle, Send } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { DocumentType } from "@/lib/types";

interface TipsCardProps {
  documentType: DocumentType;
}

const tipsConfig: Record<DocumentType, {
  delivery: string[];
  risks: string[];
  notes: string[];
  faq: { q: string; a: string }[];
}> = {
  TERMINATION_NOTICE: {
    delivery: [
      "建议通过EMS快递寄送并保留回执",
      "可当面送达并要求员工签收",
      "如员工拒收，可通过公证方式送达",
    ],
    risks: [
      "确保解除理由符合《劳动合同法》第三十九条规定",
      "注意保留违纪证据原件",
      "避免在医疗期、孕期等特殊期间解除",
    ],
    notes: [
      "通知送达后60日内员工可申请劳动仲裁",
      "建议事先征求工会意见",
      "注意保存送达凭证",
    ],
    faq: [
      { q: "员工拒绝签收怎么办？", a: "可通过EMS寄送至身份证地址，保留邮寄凭证；或通过公证送达" },
      { q: "需要提前通知吗？", a: "严重违纪解除无需提前30天通知，但需要支付工资至解除日" },
    ],
  },
  WARNING_LETTER: {
    delivery: [
      "建议通过公司内部系统发送并抄送相关部门",
      "可当面送达并要求签收",
      "保留送达记录",
    ],
    risks: [
      "警告内容需客观准确",
      "避免使用歧视性或侮辱性语言",
    ],
    notes: [
      "书面警告应记入员工档案",
      "多次警告可作为后续解除合同的依据",
    ],
    faq: [
      { q: "警告信需要员工签字吗？", a: "建议要求员工签字确认，如拒绝签字可由两名以上证人见证" },
    ],
  },
  RESPONSE_LETTER: {
    delivery: [
      "通过正式渠道回复（邮件、EMS）",
      "保留回复凭证",
    ],
    risks: [
      "回复内容需谨慎，避免承认不利事实",
      "建议由法务审核后发出",
    ],
    notes: [
      "回复应在合理期限内",
      "语气需保持专业和客观",
    ],
    faq: [
      { q: "回复期限是多久？", a: "建议在收到申诉后10个工作日内回复" },
    ],
  },
  PROBATION_NOTICE: {
    delivery: [
      "试用期终止需在试用期届满前送达",
      "建议通过EMS寄送并保留凭证",
    ],
    risks: [
      "必须在试用期届满前通知",
      "需证明不符合录用条件的具体事实",
    ],
    notes: [
      "录用条件需在入职时明确告知",
      "试用期考核应有书面记录",
    ],
    faq: [
      { q: "试用期最后一天通知有效吗？", a: "必须在试用期届满前送达，否则视为转正" },
      { q: "需要支付经济补偿金吗？", a: "因不符合录用条件终止试用，无需支付经济补偿金" },
    ],
  },
};

export function TipsCard({ documentType }: TipsCardProps) {
  const tips = tipsConfig[documentType];

  return (
    <div className="space-y-4">
      {/* 送达方式 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Send className="h-4 w-4 text-primary" />
            送达方式建议
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {tips.delivery.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-primary mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 风险提示 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-4 w-4" />
            法律风险提示
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {tips.risks.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-destructive mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* 注意事项 */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <Lightbulb className="h-4 w-4 text-yellow-500" />
            注意事项
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2 text-sm">
            {tips.notes.map((item, index) => (
              <li key={index} className="flex items-start gap-2">
                <span className="text-yellow-500 mt-1">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      {/* FAQ */}
      <Card>
        <CardHeader className="pb-3">
          <CardTitle className="text-sm flex items-center gap-2">
            <HelpCircle className="h-4 w-4 text-blue-500" />
            常见问题
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {tips.faq.map((item, index) => (
              <div key={index} className="text-sm">
                <p className="font-medium">{item.q}</p>
                <p className="text-muted-foreground mt-1">{item.a}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
