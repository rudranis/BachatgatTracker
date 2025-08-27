import { useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend } from "recharts";
import type { TransactionWithUser } from "@shared/schema";
import { TrendingUp, PieChart as PieChartIcon, BarChart3 } from "lucide-react";

interface ExpenseAnalyticsProps {
  transactions: TransactionWithUser[];
  title?: string;
}

const CATEGORY_COLORS = {
  food: "#FF6384",
  transportation: "#36A2EB", 
  utilities: "#FFCE56",
  entertainment: "#4BC0C0",
  healthcare: "#9966FF",
  shopping: "#FF9F40",
  education: "#FF6384",
  other: "#C9CBCF",
};

const CATEGORY_LABELS = {
  food: "Food & Dining",
  transportation: "Transportation",
  utilities: "Utilities", 
  entertainment: "Entertainment",
  healthcare: "Healthcare",
  shopping: "Shopping",
  education: "Education",
  other: "Other",
};

export function ExpenseAnalytics({ transactions, title = "Expense Analytics" }: ExpenseAnalyticsProps) {
  const analyticsData = useMemo(() => {
    if (!transactions.length) return { categoryData: [], monthlyData: [], totalExpenses: 0 };

    // Filter only debit transactions (expenses)
    const expenses = transactions.filter(t => t.type === 'debit');
    const totalExpenses = expenses.reduce((sum, t) => sum + parseFloat(t.amount), 0);

    // Category breakdown
    const categoryTotals = expenses.reduce((acc, transaction) => {
      const category = transaction.category || 'other';
      acc[category] = (acc[category] || 0) + parseFloat(transaction.amount);
      return acc;
    }, {} as Record<string, number>);

    const categoryData = Object.entries(categoryTotals).map(([category, amount]) => ({
      name: CATEGORY_LABELS[category as keyof typeof CATEGORY_LABELS] || category,
      value: amount,
      color: CATEGORY_COLORS[category as keyof typeof CATEGORY_COLORS] || CATEGORY_COLORS.other,
    }));

    // Monthly breakdown
    const monthlyTotals = expenses.reduce((acc, transaction) => {
      const date = new Date(transaction.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      acc[monthKey] = (acc[monthKey] || 0) + parseFloat(transaction.amount);
      return acc;
    }, {} as Record<string, number>);

    const monthlyData = Object.entries(monthlyTotals)
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6) // Last 6 months
      .map(([month, amount]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short', year: 'numeric' }),
        amount,
      }));

    return { categoryData, monthlyData, totalExpenses };
  }, [transactions]);

  if (!transactions.length) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent className="text-center py-8">
          <p className="text-muted-foreground">No expense data available</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Card */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="mr-2 h-5 w-5" />
            {title}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-foreground" data-testid="text-total-expenses">
            ₹{analyticsData.totalExpenses.toLocaleString()}
          </div>
          <p className="text-sm text-muted-foreground">Total Expenses</p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Category Breakdown */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <PieChartIcon className="mr-2 h-5 w-5" />
              Expenses by Category
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.categoryData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsData.categoryData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analyticsData.categoryData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Amount']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-muted-foreground">No category data available</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Monthly Trend */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <BarChart3 className="mr-2 h-5 w-5" />
              Monthly Spending Trend
            </CardTitle>
          </CardHeader>
          <CardContent>
            {analyticsData.monthlyData.length > 0 ? (
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.monthlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip formatter={(value) => [`₹${Number(value).toLocaleString()}`, 'Expenses']} />
                    <Legend />
                    <Bar dataKey="amount" fill="#8884d8" name="Monthly Expenses" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            ) : (
              <div className="h-80 flex items-center justify-center">
                <p className="text-muted-foreground">No monthly data available</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}