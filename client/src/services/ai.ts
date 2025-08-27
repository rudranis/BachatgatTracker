import { AIResponse } from '@/types';

export class AIService {
  // Simulated OCR for extracting data from images
  static async extractDataFromImage(imageFile: File): Promise<AIResponse> {
    try {
      // Simulate processing delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Simulated OCR result
      const mockData = {
        name: "Sample Member",
        amount: 1000,
        date: new Date().toISOString(),
        purpose: "savings contribution",
        confidence: 0.95
      };

      return {
        success: true,
        data: mockData,
        message: "Data extracted successfully from image"
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to extract data from image"
      };
    }
  }

  // Chat assistant for answering member queries
  static async chatAssistant(message: string, userData: any): Promise<AIResponse> {
    try {
      const lowerMessage = message.toLowerCase();
      
      // Simulate AI processing
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      let response = "";
      
      if (lowerMessage.includes("savings") || lowerMessage.includes("save")) {
        response = `You have saved ₹${userData.totalSavings || 0} so far. Your monthly contribution is ₹${userData.monthlySavings || 0}.`;
      } else if (lowerMessage.includes("loan") || lowerMessage.includes("borrow")) {
        response = `You have an active loan of ₹${userData.activeLoan || 0}. Your next payment is due on ${userData.nextPaymentDate || "N/A"}.`;
      } else if (lowerMessage.includes("meeting") || lowerMessage.includes("gathering")) {
        response = `Your next group meeting is scheduled for ${userData.nextMeeting || "Not scheduled yet"}.`;
      } else if (lowerMessage.includes("balance") || lowerMessage.includes("amount")) {
        response = `Your current balance is ₹${userData.balance || 0}.`;
      } else {
        response = "I can help you with information about your savings, loans, meetings, and account balance. What would you like to know?";
      }

      return {
        success: true,
        data: { response },
        message: "Chat response generated successfully"
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to generate chat response"
      };
    }
  }

  // Risk prediction for loan applications
  static async predictLoanRisk(loanData: {
    amount: number;
    userId: string;
    savingsHistory: number[];
    previousLoans: any[];
    groupMembershipDuration: number;
  }): Promise<AIResponse> {
    try {
      // Simulate AI risk analysis
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      const { amount, savingsHistory, previousLoans, groupMembershipDuration } = loanData;
      
      // Simple risk calculation logic
      let riskScore = 0;
      
      // Amount factor
      if (amount > 10000) riskScore += 30;
      else if (amount > 5000) riskScore += 20;
      else riskScore += 10;
      
      // Savings history factor
      const avgSavings = savingsHistory.reduce((a, b) => a + b, 0) / savingsHistory.length;
      if (avgSavings < 500) riskScore += 25;
      else if (avgSavings < 1000) riskScore += 15;
      else riskScore += 5;
      
      // Previous loans factor
      const defaultedLoans = previousLoans.filter(loan => loan.status === 'defaulted').length;
      riskScore += defaultedLoans * 20;
      
      // Membership duration factor
      if (groupMembershipDuration < 6) riskScore += 20;
      else if (groupMembershipDuration < 12) riskScore += 10;
      else riskScore += 5;
      
      let riskLevel: 'low' | 'medium' | 'high';
      let recommendation: string;
      
      if (riskScore < 30) {
        riskLevel = 'low';
        recommendation = "Low risk applicant. Recommended for approval.";
      } else if (riskScore < 60) {
        riskLevel = 'medium';
        recommendation = "Medium risk applicant. Consider with additional conditions.";
      } else {
        riskLevel = 'high';
        recommendation = "High risk applicant. Not recommended for approval.";
      }

      return {
        success: true,
        data: {
          riskLevel,
          riskScore,
          recommendation,
          factors: {
            amountFactor: amount > 10000 ? 'High' : amount > 5000 ? 'Medium' : 'Low',
            savingsFactor: avgSavings < 500 ? 'Poor' : avgSavings < 1000 ? 'Fair' : 'Good',
            historyFactor: defaultedLoans > 0 ? 'Concerning' : 'Good',
            membershipFactor: groupMembershipDuration < 6 ? 'New' : groupMembershipDuration < 12 ? 'Established' : 'Long-term'
          }
        },
        message: "Risk assessment completed successfully"
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to assess loan risk"
      };
    }
  }

  // Generate insights and recommendations
  static async generateInsights(groupData: any): Promise<AIResponse> {
    try {
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      const insights = {
        topSavers: groupData.members?.slice(0, 3).map((m: any) => m.name) || [],
        activeLoans: groupData.activeLoans || 0,
        totalSavings: groupData.totalSavings || 0,
        recommendations: [
          "Consider increasing monthly savings target",
          "Schedule regular loan review meetings",
          "Implement automated payment reminders"
        ]
      };

      return {
        success: true,
        data: insights,
        message: "Insights generated successfully"
      };
    } catch (error: any) {
      return {
        success: false,
        message: error.message || "Failed to generate insights"
      };
    }
  }
}
