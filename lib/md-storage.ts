import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Case, Evidence, TimelineEvent } from './types';
import { generateId } from './utils';

// 数据存储目录
const DATA_DIR = path.join(process.cwd(), 'data');
const CASES_DIR = path.join(DATA_DIR, 'cases');

// 确保目录存在
function ensureDirectories() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(CASES_DIR)) {
    fs.mkdirSync(CASES_DIR, { recursive: true });
  }
}

// 初始化存储
export function initStorage() {
  ensureDirectories();
}

// 读取所有案件
export function getAllCases(): Case[] {
  ensureDirectories();
  
  const files = fs.readdirSync(CASES_DIR);
  const cases = files
    .filter(file => file.endsWith('.md'))
    .map(file => {
      const filePath = path.join(CASES_DIR, file);
      const fileContent = fs.readFileSync(filePath, 'utf8');
      const { data, content } = matter(fileContent);
      
      return {
        ...data,
        description: content.trim() || undefined,
      } as Case;
    });
  
  return cases.sort((a, b) => 
    new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
  );
}

// 读取单个案件
export function getCaseById(id: string): Case | null {
  ensureDirectories();
  
  const filePath = path.join(CASES_DIR, `${id}.md`);
  if (!fs.existsSync(filePath)) return null;
  
  const fileContent = fs.readFileSync(filePath, 'utf8');
  const { data, content } = matter(fileContent);
  
  return {
    ...data,
    description: content.trim() || undefined,
  } as Case;
}

// 创建案件
export function createCase(caseData: Omit<Case, 'id' | 'createdAt' | 'updatedAt' | 'evidences' | 'timeline' | 'missingDocuments'>): Case {
  ensureDirectories();
  
  const id = generateId('case');
  const now = new Date().toISOString();
  
  const newCase: Case = {
    ...caseData,
    id,
    createdAt: now,
    updatedAt: now,
    status: caseData.status || 'DRAFT',
    evidences: [],
    timeline: [],
    missingDocuments: [],
  };
  
  const filePath = path.join(CASES_DIR, `${id}.md`);
  const fileContent = matter.stringify(caseData.description || '', newCase);
  fs.writeFileSync(filePath, fileContent, 'utf8');
  
  return newCase;
}

// 更新案件
export function updateCase(id: string, updates: Partial<Case>): Case | null {
  ensureDirectories();
  
  try {
    const existingCase = getCaseById(id);
    if (!existingCase) return null;
    
    const updatedCase: Case = {
      ...existingCase,
      ...updates,
      id,
      updatedAt: new Date().toISOString(),
    };
    
    const filePath = path.join(CASES_DIR, `${id}.md`);
    
    // 使用 YAML frontmatter 格式手动构建文件内容
    const yamlFrontmatter = Object.entries(updatedCase)
      .filter(([key]) => key !== 'description')
      .map(([key, value]) => {
        if (Array.isArray(value)) {
          return `${key}: ${JSON.stringify(value)}`;
        }
        if (typeof value === 'string' && (value.includes('\n') || value.includes(':'))) {
          return `${key}: ${JSON.stringify(value)}`;
        }
        return `${key}: ${value === undefined ? 'null' : JSON.stringify(value)}`;
      })
      .join('\n');
    
    const fileContent = `---\n${yamlFrontmatter}\n---\n\n${updatedCase.description || ''}`;
    fs.writeFileSync(filePath, fileContent, 'utf8');
    
    return updatedCase;
  } catch (error) {
    console.error('Error in updateCase:', error);
    return null;
  }
}

// 删除案件
export function deleteCase(id: string): boolean {
  ensureDirectories();
  
  const filePath = path.join(CASES_DIR, `${id}.md`);
  if (!fs.existsSync(filePath)) return false;
  
  fs.unlinkSync(filePath);
  return true;
}

// 添加证据
export function addEvidence(caseId: string, evidence: Evidence): Case | null {
  const existingCase = getCaseById(caseId);
  if (!existingCase) return null;
  
  const updatedEvidences = [...existingCase.evidences, evidence];
  return updateCase(caseId, { evidences: updatedEvidences });
}

// 删除证据
export function removeEvidence(caseId: string, evidenceId: string): Case | null {
  const existingCase = getCaseById(caseId);
  if (!existingCase) return null;
  
  const updatedEvidences = existingCase.evidences.filter(e => e.id !== evidenceId);
  return updateCase(caseId, { evidences: updatedEvidences });
}

// 更新时间轴
export function updateTimeline(caseId: string, timeline: TimelineEvent[]): Case | null {
  return updateCase(caseId, { timeline });
}

// 添加时间轴事件
export function addTimelineEvent(caseId: string, event: TimelineEvent): Case | null {
  const existingCase = getCaseById(caseId);
  if (!existingCase) return null;
  
  const updatedTimeline = [...existingCase.timeline, event];
  return updateCase(caseId, { timeline: updatedTimeline });
}

// 删除时间轴事件
export function removeTimelineEvent(caseId: string, eventId: string): Case | null {
  const existingCase = getCaseById(caseId);
  if (!existingCase) return null;
  
  const updatedTimeline = existingCase.timeline.filter(e => e.id !== eventId);
  return updateCase(caseId, { timeline: updatedTimeline });
}

// 更新缺失文档列表
export function updateMissingDocuments(caseId: string, missingDocuments: string[]): Case | null {
  return updateCase(caseId, { missingDocuments });
}
