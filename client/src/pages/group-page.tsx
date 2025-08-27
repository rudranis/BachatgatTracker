import { useParams } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Navbar } from "@/components/navbar";
import { Footer } from "@/components/footer";
import { TransactionForm } from "@/components/transaction-form";
import { GroupInvitationDialog } from "@/components/group-invitation-dialog";
import { ExpenseAnalytics } from "@/components/expense-analytics";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ArrowLeft, Settings, UserPlus, Plus } from "lucide-react";
import { useLocation } from "wouter";
import type { GroupWithMembers, TransactionWithUser } from "@shared/schema";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";

export default function GroupPage() {
  const params = useParams();
  const groupId = params.id;
  const [, navigate] = useLocation();
  const [transactionFilter, setTransactionFilter] = useState("all");
  const [dateFilter, setDateFilter] = useState("30");

  const { data: group, isLoading: groupLoading } = useQuery<GroupWithMembers>({
    queryKey: ["/api/groups", groupId],
  });

  const { data: transactions, isLoading: transactionsLoading } = useQuery<TransactionWithUser[]>({
    queryKey: ["/api/groups", groupId, "transactions"],
  });

  // Filter transactions based on selected filters
  const filteredTransactions = transactions?.filter(transaction => {
    // Type filter
    if (transactionFilter !== "all" && transaction.type !== transactionFilter) {
      return false;
    }
    
    // Date filter
    const transactionDate = new Date(transaction.date);
    const now = new Date();
    const daysAgo = parseInt(dateFilter);
    const filterDate = new Date(now.getTime() - (daysAgo * 24 * 60 * 60 * 1000));
    
    if (dateFilter !== "all" && transactionDate < filterDate) {
      return false;
    }
    
    return true;
  });

  if (!groupId) {
    navigate("/");
    return null;
  }

  if (groupLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <Skeleton className="h-8 w-48 mb-8" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
              <Skeleton className="h-32" />
            </div>
          </div>
        </main>
      </div>
    );
  }

  if (!group) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <main className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <h1 className="text-2xl font-bold text-foreground mb-4">Group Not Found</h1>
            <p className="text-muted-foreground mb-4">
              The group you're looking for doesn't exist or you don't have access to it.
            </p>
            <Button onClick={() => navigate("/")} data-testid="button-back-dashboard">
              Back to Dashboard
            </Button>
          </div>
        </main>
      </div>
    );
  }

  const totalBalance = parseFloat(group.totalBalance);
  const userContribution = parseFloat(group.userContribution);
  const goalAmount = 60000; // This could be a field in the group model
  const progressPercentage = (totalBalance / goalAmount) * 100;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />

      <main className="flex-1">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Group Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => navigate("/")}
                className="mr-4"
                data-testid="button-back"
              >
                <ArrowLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center">
                <div className="bg-primary text-primary-foreground p-3 rounded-lg mr-4">
                  <Plus className="h-6 w-6" />
                </div>
                <div>
                  <h1 className="text-2xl font-bold text-foreground" data-testid="text-group-name">
                    {group.name}
                  </h1>
                  <p className="text-muted-foreground" data-testid="text-member-count">
                    {group.memberCount} members
                  </p>
                </div>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <GroupInvitationDialog groupId={groupId}>
                <Button variant="outline" size="sm" data-testid="button-invite-member-header">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Invite Member
                </Button>
              </GroupInvitationDialog>
              <Button data-testid="button-add-transaction">
                <Plus className="mr-2 h-4 w-4" />
                Add Transaction
              </Button>
              <Button variant="ghost" size="sm" data-testid="button-group-settings">
                <Settings className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Group Overview Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Total Pool</h3>
                <p className="text-3xl font-bold text-foreground" data-testid="text-total-pool">
                  ₹{totalBalance.toLocaleString()}
                </p>
                <p className="text-sm text-secondary mt-1">+₹5,000 this month</p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Your Contribution</h3>
                <p className="text-3xl font-bold text-foreground" data-testid="text-user-contribution">
                  ₹{userContribution.toLocaleString()}
                </p>
                <p className="text-sm text-muted-foreground mt-1">
                  {totalBalance > 0 ? ((userContribution / totalBalance) * 100).toFixed(1) : 0}% of total
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <h3 className="text-sm font-medium text-muted-foreground mb-2">Next Goal</h3>
                <p className="text-3xl font-bold text-foreground">₹{goalAmount.toLocaleString()}</p>
                <div className="mt-2">
                  <Progress value={Math.min(progressPercentage, 100)} className="h-2" />
                  <p className="text-sm text-muted-foreground mt-1">
                    {Math.round(progressPercentage)}% complete
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Transactions List */}
            <div className="lg:col-span-2">
              <Card>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle>Transactions</CardTitle>
                    <div className="flex space-x-2">
                      <Select value={transactionFilter} onValueChange={setTransactionFilter}>
                        <SelectTrigger className="w-32" data-testid="select-transaction-type">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="all">All Types</SelectItem>
                          <SelectItem value="credit">Credit</SelectItem>
                          <SelectItem value="debit">Debit</SelectItem>
                        </SelectContent>
                      </Select>
                      <Select value={dateFilter} onValueChange={setDateFilter}>
                        <SelectTrigger className="w-36" data-testid="select-date-filter">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="7">Last 7 days</SelectItem>
                          <SelectItem value="30">Last 30 days</SelectItem>
                          <SelectItem value="90">Last 3 months</SelectItem>
                          <SelectItem value="all">All time</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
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
                    ) : filteredTransactions && filteredTransactions.length > 0 ? (
                      filteredTransactions.map((transaction) => (
                        <div
                          key={transaction.id}
                          className="flex items-center justify-between py-4 border-b border-border last:border-b-0"
                          data-testid={`transaction-${transaction.id}`}
                        >
                          <div className="flex items-center space-x-4">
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
                                Added by {transaction.user.name} • {new Date(transaction.date).toLocaleDateString()}
                              </p>
                            </div>
                          </div>
                          <p
                            className={`font-semibold text-lg ${
                              transaction.type === "credit"
                                ? "text-secondary"
                                : "text-destructive"
                            }`}
                          >
                            {transaction.type === "credit" ? "+" : "-"}₹
                            {parseFloat(transaction.amount).toLocaleString()}
                          </p>
                        </div>
                      ))
                    ) : (
                      <div className="text-center py-8">
                        <Plus className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                        <p className="text-muted-foreground">No transactions found</p>
                        <p className="text-sm text-muted-foreground mt-2">
                          {transactionFilter !== "all" || dateFilter !== "30"
                            ? "Try adjusting your filters"
                            : "Start by adding your first transaction"}
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Add Transaction Form */}
              <TransactionForm groupId={groupId} />

              {/* Group Members */}
              <Card>
                <CardHeader>
                  <CardTitle>Members</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    {group.members.map((member) => (
                      <div key={member.id} className="flex items-center justify-between" data-testid={`member-${member.userId}`}>
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-primary text-primary-foreground rounded-full flex items-center justify-center text-sm font-medium">
                            {member.user.name.charAt(0).toUpperCase()}
                          </div>
                          <div>
                            <p className="font-medium text-foreground text-sm">
                              {member.user.name}
                            </p>
                            <p className="text-xs text-muted-foreground">
                              {group.adminId === member.userId ? "Admin" : "Member"}
                            </p>
                          </div>
                        </div>
                        {/* This would need individual member contribution calculation */}
                        <p className="text-sm font-medium text-foreground">
                          ₹{(userContribution / group.memberCount).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                  
                  <GroupInvitationDialog groupId={groupId}>
                    <Button 
                      className="w-full mt-4" 
                      variant="outline"
                      data-testid="button-invite-member"
                    >
                      <UserPlus className="mr-2 h-4 w-4" />
                      Invite Member
                    </Button>
                  </GroupInvitationDialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      {/* Group Analytics Section */}
      {filteredTransactions && filteredTransactions.length > 0 && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <ExpenseAnalytics 
            transactions={filteredTransactions} 
            title={`${group?.name} - Expense Analytics`} 
          />
        </div>
      )}

      <Footer />
    </div>
  );
}
