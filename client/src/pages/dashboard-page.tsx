import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { GroupCard } from "@/components/group-card";
import { Wallet, TrendingUp, Users, Plus, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { GroupWithMembers, TransactionWithUser } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";

export default function DashboardPage() {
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
  const totalBalance = balanceData?.balance || 0;
  const activeGroups = groups?.length || 0;
  const recentTransactions = transactions?.slice(0, 3) || [];
  
  // Calculate monthly savings (transactions from current month)
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();
  const monthlySavings = transactions
    ?.filter(t => {
      const transactionDate = new Date(t.date);
      return transactionDate.getMonth() === currentMonth && 
             transactionDate.getFullYear() === currentYear &&
             t.type === 'credit';
    })
    .reduce((sum, t) => sum + parseFloat(t.amount), 0) || 0;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Dashboard Header */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-foreground">Dashboard</h2>
            <p className="text-muted-foreground mt-2">
              Overview of your savings groups and financial activity
            </p>
          </div>

          {/* Balance Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Balance</p>
                    <p className="text-3xl font-bold text-foreground" data-testid="text-total-balance">
                      ₹{totalBalance.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-secondary/10 text-secondary p-3 rounded-full">
                    <Wallet className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-secondary">+12.5%</span>
                  <span className="text-muted-foreground ml-2">from last month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Monthly Savings</p>
                    <p className="text-3xl font-bold text-foreground" data-testid="text-monthly-savings">
                      ₹{monthlySavings.toLocaleString()}
                    </p>
                  </div>
                  <div className="bg-primary/10 text-primary p-3 rounded-full">
                    <TrendingUp className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-secondary">+8.2%</span>
                  <span className="text-muted-foreground ml-2">this month</span>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Active Groups</p>
                    <p className="text-3xl font-bold text-foreground" data-testid="text-active-groups">
                      {activeGroups}
                    </p>
                  </div>
                  <div className="bg-accent/10 text-accent-foreground p-3 rounded-full">
                    <Users className="h-6 w-6" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <span className="text-muted-foreground">
                    {activeGroups > 0 ? `${Math.min(2, activeGroups)} new this month` : "Join your first group!"}
                  </span>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Your Groups Section */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Your Groups</CardTitle>
                  <Button variant="ghost" size="sm" data-testid="link-view-all-groups">
                    View All <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {groupsLoading ? (
                    <>
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                      <Skeleton className="h-20 w-full" />
                    </>
                  ) : groups && groups.length > 0 ? (
                    groups.slice(0, 3).map((group) => (
                      <GroupCard key={group.id} group={group} />
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No groups yet</p>
                      <Button className="mt-4" data-testid="button-create-first-group">
                        <Plus className="mr-2 h-4 w-4" />
                        Create Your First Group
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Recent Transactions */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Recent Transactions</CardTitle>
                  <Button variant="ghost" size="sm" data-testid="link-view-all-transactions">
                    View All <ArrowRight className="ml-1 h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {transactionsLoading ? (
                    <>
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                      <Skeleton className="h-16 w-full" />
                    </>
                  ) : recentTransactions.length > 0 ? (
                    recentTransactions.map((transaction) => (
                      <div
                        key={transaction.id}
                        className="flex items-center justify-between py-3 border-b border-border last:border-b-0"
                        data-testid={`transaction-${transaction.id}`}
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className={`w-10 h-10 rounded-full flex items-center justify-center ${
                              transaction.type === "credit"
                                ? "bg-secondary/10 text-secondary"
                                : "bg-destructive/10 text-destructive"
                            }`}
                          >
                            {transaction.type === "credit" ? (
                              <Plus className="h-4 w-4" />
                            ) : (
                              <div className="w-3 h-0.5 bg-current" />
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-foreground">
                              {transaction.description}
                            </p>
                            <p className="text-sm text-muted-foreground">
                              By {transaction.user.name}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p
                            className={`font-semibold ${
                              transaction.type === "credit"
                                ? "text-secondary"
                                : "text-destructive"
                            }`}
                          >
                            {transaction.type === "credit" ? "+" : "-"}₹
                            {parseFloat(transaction.amount).toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {new Date(transaction.date).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-8">
                      <TrendingUp className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                      <p className="text-muted-foreground">No transactions yet</p>
                      <p className="text-sm text-muted-foreground mt-2">
                        Start by joining a group and making your first contribution
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
