// 明济 · Mock 患者数据(合成姓名,非真实个人信息)
// ICD-10 / ICD-9-CM-3 编码与医保类型取自真实分组数据词表;姓名/流水号均为合成。
// 6 例:4 类异常(超量囤药/对症不符+性别禁忌/复查超期/配伍禁忌)+ 2 例正常对照。

import type { Patient, PatientSummary } from "./types";

export const PATIENTS: Patient[] = [
  // ── P1:超量囤药 / 疑似回流(主打反差演示)──
  {
    id: "P1",
    name: "张建国",
    sex: "male",
    age: 58,
    insuranceType: "市保职工",
    timeline: [
      {
        id: "P1-dx1",
        date: "2025-09-12",
        type: "diagnosis",
        diagnosis: { system: "ICD-10", code: "E11.900", display: "2型糖尿病" },
        department: "内分泌科门诊",
      },
      {
        id: "P1-lab1",
        date: "2026-04-10",
        type: "lab",
        code: { system: "LOINC", code: "4548-4", display: "糖化血红蛋白 HbA1c" },
        value: 7.2,
        unit: "%",
        refLow: 4,
        refHigh: 6,
      },
      {
        id: "P1-buy1",
        date: "2026-04-05",
        type: "purchase",
        drugCode: "M01",
        drugName: "二甲双胍缓释片 0.5g*30",
        quantity: 3,
        daysSupply: 90,
        pharmacy: "民康大药房(朝阳店)",
        traceCode: "81234500001A",
        viaInsurance: true,
        reimbursed: 78.4,
      },
      {
        id: "P1-buy2",
        date: "2026-04-25",
        type: "purchase",
        drugCode: "M01",
        drugName: "二甲双胍缓释片 0.5g*30",
        quantity: 3,
        daysSupply: 90,
        pharmacy: "济世堂药房(海淀店)",
        traceCode: "81234500002B",
        viaInsurance: true,
        reimbursed: 78.4,
      },
      {
        id: "P1-buy3",
        date: "2026-05-15",
        type: "purchase",
        drugCode: "M01",
        drugName: "二甲双胍缓释片 0.5g*30",
        quantity: 3,
        daysSupply: 90,
        pharmacy: "百姓平价药房(丰台店)",
        traceCode: "81234500003C",
        viaInsurance: true,
        reimbursed: 78.4,
      },
      {
        id: "P1-buy4",
        date: "2026-06-04",
        type: "purchase",
        drugCode: "M01",
        drugName: "二甲双胍缓释片 0.5g*30",
        quantity: 3,
        daysSupply: 90,
        pharmacy: "仁和大药房(通州店)",
        traceCode: "81234500004D",
        viaInsurance: true,
        reimbursed: 78.4,
      },
    ],
  },

  // ── P2:对症不符 + 性别禁忌(疑似冒名 / 为他人代购)──
  {
    id: "P2",
    name: "李伟",
    sex: "male",
    age: 45,
    insuranceType: "省保职工",
    timeline: [
      {
        id: "P2-dx1",
        date: "2026-04-02",
        type: "diagnosis",
        diagnosis: { system: "ICD-10", code: "J06.900", display: "急性上呼吸道感染" },
        department: "全科门诊",
      },
      {
        id: "P2-buy1",
        date: "2026-04-02",
        type: "purchase",
        drugCode: "B01",
        drugName: "头孢克肟胶囊 0.1g*12",
        quantity: 1,
        daysSupply: 6,
        pharmacy: "民康大药房(朝阳店)",
        traceCode: "70011200045X",
        viaInsurance: true,
        reimbursed: 22.6,
      },
      {
        id: "P2-buy2",
        date: "2026-05-10",
        type: "purchase",
        drugCode: "G01",
        drugName: "克霉唑阴道片 0.5g*1",
        quantity: 1,
        daysSupply: 7,
        pharmacy: "康健连锁药房(西城店)",
        traceCode: "90455100012F",
        viaInsurance: true,
        reimbursed: 18.0,
      },
      {
        id: "P2-buy3",
        date: "2026-05-12",
        type: "purchase",
        drugCode: "H01",
        drugName: "苯磺酸氨氯地平片 5mg*28",
        quantity: 2,
        daysSupply: 56,
        pharmacy: "康健连锁药房(西城店)",
        traceCode: "60223400078K",
        viaInsurance: true,
        reimbursed: 31.2,
      },
    ],
  },

  // ── P3:复查超期(偏患者侧提醒)──
  {
    id: "P3",
    name: "王秀兰",
    sex: "female",
    age: 67,
    insuranceType: "市保居民",
    timeline: [
      {
        id: "P3-dx1",
        date: "2024-11-05",
        type: "diagnosis",
        diagnosis: { system: "ICD-10", code: "I10.x00", display: "高血压病" },
        department: "心血管内科门诊",
      },
      {
        id: "P3-lab1",
        date: "2025-08-08",
        type: "lab",
        code: { system: "LOINC", code: "2160-0", display: "血肌酐" },
        value: 88,
        unit: "μmol/L",
        refLow: 44,
        refHigh: 106,
      },
      {
        id: "P3-buy1",
        date: "2026-03-01",
        type: "purchase",
        drugCode: "H01",
        drugName: "苯磺酸氨氯地平片 5mg*28",
        quantity: 2,
        daysSupply: 56,
        pharmacy: "民康大药房(朝阳店)",
        traceCode: "60223400051M",
        viaInsurance: true,
        reimbursed: 31.2,
      },
      {
        id: "P3-buy2",
        date: "2026-04-28",
        type: "purchase",
        drugCode: "H01",
        drugName: "苯磺酸氨氯地平片 5mg*28",
        quantity: 2,
        daysSupply: 56,
        pharmacy: "民康大药房(朝阳店)",
        traceCode: "60223400066N",
        viaInsurance: true,
        reimbursed: 31.2,
      },
    ],
  },

  // ── P4:配伍禁忌(术后双抗 + 抗凝,出血风险)──
  {
    id: "P4",
    name: "赵桂芳",
    sex: "female",
    age: 72,
    insuranceType: "省保居民",
    timeline: [
      {
        id: "P4-enc1",
        date: "2026-04-20",
        type: "encounter",
        admissionDate: "2026-04-20 09:30:00",
        dischargeDate: "2026-04-27 10:00:00",
        department: "心血管内科病房",
        diagnoses: [
          { system: "ICD-10", code: "I25.103", display: "冠状动脉粥样硬化性心脏病" },
          { system: "ICD-10", code: "I48.x01", display: "心房颤动" },
        ],
        procedures: [
          { system: "ICD-9-CM-3", code: "00.6600", display: "经皮冠状动脉支架置入术" },
          { system: "ICD-9-CM-3", code: "88.5700", display: "冠状动脉造影" },
        ],
      },
      {
        id: "P4-buy1",
        date: "2026-05-05",
        type: "purchase",
        drugCode: "W01",
        drugName: "华法林钠片 2.5mg*60",
        quantity: 1,
        daysSupply: 60,
        pharmacy: "济世堂药房(海淀店)",
        traceCode: "50098700021P",
        viaInsurance: true,
        reimbursed: 26.8,
      },
      {
        id: "P4-buy2",
        date: "2026-05-20",
        type: "purchase",
        drugCode: "A01",
        drugName: "阿司匹林肠溶片 100mg*30",
        quantity: 2,
        daysSupply: 60,
        pharmacy: "济世堂药房(海淀店)",
        traceCode: "40087600033Q",
        viaInsurance: true,
        reimbursed: 14.5,
      },
    ],
  },

  // ── P5:正常对照(慢病规律购药,便民放行)──
  {
    id: "P5",
    name: "孙丽",
    sex: "female",
    age: 54,
    insuranceType: "市保职工",
    timeline: [
      {
        id: "P5-enc1",
        date: "2026-05-12",
        type: "encounter",
        admissionDate: "2026-05-12 08:40:00",
        dischargeDate: "2026-05-15 11:00:00",
        department: "内分泌科病房",
        diagnoses: [{ system: "ICD-10", code: "E11.900", display: "2型糖尿病" }],
        procedures: [{ system: "ICD-9-CM-3", code: "89.0500", display: "综合医疗评估与管理" }],
      },
      {
        id: "P5-lab1",
        date: "2026-05-20",
        type: "lab",
        code: { system: "LOINC", code: "4548-4", display: "糖化血红蛋白 HbA1c" },
        value: 6.5,
        unit: "%",
        refLow: 4,
        refHigh: 6,
      },
      {
        id: "P5-buy1",
        date: "2026-03-10",
        type: "purchase",
        drugCode: "M01",
        drugName: "二甲双胍缓释片 0.5g*30",
        quantity: 3,
        daysSupply: 90,
        pharmacy: "民康大药房(朝阳店)",
        traceCode: "81234500051D",
        viaInsurance: true,
        reimbursed: 78.4,
      },
      {
        id: "P5-buy2",
        date: "2026-06-08",
        type: "purchase",
        drugCode: "M01",
        drugName: "二甲双胍缓释片 0.5g*30",
        quantity: 3,
        daysSupply: 90,
        pharmacy: "民康大药房(朝阳店)",
        traceCode: "81234500066E",
        viaInsurance: true,
        reimbursed: 78.4,
      },
    ],
  },

  // ── P6:正常对照(异地术后合理购药,异地不报警)──
  {
    id: "P6",
    name: "周国强",
    sex: "male",
    age: 61,
    insuranceType: "省内异地-职工",
    timeline: [
      {
        id: "P6-enc1",
        date: "2026-04-28",
        type: "encounter",
        admissionDate: "2026-04-28 11:20:00",
        dischargeDate: "2026-05-06 13:29:00",
        department: "神经外科病房",
        diagnoses: [
          { system: "ICD-10", code: "I61.600x001", display: "多灶性脑出血" },
          { system: "ICD-10", code: "I10.x00", display: "高血压病" },
        ],
        procedures: [
          { system: "ICD-9-CM-3", code: "03.3100x001", display: "腰大池引流术" },
        ],
      },
      {
        id: "P6-buy1",
        date: "2026-05-10",
        type: "purchase",
        drugCode: "H01",
        drugName: "苯磺酸氨氯地平片 5mg*28",
        quantity: 2,
        daysSupply: 56,
        pharmacy: "省二院门诊药房",
        traceCode: "60223400090R",
        viaInsurance: true,
        reimbursed: 31.2,
      },
      {
        id: "P6-buy2",
        date: "2026-05-10",
        type: "purchase",
        drugCode: "O01",
        drugName: "奥美拉唑肠溶胶囊 20mg*14",
        quantity: 1,
        daysSupply: 14,
        pharmacy: "省二院门诊药房",
        traceCode: "30076500088S",
        viaInsurance: true,
        reimbursed: 19.9,
      },
    ],
  },
];

const SCENARIO: Record<string, string> = {
  P1: "超量囤药 / 疑似回流",
  P2: "对症不符 + 性别禁忌",
  P3: "复查超期",
  P4: "配伍禁忌",
  P5: "正常 · 慢病规律购药",
  P6: "正常 · 异地术后",
};

const INDEX: Record<string, Patient> = Object.fromEntries(PATIENTS.map((p) => [p.id, p]));

export function getPatient(id: string): Patient | undefined {
  return INDEX[id];
}

function primaryCondition(p: Patient): string {
  for (const e of p.timeline) {
    if (e.type === "encounter" && e.diagnoses[0]) return e.diagnoses[0].display;
    if (e.type === "diagnosis") return e.diagnosis.display;
  }
  return "—";
}

export function listPatients(): PatientSummary[] {
  return PATIENTS.map((p) => ({
    id: p.id,
    name: p.name,
    sex: p.sex,
    age: p.age,
    insuranceType: p.insuranceType,
    primaryCondition: primaryCondition(p),
    purchaseCount: p.timeline.filter((e) => e.type === "purchase").length,
    scenario: SCENARIO[p.id] ?? "—",
  }));
}
