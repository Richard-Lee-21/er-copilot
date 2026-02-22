"use client";

import { Check, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EVIDENCE_CHECKLIST, CaseType, Evidence } from "@/lib/types";
import { cn } from "@/lib/utils";

interface EvidenceChecklistProps {
  caseType: CaseType;
  evidences: Evidence[];
}

export function EvidenceChecklist({ caseType, evidences }: EvidenceChecklistProps) {
  const checklist = EVIDENCE_CHECKLIST[caseType] || [];

  // 简单的匹配逻辑：根据证据摘要检查是否包含关键词
  const checkMatch = (itemName: string): boolean => {
    const keywords: Record<string, string[]> = {
      "员工手册签收单": ["员工手册", "签收"],
      "违纪行为记录表": ["违纪", "行为记录", "违规"],
      "考勤记录": ["考勤", "打卡", "出勤"],
      "监控录像截图": ["监控", "录像", "视频"],
      "证人证言": ["证人", "证言", "陈述"],
      "书面警告记录": ["书面警告", "警告信", "处分"],
      "沟通记录": ["沟通", "谈话", "面谈"],
      "岗位职责说明书": ["岗位职责", "职位说明", "岗位说明"],
      "绩效考核记录": ["绩效", "考核", "评价"],
      "培训记录": ["培训", "学习"],
      "改进计划": ["改进", "PIP", "提升"],
      "考核标准": ["考核标准", "评价标准"],
      "面谈记录": ["面谈", "谈话记录"],
      "录用条件确认书": ["录用条件", "入职条件"],
      "试用期考核表": ["试用期", "考核表"],
      "工作成果证明": ["工作成果", "业绩", "成果"],
      "病历证明": ["病历", "诊断书"],
      "诊断证明": ["诊断", "医院证明"],
      "请假申请单": ["请假", "休假申请"],
      "医疗期确认函": ["医疗期", "病假"],
      "工资发放记录": ["工资", "薪资"],
    };

    const searchKeywords = keywords[itemName] || [];
    return evidences.some((e) =>
      searchKeywords.some(
        (keyword) =>
          e.fileName.includes(keyword) || e.contentSummary.includes(keyword)
      )
    );
  };

  const matchedCount = checklist.filter((item) => checkMatch(item.name)).length;
  const requiredCount = checklist.filter((item) => item.required).length;
  const requiredMatched = checklist.filter((item) => item.required && checkMatch(item.name)).length;

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-base">证据清单</CardTitle>
          <Badge variant={requiredMatched === requiredCount ? "success" : "warning"}>
            {requiredMatched}/{requiredCount} 必需项
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-2">
          {checklist.map((item, index) => {
            const isMatched = checkMatch(item.name);
            return (
              <div
                key={index}
                className={cn(
                  "flex items-center gap-2 rounded-md p-2 text-sm",
                  isMatched && "bg-green-50 dark:bg-green-950",
                  !isMatched && item.required && "bg-red-50 dark:bg-red-950"
                )}
              >
                {isMatched ? (
                  <Check className="h-4 w-4 text-green-500" />
                ) : item.required ? (
                  <AlertCircle className="h-4 w-4 text-red-500" />
                ) : (
                  <div className="h-4 w-4 rounded border border-muted-foreground" />
                )}
                <span
                  className={cn(
                    isMatched && "text-green-700 dark:text-green-400",
                    !isMatched && item.required && "text-red-700 dark:text-red-400"
                  )}
                >
                  {item.name}
                </span>
                {item.required && !isMatched && (
                  <Badge variant="destructive" className="text-xs">
                    缺失
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
