## 1. 架构设计

```mermaid
graph TD
    subgraph "前端层"
        A["React 18 + TypeScript"]
        B["Vite 构建工具"]
        C["TailwindCSS 样式"]
        D["Recharts 图表库"]
        E["Lucide React 图标"]
        F["React Router 路由"]
    end
    subgraph "状态管理层"
        G["React Context"]
        H["自定义Hooks"]
    end
    subgraph "数据层"
        I["Mock 数据服务"]
        J["TypeScript 类型定义"]
    end
    subgraph "组件层"
        K["布局组件<br>Layout/Sidebar/Header"]
        L["业务组件<br>Charts/Tables/Cards"]
        M["页面组件<br>6大模块页面"]
    end
    A --> G
    A --> F
    B --> A
    C --> A
    D --> L
    E --> L
    G --> M
    H --> M
    I --> H
    J --> I
    K --> M
    L --> M
```

## 2. 技术描述
- **前端框架**：React@18 + TypeScript@5
- **构建工具**：Vite@5
- **样式方案**：TailwindCSS@3 + PostCSS
- **图表库**：Recharts@2（折线图、柱状图、饼图、漏斗图、散点图）
- **图标库**：Lucide React（线性图标，统一风格）
- **路由管理**：React Router DOM@6
- **数据处理**：使用Mock数据模拟后端接口，TypeScript类型定义确保类型安全
- **导出功能**：SheetJS (xlsx) 用于Excel导出，jsPDF用于PDF导出

## 3. 路由定义
| 路由 | 页面名称 | 权限 |
|------|----------|------|
| /overview | 门店总览 | 区域经理、门店院长 |
| /funnel | 项目漏斗 | 区域经理、门店院长 |
| /doctors | 医生表现 | 区域经理、门店院长 |
| /customers | 客户分层 | 区域经理、门店院长 |
| /risks | 风险预警 | 区域经理、门店院长 |
| /reports | 报表导出 | 区域经理、门店院长 |
| / | 重定向到 /overview | - |

## 4. 数据模型

### 4.1 核心数据类型定义

```typescript
// 门店数据
interface Store {
  id: string;
  name: string;
  address: string;
  manager: string;
  openingDate: string;
}

// 核心指标
interface CoreMetrics {
  storeId: string;
  date: string;
  consultationCount: number;      // 咨询量
  dealCount: number;              // 成交量
  startTreatmentCount: number;    // 开疗数
  completeTreatmentCount: number; // 完疗数
  dealRate: number;               // 成交率
  startRate: number;              // 开疗率
  completeRate: number;           // 完疗率
}

// 套餐数据
interface Package {
  id: string;
  name: string;                   // 单次体验/三次卡/五次卡/联合项目
  type: 'single' | 'triple' | 'five' | 'combined';
  price: number;
  salesCount: number;
  revenue: number;
  completionRate: number;
}

// 预约异常
interface AppointmentException {
  id: string;
  customerName: string;
  phone: string;
  storeId: string;
  type: 'missed' | 'rescheduled' | 'overdue'; // 爽约/改期/超期未做
  appointmentDate: string;
  actualDate?: string;
  daysOverdue?: number;
  status: 'pending' | 'followed' | 'resolved';
}

// 医生数据
interface Doctor {
  id: string;
  name: string;
  avatar: string;
  storeId: string;
  title: string;
  planCount: number;              // 方案开具数量
  satisfactionScore: number;      // 复诊满意度
  abnormalFeedbackRate: number;   // 异常反馈占比
  patientCount: number;
}

// 顾问数据
interface Consultant {
  id: string;
  name: string;
  storeId: string;
  followUpCompleteRate: number;   // 回访完成率
  renewalFollowRate: number;      // 续费跟进率
  churnReasons: ChurnReason[];
}

// 流失原因
interface ChurnReason {
  reason: string;
  count: number;
  percentage: number;
}

// 客户分层
interface CustomerSegment {
  id: string;
  name: string;
  phone: string;
  storeId: string;
  type: 'new' | 'old' | 'sensitive' | 'spot' | 'rejuvenation' | 'antiaging';
  totalSpent: number;
  visitCount: number;
  lastVisitDate: string;
  valueLevel: 'high' | 'potential' | 'maintain' | 'churn';
}

// 风险预警
interface RiskAlert {
  id: string;
  customerName: string;
  phone: string;
  storeId: string;
  type: 'interval' | 'complaint' | 'photo' | 'overdue'; // 间隔过长/术后投诉/照片缺失/超期
  level: 'high' | 'medium' | 'low';
  description: string;
  detectedDate: string;
  handler?: string;
  handleDate?: string;
  handleResult?: string;
  status: 'pending' | 'handling' | 'resolved';
}

// 周报数据
interface WeeklyReport {
  id: string;
  storeId: string;
  weekStart: string;
  weekEnd: string;
  staffSchedule: StaffSchedule[];
  equipmentUtilization: EquipmentUtilization[];
  keyMetrics: CoreMetrics;
  suggestions: string[];
}

// 人员排班
interface StaffSchedule {
  staffName: string;
  role: string;
  scheduledHours: number;
  actualHours: number;
  utilizationRate: number;
}

// 仪器利用
interface EquipmentUtilization {
  equipmentName: string;
  totalHours: number;
  usedHours: number;
  utilizationRate: number;
}
```

### 4.2 数据模型ER图

```mermaid
erDiagram
    STORE ||--o{ CORE_METRICS : has
    STORE ||--o{ DOCTOR : employs
    STORE ||--o{ CONSULTANT : employs
    STORE ||--o{ CUSTOMER : serves
    STORE ||--o{ APPOINTMENT_EXCEPTION : has
    STORE ||--o{ RISK_ALERT : has
    STORE ||--o{ WEEKLY_REPORT : generates
    DOCTOR ||--o{ CUSTOMER : treats
    CONSULTANT ||--o{ CUSTOMER : follows
    CUSTOMER ||--o{ APPOINTMENT_EXCEPTION : has
    CUSTOMER ||--o{ RISK_ALERT : triggers
    PACKAGE ||--o{ CUSTOMER : purchased_by
    WEEKLY_REPORT ||--|{ STAFF_SCHEDULE : includes
    WEEKLY_REPORT ||--|{ EQUIPMENT_UTILIZATION : includes
```

## 5. 目录结构

```
src/
├── components/              # 公共组件
│   ├── layout/             # 布局组件
│   │   ├── Sidebar.tsx     # 侧边导航
│   │   ├── Header.tsx      # 顶部栏
│   │   └── Layout.tsx      # 整体布局
│   ├── charts/             # 图表组件
│   │   ├── LineChart.tsx
│   │   ├── BarChart.tsx
│   │   ├── PieChart.tsx
│   │   ├── FunnelChart.tsx
│   │   └── ScatterChart.tsx
│   ├── cards/              # 卡片组件
│   │   ├── MetricCard.tsx
│   │   ├── RiskCard.tsx
│   │   └── DoctorCard.tsx
│   └── tables/             # 表格组件
│       ├── DataTable.tsx
│       └── StoreCompareTable.tsx
├── pages/                  # 页面组件
│   ├── Overview.tsx        # 门店总览
│   ├── Funnel.tsx          # 项目漏斗
│   ├── Doctors.tsx         # 医生表现
│   ├── Customers.tsx       # 客户分层
│   ├── Risks.tsx           # 风险预警
│   └── Reports.tsx         # 报表导出
├── data/                   # Mock数据
│   ├── stores.ts
│   ├── metrics.ts
│   ├── packages.ts
│   ├── doctors.ts
│   ├── customers.ts
│   ├── risks.ts
│   └── reports.ts
├── types/                  # TypeScript类型定义
│   └── index.ts
├── hooks/                  # 自定义Hooks
│   ├── useStoreData.ts
│   ├── useMetrics.ts
│   └── useExport.ts
├── context/                # React Context
│   └── AppContext.tsx
├── utils/                  # 工具函数
│   ├── format.ts
│   ├── export.ts
│   └── date.ts
├── App.tsx
├── main.tsx
├── router.tsx
└── index.css
```

## 6. 关键技术决策

### 6.1 图表库选择：Recharts
- 基于React组件化设计，与React生态完美集成
- 支持所有需要的图表类型（折线图、柱状图、饼图、漏斗图、散点图）
- 丰富的自定义配置能力，支持tooltip、legend、动画等交互
- TypeScript类型支持良好

### 6.2 状态管理：React Context + 自定义Hooks
- 项目规模适中，无需引入Redux等重型状态管理
- 使用Context管理全局状态（当前门店、时间范围、用户角色）
- 自定义Hooks封装数据获取和业务逻辑，实现关注点分离

### 6.3 导出方案
- Excel导出：使用SheetJS (xlsx) 库，支持复杂表格格式
- PDF导出：使用jsPDF + html2canvas，支持页面截图转PDF
- 周报生成：模板化数据填充，支持在线预览后导出

### 6.4 样式方案
- TailwindCSS提供原子化CSS，开发效率高
- 自定义主题配置，统一设计语言
- CSS变量支持主题切换和动态样式
