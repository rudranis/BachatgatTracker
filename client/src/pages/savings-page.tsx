import { useState, useEffect } from 'react';
import { useAuth } from '@/hooks/use-auth';
import { Navbar } from '@/components/navbar';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { 
  PiggyBank, 
  Plus, 
  TrendingUp, 
  Calendar, 
  Upload,
  Brain,
  Users,
  Target
} from 'lucide-react';
import { Savings, User } from '@/types';
import { AIService } from '@/services/ai';
import { useToast } from '@/hooks/use-toast';

export default function SavingsPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [savings, setSavings] = useState<Savings[]>([]);
  const [totalSavings, setTotalSavings] = useState(0);
  const [monthlyGoal, setMonthlyGoal] = useState(1000);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [newAmount, setNewAmount] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadSavingsData();
  }, []);

  const loadSavingsData = async () => {
    // Simulate loading savings data
    const mockSavings: Savings[] = [
      { id: '1', userId: user?.uid || '', groupId: '1', amount: 1000, date: new Date('2024-01-01'), month: 'January', year: 2024, description: 'Monthly contribution', createdAt: new Date() },
      { id: '2', userId: user?.uid || '', groupId: '1', amount: 1200, date: new Date('2024-01-15'), month: 'January', year: 2024, description: 'Extra savings', createdAt: new Date() },
      { id: '3', userId: user?.uid || '', groupId: '1', amount: 800, date: new Date('2024-02-01'), month: 'February', year: 2024, description: 'Monthly contribution', createdAt: new Date() }
    ];

    setSavings(mockSavings);
    setTotalSavings(mockSavings.reduce((sum, s) => sum + s.amount, 0));
  };

  const handleAddSavings = async () => {
    if (!newAmount || !user) return;

    setIsLoading(true);
    try {
      const amount = parseFloat(newAmount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error('Please enter a valid amount');
      }

      const newSaving: Savings = {
        id: Date.now().toString(),
        userId: user.uid,
        groupId: '1',
        amount,
        date: new Date(),
        month: new Date().toLocaleDateString('en-US', { month: 'long' }),
        year: new Date().getFullYear(),
        description: newDescription || 'Savings contribution',
        createdAt: new Date()
      };

      setSavings([newSaving, ...savings]);
      setTotalSavings(totalSavings + amount);
      setNewAmount('');
      setNewDescription('');
      setIsAddDialogOpen(false);

      toast({
        title: "Success!",
        description: `Added ₹${amount} to your savings`,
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

  const handleOCRUpload = async (file: File) => {
    try {
      const response = await AIService.extractDataFromImage(file);
      if (response.success && response.data) {
        setNewAmount(response.data.amount.toString());
        setNewDescription(response.data.purpose);
        toast({
          title: "OCR Success",
          description: "Data extracted from image successfully",
        });
      }
    } catch (error) {
      toast({
        title: "OCR Failed",
        description: "Failed to extract data from image",
        variant: "destructive",
      });
    }
  };

  const getMonthlySavings = (month: string, year: number) => {
    return savings
      .filter(s => s.month === month && s.year === year)
      .reduce((sum, s) => sum + s.amount, 0);
  };

  const currentMonth = new Date().toLocaleDateString('en-US', { month: 'long' });
  const currentYear = new Date().getFullYear();
  const monthlySavings = getMonthlySavings(currentMonth, currentYear);
  const progressPercentage = (monthlySavings / monthlyGoal) * 100;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <div className="container mx-auto p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Savings Management</h1>
          <p className="text-muted-foreground">
            Track your contributions and monitor your savings progress
          </p>
        </div>
        <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Savings
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Savings Contribution</DialogTitle>
              <DialogDescription>
                Record your savings contribution for the group
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="amount">Amount (₹)</Label>
                <Input
                  id="amount"
                  type="number"
                  placeholder="Enter amount"
                  value={newAmount}
                  onChange={(e) => setNewAmount(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Input
                  id="description"
                  placeholder="Optional description"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                />
              </div>
                             <div>
                 <Label htmlFor="receipt-upload">Upload Receipt (OCR)</Label>
                 <div className="mt-2">
                   <input
                     id="receipt-upload"
                     type="file"
                     accept="image/*"
                     placeholder="Upload receipt image for OCR processing"
                     title="Upload receipt image for OCR processing"
                     onChange={(e) => {
                       const file = e.target.files?.[0];
                       if (file) handleOCRUpload(file);
                     }}
                     className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                   />
                 </div>
               </div>
              <div className="flex justify-end space-x-2">
                <Button variant="outline" onClick={() => setIsAddDialogOpen(false)}>
                  Cancel
                </Button>
                <Button onClick={handleAddSavings} disabled={isLoading}>
                  {isLoading ? 'Adding...' : 'Add Savings'}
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
            <CardTitle className="text-sm font-medium">Total Savings</CardTitle>
            <PiggyBank className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{totalSavings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Lifetime contributions</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Monthly Goal</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlyGoal.toLocaleString()}</div>
            <Progress value={progressPercentage} className="mt-2" />
            <p className="text-xs text-muted-foreground mt-1">
              {progressPercentage.toFixed(1)}% achieved
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">This Month</CardTitle>
            <Calendar className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{monthlySavings.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">
              {monthlySavings >= monthlyGoal ? 'Goal achieved! 🎉' : `${monthlyGoal - monthlySavings} remaining`}
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Average Monthly</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">₹{Math.round(totalSavings / Math.max(savings.length, 1)).toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Per contribution</p>
          </CardContent>
        </Card>
      </div>

      {/* AI Insights */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Brain className="mr-2 h-5 w-5" />
            AI Insights
          </CardTitle>
          <CardDescription>
            Smart recommendations for your savings journey
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-2">
            <div className="space-y-2">
              <h4 className="font-medium">Savings Pattern</h4>
              <p className="text-sm text-muted-foreground">
                You're saving consistently! Consider increasing your monthly goal to ₹1,500 for faster growth.
              </p>
            </div>
            <div className="space-y-2">
              <h4 className="font-medium">Recommendation</h4>
              <p className="text-sm text-muted-foreground">
                Based on your pattern, you could reach ₹50,000 in savings by the end of the year.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Savings History */}
      <Card>
        <CardHeader>
          <CardTitle>Savings History</CardTitle>
          <CardDescription>
            Your complete savings contribution history
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {savings.length > 0 ? (
              savings.map((saving) => (
                <div key={saving.id} className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="flex items-center space-x-4">
                    <div className="bg-green-100 p-2 rounded-full">
                      <PiggyBank className="h-4 w-4 text-green-600" />
                    </div>
                    <div>
                      <p className="font-medium">{saving.description}</p>
                      <p className="text-sm text-muted-foreground">
                        {saving.date.toLocaleDateString()} • {saving.month} {saving.year}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-bold text-green-600">+₹{saving.amount.toLocaleString()}</p>
                    <Badge variant="secondary">{saving.month}</Badge>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <PiggyBank className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <p className="text-muted-foreground">No savings recorded yet</p>
                <p className="text-sm text-muted-foreground mt-1">
                  Start by adding your first contribution
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
      </div>
    </div>
  );
}
