import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { ExpenseAnalytics } from "@/components/expense-analytics";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { PiggyBank, Users, Calendar, TrendingUp, Download, BarChart3 } from "lucide-react";
import type { GroupWithMembers, TransactionWithUser } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { useState } from "react";

const COLORS = ['hsl(var(--primary))', 'hsl(var(--secondary))', 'hsl(var(--accent))', 'hsl(var(--chart-2))', 'hsl(var(--chart-3))'];

export default function ReportsPage() {
  const [timeFilter, setTimeFilter] = useState("12");
  
  const { data: groups, isLoading: groupsLoading } = useQuery<GroupWithMembers[]>({
    queryKey: ["/api/groups"],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<TransactionWithUser[]>({
    queryKey: ["/api/transactions"],
  });

  const { data: balanceData } = useQuery<{ balance: number }>({
    queryKey: ["/api/balance"],
  });

  // Calculate stats
  const totalSaved = balanceData?.balance || 0;
  const groupsJoined = groups?.length || 0;
  
  // Calculate average monthly savings
  const months = parseInt(timeFilter);
  const monthlyTransactions = transactions?.filter(t => {
    const transactionDate = new Date(t.date);
    const cutoffDate = new Date();
    cutoffDate.setMonth(cutoffDate.getMonth() - months);
    return transactionDate >= cutoffDate && t.type === 'credit';
  }) || [];
  
  const avgMonthlySavings = monthlyTransactions.length > 0 
    ? monthlyTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0) / Math.min(months, 12)
    : 0;

  // Calculate this month's savings
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const thisMonthSavings = transactions?.filter(t => {
    const transactionDate = new Date(t.date);
    return transactionDate.getMonth() === currentMonth && 
           transactionDate.getFullYear() === currentYear &&
           t.type === 'credit';
  }).reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  // Prepare chart data
  const savingsTrendData = [];
  for (let i = months - 1; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    
    const monthTransactions = transactions?.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === date.getMonth() && 
             transactionDate.getFullYear() === date.getFullYear() &&
             t.type === 'credit';
    }) || [];
    
    const monthSavings = monthTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
    
    savingsTrendData.push({
      month: monthName,
      savings: monthSavings,
    });
  }

  // Group distribution data
  const groupDistributionData = groups?.map(group => ({
    name: group.name,
    value: parseFloat(group.userContribution),
  })).filter(item => item.value > 0) || [];

  // Monthly comparison data (last 6 months)
  const monthlyComparisonData = [];
  for (let i = 5; i >= 0; i--) {
    const date = new Date();
    date.setMonth(date.getMonth() - i);
    const monthName = date.toLocaleDateString('en-US', { month: 'short' });
    
    const monthCredits = transactions?.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === date.getMonth() && 
             transactionDate.getFullYear() === date.getFullYear() &&
             t.type === 'credit';
    }).reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
    
    const monthDebits = transactions?.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === date.getMonth() && 
             transactionDate.getFullYear() === date.getFullYear() &&
             t.type === 'debit';
    }).reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;
    
    monthlyComparisonData.push({
      month: monthName,
      credits: monthCredits,
      debits: monthDebits,
    });
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Reports Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <div className="bg-primary text-primary-foreground p-3 rounded-lg mr-4">
                <BarChart3 className="h-6 w-6" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-foreground">Reports & Analytics</h1>
                <p className="text-muted-foreground">Insights into your savings patterns and group performance</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <Select value={timeFilter} onValueChange={setTimeFilter}>
                <SelectTrigger className="w-40" data-testid="select-time-filter">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="3">Last 3 months</SelectItem>
                  <SelectItem value="6">Last 6 months</SelectItem>
                  <SelectItem value="12">Last 12 months</SelectItem>
                  <SelectItem value="24">Last 2 years</SelectItem>
                </SelectContent>
              </Select>
              <Button data-testid="button-export">
                <Download className="mr-2 h-4 w-4" />
                Export
              </Button>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Saved</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-total-saved">
                      ₹{totalSaved.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-secondary/10 text-secondary p-3 rounded-full">
                    <PiggyBank className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Groups Joined</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-groups-joined">
                      {groupsJoined}
                    </p>
                  </div>
                  <div className="bg-primary/10 text-primary p-3 rounded-full">
                    <Users className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Avg. Monthly</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-avg-monthly">
                      ₹{Math.round(avgMonthlySavings).toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-accent/10 text-accent-foreground p-3 rounded-full">
                    <Calendar className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
            
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">This Month</p>
                    <p className="text-2xl font-bold text-foreground" data-testid="text-this-month">
                      ₹{thisMonthSavings.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-secondary/10 text-secondary p-3 rounded-full">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
            {/* Savings Trend Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Savings Trend</CardTitle>
              </CardHeader>
              <CardContent>
                {transactionsLoading ? (
                  <Skeleton className="h-80 w-full" />
                ) : (
                  <ResponsiveContainer width="100%" height={320}>
                    <LineChart data={savingsTrendData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis 
                        dataKey="month" 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                      />
                      <YAxis 
                        stroke="hsl(var(--muted-foreground))"
                        fontSize={12}
                        tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`}
                      />
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                        formatter={(value) => [`₹${Number(value).toLocaleString()}`, "Savings"]}
                      />
                      <Line 
                        type="monotone" 
                        dataKey="savings" 
                        stroke="hsl(var(--primary))"
                        strokeWidth={2}
                        dot={{ fill: "hsl(var(--primary))", strokeWidth: 2, r: 4 }}
                        activeDot={{ r: 6, fill: "hsl(var(--primary))" }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                )}
              </CardContent>
            </Card>

            {/* Group Distribution */}
            <Card>
              <CardHeader>
                <CardTitle>Savings by Group</CardTitle>
              </CardHeader>
              <CardContent>
                {groupsLoading ? (
                  <Skeleton className="h-80 w-full" />
                ) : groupDistributionData.length > 0 ? (
                  <ResponsiveContainer width="100%" height={320}>
                    <PieChart>
                      <Pie
                        data={groupDistributionData}
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        fill="#8884d8"
                        dataKey="value"
                        label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      >
                        {groupDistributionData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip 
                        contentStyle={{
                          backgroundColor: "hsl(var(--card))",
                          border: "1px solid hsl(var(--border))",
                          borderRadius: "8px",
                        }}
                        formatter={(value) => [`₹${Number(value).toLocaleString()}`, "Contribution"]}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="h-80 flex items-center justify-center">
                    <div className="text-center">
                      <PiggyBank className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No savings data available</p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Monthly Comparison */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <CardTitle>Monthly Comparison</CardTitle>
                </CardHeader>
                <CardContent>
                  {transactionsLoading ? (
                    <Skeleton className="h-96 w-full" />
                  ) : (
                    <ResponsiveContainer width="100%" height={384}>
                      <BarChart data={monthlyComparisonData}>
                        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                        <XAxis 
                          dataKey="month" 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                        />
                        <YAxis 
                          stroke="hsl(var(--muted-foreground))"
                          fontSize={12}
                          tickFormatter={(value) => `₹${(value/1000).toFixed(0)}k`}
                        />
                        <Tooltip 
                          contentStyle={{
                            backgroundColor: "hsl(var(--card))",
                            border: "1px solid hsl(var(--border))",
                            borderRadius: "8px",
                          }}
                          formatter={(value, name) => [
                            `₹${Number(value).toLocaleString()}`, 
                            name === 'credits' ? 'Savings' : 'Withdrawals'
                          ]}
                        />
                        <Legend />
                        <Bar dataKey="credits" fill="hsl(var(--secondary))" name="Savings" radius={[4, 4, 0, 0]} />
                        <Bar dataKey="debits" fill="hsl(var(--destructive))" name="Withdrawals" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </CardContent>
              </Card>
            </div>

            <div className="space-y-6">
              {/* Top Performing Groups */}
              <Card>
                <CardHeader>
                  <CardTitle>Top Groups</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {groupsLoading ? (
                      <>
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                        <Skeleton className="h-8 w-full" />
                      </>
                    ) : groups && groups.length > 0 ? (
                      groups
                        .sort((a, b) => parseFloat(b.totalBalance) - parseFloat(a.totalBalance))
                        .slice(0, 3)
                        .map((group, index) => (
                          <div key={group.id} className="flex items-center justify-between" data-testid={`top-group-${index}`}>
                            <div className="flex items-center space-x-3">
                              <div 
                                className="w-3 h-3 rounded-full" 
                                style={{ backgroundColor: COLORS[index % COLORS.length] }}
                              />
                              <span className="text-sm font-medium text-foreground truncate">
                                {group.name}
                              </span>
                            </div>
                            <span className="text-sm font-semibold text-foreground">
                              ₹{parseFloat(group.totalBalance).toLocaleString()}
                            </span>
                          </div>
                        ))
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">No groups yet</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {transactionsLoading ? (
                      <>
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="h-10 w-full" />
                      </>
                    ) : transactions && transactions.length > 0 ? (
                      transactions.slice(0, 3).map((transaction, index) => (
                        <div key={transaction.id} className="flex items-center space-x-3" data-testid={`recent-activity-${index}`}>
                          <div 
                            className={`w-8 h-8 rounded-full flex items-center justify-center ${
                              transaction.type === 'credit' 
                                ? 'bg-secondary/10 text-secondary' 
                                : 'bg-destructive/10 text-destructive'
                            }`}
                          >
                            {transaction.type === 'credit' ? (
                              <TrendingUp className="h-3 w-3" />
                            ) : (
                              <div className="w-2 h-0.5 bg-current" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-foreground truncate">
                              {transaction.type === 'credit' ? 'Added' : 'Withdrew'} ₹{parseFloat(transaction.amount).toLocaleString()}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {new Date(transaction.date).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-4">
                        <p className="text-sm text-muted-foreground">No recent activity</p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Advanced Analytics Section */}
      {transactions && transactions.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ExpenseAnalytics transactions={transactions} title="Detailed Expense Analysis" />
        </div>
      )}

      <Footer />
    </div>
  );
}
