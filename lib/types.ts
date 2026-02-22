// 核心类型定义

export type CaseType = 'SERIOUS_VIOLATION' | 'INCOMPETENCE' | 'PROBATION_FAIL' | 'MEDICAL_PERIOD';

export type CaseStatus = 'DRAFT' | 'IN_PROGRESS' | 'COMPLETED';

export type EvidenceFileType = 'image' | 'pdf' | 'text' | 'audio' | 'document';

export type TimelineTag = 'RISK' | 'NORMAL' | 'WARNING';

export type DocumentType = 'TERMINATION_NOTICE' | 'WARNING_LETTER' | 'RESPONSE_LETTER' | 'PROBATION_NOTICE';

export interface Evidence {
  id: string;
  fileName: string;
  fileType: EvidenceFileType;
  fileSize: number;
  uploadDate: string;
  contentSummary: string;
  extractedData?: {
    timestamp?: string;
    event?: string;
    entities?: string[];
  };
}

export interface TimelineEvent {
  id: string;
  timestamp: string | null;
  description: string;
  sourceEvidenceId: string;
  tag: TimelineTag;
  isEdited: boolean;
}

export interface Case {
  id: string;
  title: string;
  type: CaseType;
  employeeName: string;
  employeeId: string;
  department?: string;
  position?: string;
  createdAt: string;
  updatedAt: string;
  status: CaseStatus;
  evidences: Evidence[];
  timeline: TimelineEvent[];
  missingDocuments: string[];
  description?: string;
  notes?: string;
}

export interface DocumentFormData {
  employeeName: string;
  employeeId: string;
  department?: string;
  position?: string;
  violationFacts: string;
  legalBasis: string;
  decisionDate: string;
  effectiveDate?: string;
  additionalNotes?: string;
}

export interface GeneratedDocument {
  id: string;
  caseId: string;
  type: DocumentType;
  content: string;
  createdAt: string;
  formData: DocumentFormData;
}

// 证据清单配置
export const EVIDENCE_CHECKLIST: Record<CaseType, { name: string; required: boolean }[]> = {
  SERIOUS_VIOLATION: [
    { name: '员工手册签收单', required: true },
    { name: '违纪行为记录表', required: true },
    { name: '考勤记录', required: false },
    { name: '监控录像截图', required: false },
    { name: '证人证言', required: false },
    { name: '书面警告记录', required: true },
    { name: '沟通记录', required: false },
  ],
  INCOMPETENCE: [
    { name: '岗位职责说明书', required: true },
    { name: '绩效考核记录', required: true },
    { name: '培训记录', required: true },
    { name: '改进计划', required: true },
    { name: '考核标准', required: true },
    { name: '面谈记录', required: false },
  ],
  PROBATION_FAIL: [
    { name: '录用条件确认书', required: true },
    { name: '试用期考核表', required: true },
    { name: '岗位职责说明书', required: true },
    { name: '培训记录', required: false },
    { name: '面谈记录', required: true },
    { name: '工作成果证明', required: false },
  ],
  MEDICAL_PERIOD: [
    { name: '病历证明', required: true },
    { name: '诊断证明', required: true },
    { name: '请假申请单', required: true },
    { name: '医疗期确认函', required: false },
    { name: '工资发放记录', required: false },
  ],
};

// 案件类型配置
export const CASE_TYPE_CONFIG: Record<CaseType, { label: string; description: string; icon: string }> = {
  SERIOUS_VIOLATION: {
    label: '严重违纪',
    description: '员工严重违反公司规章制度，可能涉及解除劳动合同',
    icon: 'AlertTriangle',
  },
  INCOMPETENCE: {
    label: '不能胜任',
    description: '员工无法胜任当前岗位工作，需进行培训或调岗',
    icon: 'UserX',
  },
  PROBATION_FAIL: {
    label: '试用期不合格',
    description: '试用期员工不符合录用条件，需终止试用',
    icon: 'UserMinus',
  },
  MEDICAL_PERIOD: {
    label: '医疗期',
    description: '员工因病或非因工负伤处于医疗期内',
    icon: 'Activity',
  },
};

// 文书类型配置
export const DOCUMENT_TYPE_CONFIG: Record<DocumentType, { label: string; description: string; template: string }> = {
  TERMINATION_NOTICE: {
    label: '解除劳动合同通知书',
    description: '因严重违纪或其他法定事由解除劳动合同',
    template: `
# 解除劳动合同通知书

**致：{{employeeName}}（员工编号：{{employeeId}}）**

根据《劳动合同法》及相关规定，因您存在以下违纪事实：

{{violationFacts}}

依据{{legalBasis}}，公司决定自{{decisionDate}}起解除与您的劳动合同。

请您于收到本通知后{{effectiveDays}}日内办理离职交接手续。

如有异议，可在收到本通知之日起60日内申请劳动仲裁。

特此通知。

**{{companyName}}**
**{{decisionDate}}**
    `.trim(),
  },
  WARNING_LETTER: {
    label: '书面警告信',
    description: '对员工违纪行为进行书面警告',
    template: `
# 书面警告信

**致：{{employeeName}}（员工编号：{{employeeId}}）**

经查，您存在以下违纪行为：

{{violationFacts}}

该行为违反了《员工手册》第{{ruleNumber}}条之规定，现给予书面警告处分。

望您引以为戒，严格遵守公司规章制度。如再次违纪，将根据规定从重处理。

特此通知。

**{{companyName}}**
**{{decisionDate}}**
    `.trim(),
  },
  RESPONSE_LETTER: {
    label: '员工申诉回复函',
    description: '针对员工申诉进行正式回复',
    template: `
# 关于申诉事项的回复函

**致：{{employeeName}}**

您于{{appealDate}}提出的申诉已收悉，现回复如下：

关于您提出的{{violationFacts}}问题，经核查：

{{responseContent}}

如您对本次处理结果仍有异议，可依法申请劳动仲裁。

特此函复。

**{{companyName}}**
**{{decisionDate}}**
    `.trim(),
  },
  PROBATION_NOTICE: {
    label: '试用期终止通知',
    description: '通知试用期员工终止试用',
    template: `
# 试用期终止通知书

**致：{{employeeName}}（员工编号：{{employeeId}}）**

根据《劳动合同法》第二十一条及双方签订的《劳动合同》约定，您于{{joinDate}}入职我公司，试用期至{{probationEndDate}}止。

经考核，您在试用期间存在以下不符合录用条件的情形：

{{violationFacts}}

根据《试用期考核表》及相关规定，公司决定不予录用，您的试用期将于{{decisionDate}}终止。

请您于{{decisionDate}}前办理离职交接手续。

特此通知。

**{{companyName}}**
**{{decisionDate}}**
    `.trim(),
  },
};
