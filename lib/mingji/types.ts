// 明济 · 领域模型(FHIR R4 对齐)
// 单一职责:本文件只定义类型,不含任何逻辑。

export type Sex = "male" | "female";

export type InsuranceType =
  | "市保职工"
  | "市保居民"
  | "省保职工"
  | "省保居民"
  | "省内异地-职工"
  | "省内异地-居民"
  | "跨省异地";

export type CodeSystem = "ICD-10" | "ICD-9-CM-3" | "ATC" | "国药准字" | "LOINC";

export interface Coding {
  system: CodeSystem;
  code: string;
  display: string;
}

interface BaseEvent {
  id: string;
  /** ISO 日期或日期时间 */
  date: string;
}

/** 住院/就诊 — FHIR Encounter */
export interface EncounterEvent extends BaseEvent {
  type: "encounter";
  admissionDate: string;
  dischargeDate: string;
  department: string;
  diagnoses: Coding[]; // ICD-10 (FHIR Condition)
  procedures: Coding[]; // ICD-9-CM-3 (FHIR Procedure)
}

/** 门诊诊断 — FHIR Condition */
export interface DiagnosisEvent extends BaseEvent {
  type: "diagnosis";
  diagnosis: Coding; // ICD-10
  department: string;
}

/** 购药 — FHIR MedicationDispense */
export interface PurchaseEvent extends BaseEvent {
  type: "purchase";
  drugCode: string; // -> DrugKnowledge.code
  drugName: string;
  quantity: number; // 盒/支
  daysSupply: number; // 该次购买对应天数
  pharmacy: string;
  traceCode: string; // 药品追溯码
  viaInsurance: boolean;
  reimbursed: number; // 医保报销金额(元)
}

/** 检验 — FHIR Observation */
export interface LabEvent extends BaseEvent {
  type: "lab";
  code: Coding; // LOINC
  value: number;
  unit: string;
  refLow: number;
  refHigh: number;
}

export type TimelineEvent =
  | EncounterEvent
  | DiagnosisEvent
  | PurchaseEvent
  | LabEvent;

export interface Patient {
  id: string;
  name: string; // 合成姓名,非真实
  sex: Sex;
  age: number;
  insuranceType: InsuranceType;
  timeline: TimelineEvent[]; // 已按时间升序
}

// ---- 药品知识库 ----
export interface DrugKnowledge {
  code: string;
  name: string;
  atc: string;
  /** 适用诊断的 ICD-10 前缀,如 ["E11","E10"] */
  indications: string[];
  /** 仅限该性别使用;null 表示不限 */
  sexRestriction: Sex | null;
  /** 单月合理最大购买量(盒/支) */
  monthlyMaxQuantity: number;
  /** 一盒/单位对应疗程天数 */
  courseDays: number;
  /** 与之有危险相互作用的药品 code */
  interactsWith: string[];
  /** 是否慢病长期用药 */
  chronic: boolean;
  /** 慢病应复查间隔(月);null 表示不需周期复查 */
  followUpMonths: number | null;
  /** 是否易倒卖回流的高风险药 */
  highResaleRisk: boolean;
}

// ---- 研判输出 ----
export type Severity = "info" | "low" | "medium" | "high";

export interface RuleHit {
  ruleId: string;
  title: string;
  severity: Severity;
  detail: string;
  evidence: string[];
  guideline?: string; // 循证/规则来源
}

export type RiskType =
  | "none"
  | "overstock" // 超量囤药
  | "resale" // 倒卖回流
  | "impersonation" // 冒名/为他人购药
  | "indication-mismatch" // 对症不符
  | "interaction" // 配伍禁忌
  | "follow-up-overdue"; // 复查超期

export interface LlmFinding {
  suspicion: string; // 一句话结论
  riskType: RiskType;
  confidence: number; // 0..1
  evidence: string[]; // 综合推理逐条证据
  reasoning: string; // 简短推理过程
}

export type AlertLevel = "none" | "soft" | "strong";

export interface ReimbursementItem {
  name: string;
  code: string;
  amount: number;
}

export interface ReimbursementDraft {
  visitNo: string;
  insuranceType: InsuranceType;
  items: ReimbursementItem[];
  total: number;
  note: string;
}

export interface Decision {
  level: AlertLevel;
  toDoctor: boolean;
  toPatient: AlertLevel;
  suggestedAction: string;
  reimbursementDraft: ReimbursementDraft | null;
}

export interface AuditResult {
  patientId: string;
  ruleHits: RuleHit[];
  llmFinding: LlmFinding | null;
  decision: Decision;
  generatedAt: string;
  /** LLM 是否真实参与(false=降级为纯规则) */
  llmUsed: boolean;
}

// ---- 流式研判事件(NDJSON) ----
export type ResearchStep =
  | { kind: "stage"; stage: string; label: string }
  | { kind: "rule"; hit: RuleHit }
  | { kind: "rules-done"; count: number }
  | { kind: "thinking"; text: string }
  | { kind: "finding"; finding: LlmFinding; llmUsed: boolean }
  | { kind: "decision"; decision: Decision }
  | { kind: "done"; result: AuditResult }
  | { kind: "error"; message: string };

export interface PatientSummary {
  id: string;
  name: string;
  sex: Sex;
  age: number;
  insuranceType: InsuranceType;
  primaryCondition: string;
  purchaseCount: number;
  scenario: string;
}
