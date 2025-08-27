export type UserRole = 'admin' | 'secretary' | 'member';

export interface User {
  uid: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: Date;
  groupId?: string;
}

export interface Group {
  id: string;
  name: string;
  description: string;
  adminId: string;
  secretaryId?: string;
  createdAt: Date;
  totalMembers: number;
  totalSavings: number;
  totalLoans: number;
}

export interface Savings {
  id: string;
  userId: string;
  groupId: string;
  amount: number;
  date: Date;
  month: string;
  year: number;
  description?: string;
  createdAt: Date;
}

export interface Loan {
  id: string;
  userId: string;
  groupId: string;
  amount: number;
  interestRate: number;
  startDate: Date;
  dueDate: Date;
  status: 'pending' | 'approved' | 'active' | 'paid' | 'defaulted';
  approvedBy?: string;
  approvedAt?: Date;
  repaidAmount: number;
  createdAt: Date;
}

export interface Meeting {
  id: string;
  groupId: string;
  title: string;
  date: Date;
  location?: string;
  attendees: string[];
  minutes: string;
  createdBy: string;
  createdAt: Date;
}

export interface Notification {
  id: string;
  userId: string;
  title: string;
  message: string;
  type: 'info' | 'success' | 'warning' | 'error';
  read: boolean;
  createdAt: Date;
}

export interface AIResponse {
  success: boolean;
  data?: any;
  message: string;
}

export interface DashboardStats {
  totalSavings: number;
  totalLoans: number;
  activeLoans: number;
  overdueLoans: number;
  monthlySavings: number;
  monthlyLoans: number;
  memberCount: number;
  upcomingMeetings: number;
}
