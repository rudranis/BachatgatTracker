import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Navbar } from '@/components/navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { 
  Users, 
  PiggyBank, 
  CreditCard, 
  Calendar, 
  TrendingUp, 
  AlertCircle,
  Plus,
  MessageSquare,
  Upload,
  Brain
} from 'lucide-react';
import { DashboardStats, User, Savings, Loan, Meeting } from '@/types';
import { AIService } from '@/services/ai';
import { useToast } from '@/hooks/use-toast';

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [stats, setStats] = useState<DashboardStats>({
    totalSavings: 0,
    totalLoans: 0,
    activeLoans: 0,
    overdueLoans: 0,
    monthlySavings: 0,
    monthlyLoans: 0,
    memberCount: 0,
    upcomingMeetings: 0
  });
  const [recentSavings, setRecentSavings] = useState<Savings[]>([]);
  const [recentLoans, setRecentLoans] = useState<Loan[]>([]);
  const [upcomingMeetings, setUpcomingMeetings] = useState<Meeting[]>([]);
  const [aiMessage, setAiMessage] = useState('');
  const [aiResponse, setAiResponse] = useState('');
  const [isAiLoading, setIsAiLoading] = useState(false);

  useEffect(() => {
    if (user) {
      loadDashboardData();
    }
  }, [user]);

  const loadDashboardData = async () => {
    // Simulate loading data from Firebase
    setStats({
      totalSavings: 125000,
      totalLoans: 75000,
      activeLoans: 45000,
      overdueLoans: 5000,
      monthlySavings: 15000,
      monthlyLoans: 8000,
      memberCount: 25,
      upcomingMeetings: 2
    });

    // Mock recent data
    setRecentSavings([
      { id: '1', userId: '1', groupId: '1', amount: 1000, date: new Date(), month: 'January', year: 2024, createdAt: new Date() },
      { id: '2', userId: '2', groupId: '1', amount: 1200, date: new Date(), month: 'January', year: 2024, createdAt: new Date() }
    ]);

    setRecentLoans([
      { id: '1', userId: '1', groupId: '1', amount: 5000, interestRate: 5, startDate: new Date(), dueDate: new Date(), status: 'active', repaidAmount: 2000, createdAt: new Date() }
    ]);

    setUpcomingMeetings([
      { id: '1', groupId: '1', title: 'Monthly Group Meeting', date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), attendees: [], minutes: '', createdBy: '1', createdAt: new Date() }
    ]);
  };

  const handleAIChat = async () => {
    if (!aiMessage.trim()) return;

    setIsAiLoading(true);
    try {
      const response = await AIService.chatAssistant(aiMessage, {
        totalSavings: stats.totalSavings,
        monthlySavings: stats.monthlySavings,
        activeLoan: stats.activeLoans
      });

      if (response.success) {
        setAiResponse(response.data.response);
        toast({
          title: "AI Assistant",
          description: "Response generated successfully",
        });
      } else {
        toast({
          title: "Error",
          description: response.message,
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to get AI response",
        variant: "destructive",
      });
    } finally {
      setIsAiLoading(false);
    }
  };

  const renderAdminDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Members</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.memberCount}</div>
            <p className="text-xs text-muted-foreground">Active group members</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.totalSavings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">+₹{stats.monthlySavings.toLocaleString()} this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loans</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.activeLoans.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">{stats.overdueLoans > 0 && `₹${stats.overdueLoans.toLocaleString()} overdue`}</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Upcoming Meetings</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.upcomingMeetings}</div>
            <p className="text-xs text-muted-foreground">Scheduled meetings</p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-7">
        <Card className="col-span-4">
          <CardHeader>
            <CardTitle>Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentSavings.map((saving) => (
                <div key={saving.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Savings Contribution</p>
                    <p className="text-xs text-muted-foreground">{saving.date.toLocaleDateString()}</p>
                  </div>
                  <Badge variant="secondary">₹{saving.amount}</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card className="col-span-3">
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Member
            </Button>
            <Button className="w-full" size="sm" variant="outline">
              <Calendar className="mr-2 h-4 w-4" />
              Schedule Meeting
            </Button>
            <Button className="w-full" size="sm" variant="outline">
              <TrendingUp className="mr-2 h-4 w-4" />
              Generate Report
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderSecretaryDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <AlertCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">3</div>
            <p className="text-xs text-muted-foreground">Loan applications</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Collection</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.monthlySavings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Target: ₹20,000</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Loans</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{stats.overdueLoans.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Need attention</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">85%</div>
            <Progress value={85} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Loan Applications</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentLoans.map((loan) => (
                <div key={loan.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">Loan Request</p>
                    <p className="text-xs text-muted-foreground">₹{loan.amount} • {loan.status}</p>
                  </div>
                  <Button size="sm" variant="outline">Review</Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Upcoming Meetings</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {upcomingMeetings.map((meeting) => (
                <div key={meeting.id} className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium">{meeting.title}</p>
                    <p className="text-xs text-muted-foreground">{meeting.date.toLocaleDateString()}</p>
                  </div>
                  <Button size="sm" variant="outline">View</Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderMemberDashboard = () => (
    <div className="space-y-6">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">My Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹5,500</div>
            <p className="text-xs text-muted-foreground">+₹1,000 this month</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Loan</CardTitle>
            <CreditCard className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹3,000</div>
            <p className="text-xs text-muted-foreground">Due: 15th Jan 2024</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Next Meeting</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">10th Jan</div>
            <p className="text-xs text-muted-foreground">Monthly gathering</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Savings Goal</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">75%</div>
            <Progress value={75} className="mt-2" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>My Recent Activities</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Savings Contribution</p>
                  <p className="text-xs text-muted-foreground">Today</p>
                </div>
                <Badge variant="secondary">₹1,000</Badge>
              </div>
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium">Loan Payment</p>
                  <p className="text-xs text-muted-foreground">Yesterday</p>
                </div>
                <Badge variant="outline">₹500</Badge>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Quick Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <Button className="w-full" size="sm">
              <Plus className="mr-2 h-4 w-4" />
              Add Savings
            </Button>
            <Button className="w-full" size="sm" variant="outline">
              <CreditCard className="mr-2 h-4 w-4" />
              Apply for Loan
            </Button>
            <Button className="w-full" size="sm" variant="outline">
              <MessageSquare className="mr-2 h-4 w-4" />
              Contact Secretary
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );

  const renderAIAssistant = () => (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center">
          <Brain className="mr-2 h-5 w-5" />
          AI Assistant
        </CardTitle>
        <CardDescription>
          Ask me anything about your savings, loans, or group activities
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex space-x-2">
          <input
            type="text"
            placeholder="Ask a question..."
            value={aiMessage}
            onChange={(e) => setAiMessage(e.target.value)}
            className="flex-1 px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
            onKeyPress={(e) => e.key === 'Enter' && handleAIChat()}
          />
          <Button onClick={handleAIChat} disabled={isAiLoading}>
            {isAiLoading ? 'Thinking...' : 'Ask'}
          </Button>
        </div>
        {aiResponse && (
          <div className="p-3 bg-blue-50 rounded-md">
            <p className="text-sm">{aiResponse}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );

  if (!user) {
    return <div>Loading...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto p-6 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Welcome back, {user.name}!</h1>
            <p className="text-muted-foreground">
              Here's what's happening with your {user.role === 'admin' ? 'group' : user.role === 'secretary' ? 'group management' : 'savings'} today.
            </p>
          </div>
          <Badge variant={user.role === 'admin' ? 'default' : user.role === 'secretary' ? 'secondary' : 'outline'}>
            {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
          </Badge>
        </div>

      <Tabs defaultValue="dashboard" className="space-y-4">
        <TabsList>
          <TabsTrigger value="dashboard">Dashboard</TabsTrigger>
          <TabsTrigger value="ai">AI Assistant</TabsTrigger>
          {user.role === 'admin' && <TabsTrigger value="admin">Admin Panel</TabsTrigger>}
        </TabsList>

        <TabsContent value="dashboard" className="space-y-4">
          {user.role === 'admin' && renderAdminDashboard()}
          {user.role === 'secretary' && renderSecretaryDashboard()}
          {user.role === 'member' && renderMemberDashboard()}
        </TabsContent>

        <TabsContent value="ai" className="space-y-4">
          {renderAIAssistant()}
        </TabsContent>

        {user.role === 'admin' && (
          <TabsContent value="admin" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Admin Controls</CardTitle>
                <CardDescription>
                  Manage group settings, members, and system configuration
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <Button className="w-full">
                    <Users className="mr-2 h-4 w-4" />
                    Manage Members
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Upload className="mr-2 h-4 w-4" />
                    Import Data
                  </Button>
                  <Button className="w-full" variant="outline">
                    <TrendingUp className="mr-2 h-4 w-4" />
                    Analytics
                  </Button>
                  <Button className="w-full" variant="outline">
                    <Brain className="mr-2 h-4 w-4" />
                    AI Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        )}
      </Tabs>
      </div>
    </div>
  );
}
