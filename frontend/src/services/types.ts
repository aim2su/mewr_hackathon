export type PaymentStatus = "pending" | "confirmed" | "rejected"
export type AppealStatus = "new" | "in_progress" | "resolved" | "closed"
export type CategoryId = "charges" | "payment" | "quality" | "other" | "meter" | "emergency" | "legal" | "connection"
export type Role = "superadmin" | "operator" | "resident" | "dept-abon" | "dept-pay" | "dept-tech" | "dept-kipia" | "dept-emg" | "dept-legal"
export interface Payment { id: string; date: string; amount: number; method: string; status: PaymentStatus; note?: string }
export interface Account { id: string; number: string; resident: string; address: string; persons: number; meter: string; volume: number; meterPrev?: number; meterCurr?: number; previousBalance: number; payments: Payment[] }
export interface Department { id: string; name: string; shortName: string; description: string; phone: string; hours: string }
export interface Category { id: CategoryId; name: string; departmentId: string; days: number; description: string; keywords: string[] }
export interface AppealEvent { id: string; date: string; title: string; text: string; author: string }
export interface Attachment { id: string; name: string; mime: string; size: number; dataUrl: string }
export interface Appeal { id: string; number: string; createdAt: string; accountId: string; category: CategoryId; departmentId: string; status: AppealStatus; dueDate: string; channel: string; text: string; paymentId?: string; resolution?: string; attachments?: Attachment[]; events: AppealEvent[] }
export interface Calculation { account: Account; period: string; tariff: number; volume: number; accrual: number; previousBalance: number; confirmedTotal: number; pendingTotal: number; due: number; dueAfterPending: number; explanation: string[] }
export interface NewAppealInput { accountId: string; category: CategoryId; text: string; channel: string; paymentAmount?: number; paymentDate?: string; paymentMethod?: string; attachments?: Attachment[] }
export interface Tariff { name: string; value: number; unit: string; period: string; approvedBy: string }
export interface Stats { accounts: number; appeals: number; open: number; overdue: number; pendingPayments: number; pendingAmount: number; dueTotal: number }
export interface ChatMessage { id: string; appealId: string; author: "resident" | "staff"; authorName: string; text: string; date: string }
export interface ResidentUser { id: string; name: string; login: string; password: string; accountId?: string; accountNumber?: string }
export interface Session { role: Role; login?: string; departmentId?: string; accountId?: string; accountNumber?: string; name: string }
export interface Db { accounts: Account[]; appeals: Appeal[]; seq: number; departments: Department[]; chats: ChatMessage[]; residents?: ResidentUser[] }