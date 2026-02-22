// AI Prompt 模板

// 证据解析提示词
export const EVIDENCE_PARSE_PROMPT = `你是一个专业的HR证据分析助手。请分析以下证据文件内容，提取关键信息。

文件名：{fileName}
文件类型：{fileType}
文件内容：
{content}

请按以下JSON格式返回结果：
{
  "contentSummary": "内容摘要（100字以内）",
  "extractedData": {
    "timestamp": "识别到的时间戳（ISO格式，如无则为null）",
    "event": "识别到的事件描述",
    "entities": ["识别到的人员、地点等实体"]
  }
}

注意：
1. 时间戳需要转换为ISO 8601格式
2. 如果没有明确的时间信息，timestamp设为null
3. 内容摘要要简明扼要，突出重点`;

// 时间轴生成提示词
export const TIMELINE_GENERATE_PROMPT = `你是一个专业的HR案件分析助手。请根据以下证据信息生成时间轴事件。

案件类型：{caseType}
证据列表：
{evidences}

请按以下JSON数组格式返回结果：
[
  {
    "timestamp": "事件时间（ISO格式）",
    "description": "事件描述（50字以内）",
    "sourceEvidenceId": "来源证据ID",
    "tag": "RISK/NORMAL/WARNING"
  }
]

注意：
1. 按时间顺序排列
2. tag分类标准：
   - RISK：存在法律风险的事件
   - WARNING：需要关注的事件
   - NORMAL：正常事件
3. 对于没有明确时间的证据，timestamp设为null`;

// 文书生成提示词
export const DOCUMENT_GENERATE_PROMPT = `你是一个专业的法律文书撰写助手。请根据以下信息生成正式的法律文书。

文书类型：{documentType}
案件信息：
{caseInfo}

表单数据：
{formData}

模板参考：
{template}

请按照以下要求生成文书：
1. 使用正式的法律文书语言
2. 确保逻辑清晰、条理分明
3. 法律依据引用准确
4. 内容完整、格式规范
5. 直接输出文书内容，不需要额外说明`;

// 证据清单匹配提示词
export const EVIDENCE_MATCH_PROMPT = `你是一个专业的HR证据审核助手。请根据以下证据内容和标准证据清单进行匹配。

案件类型：{caseType}
标准证据清单：
{checklist}

已上传证据摘要：
{uploadedEvidences}

请按以下JSON格式返回匹配结果：
{
  "matched": ["已匹配的证据类型"],
  "missing": ["缺失的证据类型"],
  "suggestions": ["补充建议"]
}`;

// 员工申诉分析提示词
export const APPEAL_ANALYSIS_PROMPT = `你是一个专业的HR申诉处理助手。请分析以下员工申诉内容。

申诉内容：
{appealContent}

案件背景：
{caseBackground}

请按以下JSON格式返回分析结果：
{
  "mainPoints": ["申诉主要观点"],
  "emotionalTone": "情绪基调（如：愤怒、委屈、理性等）",
  "keyIssues": ["关键问题"],
  "suggestedResponse": "建议回复方向",
  "risks": ["潜在风险"]
}`;

// 操作贴士生成提示词
export const TIPS_GENERATION_PROMPT = `你是一个专业的HR法律顾问。请针对以下文书类型生成操作贴士。

文书类型：{documentType}
案件信息：
{caseInfo}

请生成以下内容：
1. 送达方式建议
2. 法律风险提示
3. 注意事项
4. 常见问题FAQ

按JSON格式返回：
{
  "deliveryMethods": ["建议的送达方式"],
  "risks": ["法律风险提示"],
  "notes": ["注意事项"],
  "faq": [{"question": "问题", "answer": "答案"}]
}`;
