import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/use-auth";
import { Navbar } from "@/components/navbar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  CreditCard,
  Plus,
  AlertTriangle,
  CheckCircle,
  Clock,
  Brain,
  TrendingUp,
  DollarSign,
  Calendar,
} from "lucide-react";
import { Loan, User } from "@/types";
import { AIService } from "@/services/ai";
import { useToast } from "@/hooks/use-toast";

export default function LoansPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loans, setLoans] = useState<Loan[]>([]);
  const [isApplyDialogOpen, setIsApplyDialogOpen] = useState(false);
  const [isRiskDialogOpen, setIsRiskDialogOpen] = useState(false);
  const [selectedLoan, setSelectedLoan] = useState<Loan | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Loan application form
  const [loanAmount, setLoanAmount] = useState("");
  const [loanPurpose, setLoanPurpose] = useState("");
  const [repaymentPeriod, setRepaymentPeriod] = useState("6");

  // Risk assessment
  const [riskAssessment, setRiskAssessment] = useState<any>(null);

  useEffect(() => {
    loadLoansData();
  }, []);

  const loadLoansData = async () => {
    // Simulate loading loans data
    const mockLoans: Loan[] = [
      {
        id: "1",
        userId: user?.uid || "",
        groupId: "1",
        amount: 5000,
        interestRate: 5,
        startDate: new Date("2024-01-01"),
        dueDate: new Date("2024-07-01"),
        status: "active",
        repaidAmount: 2000,
        createdAt: new Date(),
      },
      {
        id: "2",
        userId: user?.uid || "",
        groupId: "1",
        amount: 3000,
        interestRate: 5,
        startDate: new Date("2024-02-01"),
        dueDate: new Date("2024-08-01"),
        status: "pending",
        repaidAmount: 0,
        createdAt: new Date(),
      },
    ];

    setLoans(mockLoans);
  };

  const handleApplyLoan = async () => {
    if (!loanAmount || !user) return;

    setIsLoading(true);
    try {
      const amount = parseFloat(loanAmount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error("Please enter a valid amount");
      }

      const newLoan: Loan = {
        id: Date.now().toString(),
        userId: user.uid,
        groupId: "1",
        amount,
        interestRate: 5,
        startDate: new Date(),
        dueDate: new Date(
          Date.now() + parseInt(repaymentPeriod) * 30 * 24 * 60 * 60 * 1000
        ),
        status: "pending",
        repaidAmount: 0,
        createdAt: new Date(),
      };

      setLoans([newLoan, ...loans]);
      setLoanAmount("");
      setLoanPurpose("");
      setRepaymentPeriod("6");
      setIsApplyDialogOpen(false);

      toast({
        title: "Loan Application Submitted!",
        description: `Your loan application for ₹${amount} has been submitted for approval.`,
      });
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleRiskAssessment = async (loan: Loan) => {
    setSelectedLoan(loan);
    setIsRiskDialogOpen(true);
    setIsLoading(true);

    try {
      const response = await AIService.predictLoanRisk({
        amount: loan.amount,
        userId: loan.userId,
        savingsHistory: [1000, 1200, 800, 1500], // Mock savings history
        previousLoans: loans.filter(
          (l) => l.status === "paid" || l.status === "defaulted"
        ),
        groupMembershipDuration: 12, // Mock duration in months
      });

      if (response.success) {
        setRiskAssessment(response.data);
        toast({
          title: "Risk Assessment Complete",
          description: `Risk level: ${response.data.riskLevel}`,
        });
      }
    } catch (error) {
      toast({
        title: "Risk Assessment Failed",
        description: "Failed to assess loan risk",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApproveLoan = (loanId: string) => {
    setLoans(
      loans.map((loan) =>
        loan.id === loanId
          ? {
              ...loan,
              status: "approved",
              approvedBy: user?.uid,
              approvedAt: new Date(),
            }
          : loan
      )
    );
    toast({
      title: "Loan Approved",
      description: "The loan has been approved successfully",
    });
  };

  const handleRepayLoan = (loanId: string, amount: number) => {
    setLoans(
      loans.map((loan) =>
        loan.id === loanId
          ? { ...loan, repaidAmount: loan.repaidAmount + amount }
          : loan
      )
    );
    toast({
      title: "Payment Recorded",
      description: `₹${amount} payment recorded successfully`,
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "pending":
        return (
          <Badge variant="secondary">
            <Clock className="mr-1 h-3 w-3" />
            Pending
          </Badge>
        );
      case "approved":
        return (
          <Badge variant="default">
            <CheckCircle className="mr-1 h-3 w-3" />
            Approved
          </Badge>
        );
      case "active":
        return (
          <Badge variant="outline">
            <CreditCard className="mr-1 h-3 w-3" />
            Active
          </Badge>
        );
      case "paid":
        return (
          <Badge variant="default" className="bg-green-600">
            <CheckCircle className="mr-1 h-3 w-3" />
            Paid
          </Badge>
        );
      case "defaulted":
        return (
          <Badge variant="destructive">
            <AlertTriangle className="mr-1 h-3 w-3" />
            Defaulted
          </Badge>
        );
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  const totalLoans = loans.reduce((sum, loan) => sum + loan.amount, 0);
  const activeLoans = loans.filter((loan) => loan.status === "active");
  const pendingLoans = loans.filter((loan) => loan.status === "pending");
  const overdueLoans = loans.filter(
    (loan) => loan.status === "active" && new Date() > loan.dueDate
  );

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Loan Management</h1>
            <p className="text-muted-foreground">
              Apply for loans, track repayments, and manage your borrowing
            </p>
          </div>
          <Dialog open={isApplyDialogOpen} onOpenChange={setIsApplyDialogOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus className="mr-2 h-4 w-4" />
                Apply for Loan
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Apply for a Loan</DialogTitle>
                <DialogDescription>
                  Submit your loan application for group approval
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="loan-amount">Loan Amount (₹)</Label>
                  <Input
                    id="loan-amount"
                    type="number"
                    placeholder="Enter loan amount"
                    value={loanAmount}
                    onChange={(e) => setLoanAmount(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="loan-purpose">Purpose</Label>
                  <Input
                    id="loan-purpose"
                    placeholder="What will you use this loan for?"
                    value={loanPurpose}
                    onChange={(e) => setLoanPurpose(e.target.value)}
                  />
                </div>
                <div>
                  <Label htmlFor="repayment-period">
                    Repayment Period (months)
                  </Label>
                  <Input
                    id="repayment-period"
                    type="number"
                    placeholder="6"
                    value={repaymentPeriod}
                    onChange={(e) => setRepaymentPeriod(e.target.value)}
                  />
                </div>
                <div className="flex justify-end space-x-2">
                  <Button
                    variant="outline"
                    onClick={() => setIsApplyDialogOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleApplyLoan} disabled={isLoading}>
                    {isLoading ? "Submitting..." : "Submit Application"}
                  </Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Total Loans</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">
                ₹{totalLoans.toLocaleString()}
              </div>
              <p className="text-xs text-muted-foreground">
                All time borrowing
              </p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Active Loans
              </CardTitle>
              <TrendingUp className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{activeLoans.length}</div>
              <p className="text-xs text-muted-foreground">Currently active</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">
                Pending Approval
              </CardTitle>
              <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{pendingLoans.length}</div>
              <p className="text-xs text-muted-foreground">Awaiting decision</p>
            </CardContent>
          </Card>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Overdue</CardTitle>
              <AlertTriangle className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{overdueLoans.length}</div>
              <p className="text-xs text-muted-foreground">Need attention</p>
            </CardContent>
          </Card>
        </div>

        {/* AI Risk Assessment */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <Brain className="mr-2 h-5 w-5" />
              AI Risk Assessment
            </CardTitle>
            <CardDescription>
              Get AI-powered insights on loan applications and risk factors
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <h4 className="font-medium">Risk Prediction</h4>
                <p className="text-sm text-muted-foreground">
                  Our AI analyzes your savings history, repayment patterns, and
                  group membership to predict loan risk.
                </p>
              </div>
              <div className="space-y-2">
                <h4 className="font-medium">Smart Recommendations</h4>
                <p className="text-sm text-muted-foreground">
                  Get personalized loan amount suggestions and repayment
                  schedule recommendations.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Loans List */}
        <Card>
          <CardHeader>
            <CardTitle>Your Loans</CardTitle>
            <CardDescription>
              Track all your loan applications and repayments
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="all" className="w-full">
              <TabsList>
                <TabsTrigger value="all">All Loans</TabsTrigger>
                <TabsTrigger value="active">Active</TabsTrigger>
                <TabsTrigger value="pending">Pending</TabsTrigger>
                <TabsTrigger value="completed">Completed</TabsTrigger>
              </TabsList>

              <TabsContent value="all" className="space-y-4">
                {loans.map((loan) => (
                  <div
                    key={loan.id}
                    className="flex items-center justify-between p-4 border rounded-lg"
                  >
                    <div className="flex items-center space-x-4">
                      <div className="bg-blue-100 p-2 rounded-full">
                        <CreditCard className="h-4 w-4 text-blue-600" />
                      </div>
                      <div>
                        <p className="font-medium">
                          ₹{loan.amount.toLocaleString()}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          {loan.startDate.toLocaleDateString()} -{" "}
                          {loan.dueDate.toLocaleDateString()}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-2">
                      {getStatusBadge(loan.status)}
                      {loan.status === "pending" &&
                        user?.role === "secretary" && (
                          <Button
                            size="sm"
                            onClick={() => handleApproveLoan(loan.id)}
                          >
                            Approve
                          </Button>
                        )}
                      {loan.status === "active" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleRiskAssessment(loan)}
                        >
                          <Brain className="mr-1 h-3 w-3" />
                          Risk
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </TabsContent>

              <TabsContent value="active" className="space-y-4">
                {loans
                  .filter((loan) => loan.status === "active")
                  .map((loan) => (
                    <div
                      key={loan.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-green-100 p-2 rounded-full">
                          <CreditCard className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            ₹{loan.amount.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Repaid: ₹{loan.repaidAmount.toLocaleString()} / ₹
                            {loan.amount.toLocaleString()}
                          </p>
                          <Progress
                            value={(loan.repaidAmount / loan.amount) * 100}
                            className="mt-2"
                          />
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(loan.status)}
                        <Button size="sm" variant="outline">
                          Make Payment
                        </Button>
                      </div>
                    </div>
                  ))}
              </TabsContent>

              <TabsContent value="pending" className="space-y-4">
                {loans
                  .filter((loan) => loan.status === "pending")
                  .map((loan) => (
                    <div
                      key={loan.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-yellow-100 p-2 rounded-full">
                          <Clock className="h-4 w-4 text-yellow-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            ₹{loan.amount.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Applied on {loan.createdAt.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        {getStatusBadge(loan.status)}
                        {user?.role === "secretary" && (
                          <Button
                            size="sm"
                            onClick={() => handleApproveLoan(loan.id)}
                          >
                            Approve
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
              </TabsContent>

              <TabsContent value="completed" className="space-y-4">
                {loans
                  .filter((loan) => loan.status === "paid")
                  .map((loan) => (
                    <div
                      key={loan.id}
                      className="flex items-center justify-between p-4 border rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="bg-green-100 p-2 rounded-full">
                          <CheckCircle className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <p className="font-medium">
                            ₹{loan.amount.toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Completed on {loan.dueDate.toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(loan.status)}
                    </div>
                  ))}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Risk Assessment Dialog */}
        <Dialog open={isRiskDialogOpen} onOpenChange={setIsRiskDialogOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>AI Risk Assessment</DialogTitle>
              <DialogDescription>
                Risk analysis for loan of ₹
                {selectedLoan?.amount.toLocaleString()}
              </DialogDescription>
            </DialogHeader>
            {riskAssessment && (
              <div className="space-y-4">
                <div className="text-center">
                  <div
                    className={`text-2xl font-bold ${
                      riskAssessment.riskLevel === "low"
                        ? "text-green-600"
                        : riskAssessment.riskLevel === "medium"
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {riskAssessment.riskLevel.toUpperCase()} RISK
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Score: {riskAssessment.riskScore}/100
                  </div>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Recommendation</h4>
                  <p className="text-sm text-muted-foreground">
                    {riskAssessment.recommendation}
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Risk Factors</h4>
                  <div className="space-y-1 text-sm">
                    <div>Amount: {riskAssessment.factors.amountFactor}</div>
                    <div>Savings: {riskAssessment.factors.savingsFactor}</div>
                    <div>History: {riskAssessment.factors.historyFactor}</div>
                    <div>
                      Membership: {riskAssessment.factors.membershipFactor}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
