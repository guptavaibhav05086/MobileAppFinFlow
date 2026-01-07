import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  SafeAreaView,
  ActivityIndicator,
  Alert,
  Dimensions,
  Modal,
} from 'react-native';

const { width } = Dimensions.get('window');

// ============================================================================
// MOCK API SERVICE LAYER WITH BENCHMARK & RECOMMENDATION DATA
// ============================================================================

const API_BASE_URL = 'https://api.finflow.app';

class APIService {
  static mockDelay = () => new Promise(resolve => setTimeout(resolve, 800));

  static async login(email, password) {
    await this.mockDelay();
    if (!email || !password) {
      throw new Error('Email and password are required');
    }
    return {
      success: true,
      data: {
        userId: '12345',
        token: 'mock_jwt_token_xyz',
        user: {
          id: '12345',
          name: 'Rajesh Kumar',
          email: email,
          phone: '+91-9876543210',
          profileComplete: true,
          riskProfile: 'Moderate',
        },
      },
    };
  }

  static async signup(name, email, phone, password) {
    await this.mockDelay();
    if (!name || !email || !phone || !password) {
      throw new Error('All fields are required');
    }
    return {
      success: true,
      data: {
        userId: '12346',
        message: 'Account created. OTP sent to phone.',
        phone: phone,
      },
    };
  }

  static async verifyOTP(phone, otp) {
    await this.mockDelay();
    if (!otp || otp.length !== 6) {
      throw new Error('Invalid OTP');
    }
    return {
      success: true,
      data: {
        message: 'Phone verified successfully',
        token: 'otp_verified_token',
      },
    };
  }

  static async resetPassword(email) {
    await this.mockDelay();
    return {
      success: true,
      data: {
        message: 'Password reset link sent to email',
        resetToken: 'reset_token_xyz',
      },
    };
  }

  static async getPortfolioOverview() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        netWorth: 5250000,
        totalInvestments: 4500000,
        bankBalance: 520000,
        monthlyExpenses: 32000,
        monthSurplus: 18000,
        yearlyExpenses: 384000,
        portfolioChange: 8.2,
        assetAllocation: {
          equity: 45,
          debt: 30,
          gold: 10,
          cash: 10,
          others: 5,
        },
      },
    };
  }

  static async getHoldings() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        mutualFunds: [
          {
            id: 'mf1',
            name: 'HDFC Mid Cap Fund',
            category: 'Mid Cap Equity',
            value: 850000,
            return: 12.3,
            returnPercent: 30.77,
            icon: '📈',
            benchmarkReturn: 9.5,
            outperformance: 2.8,
            status: 'outperform',
          },
          {
            id: 'mf2',
            name: 'Axis Small Cap Fund',
            category: 'Small Cap Equity',
            value: 620000,
            return: 18.5,
            returnPercent: 37.78,
            icon: '📈',
            benchmarkReturn: 14.2,
            outperformance: 4.3,
            status: 'outperform',
          },
        ],
        stocks: [
          {
            id: 'st1',
            name: 'RELIANCE',
            sector: 'Energy',
            value: 645000,
            return: 8.7,
            icon: '📊',
            benchmarkReturn: 10.5,
            outperformance: -1.8,
            status: 'underperform',
          },
        ],
      },
    };
  }

  static async getPortfolioComparison() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        equities: [
          {
            id: 'st1',
            name: 'RELIANCE',
            sector: 'Energy',
            yourReturn: 8.7,
            benchmarkReturn: 10.5,
            difference: -1.8,
            description:
              'Energy sector has shown resilience but underperformed the Nifty 50 benchmark due to recent policy changes. Despite sector headwinds, RELIANCE maintains strong fundamentals.',
            chartData: [
              { month: 'Jan', yours: 8.2, benchmark: 9.8 },
              { month: 'Feb', yours: 8.5, benchmark: 10.1 },
              { month: 'Mar', yours: 8.7, benchmark: 10.5 },
            ],
          },
        ],
        mutualFunds: [
          {
            id: 'mf1',
            name: 'HDFC Mid Cap Fund',
            category: 'Mid Cap Equity',
            yourReturn: 30.77,
            benchmarkReturn: 25.3,
            difference: 5.47,
            description:
              'Your HDFC Mid Cap Fund has outperformed the benchmark by 5.47% due to strong stock picking in quality mid-cap companies. The fund manager has demonstrated excellent ability in identifying undervalued growth opportunities.',
            chartData: [
              { month: 'Jan', yours: 28.5, benchmark: 23.1 },
              { month: 'Feb', yours: 29.8, benchmark: 24.2 },
              { month: 'Mar', yours: 30.77, benchmark: 25.3 },
            ],
            recommendations: [
              {
                id: 'rec1',
                name: 'Kotak Emerging Equity Fund',
                category: 'Emerging Equity',
                return: 32.5,
                reason:
                  'Shows strong outperformance by 32.5% with exposure to emerging growth stories',
                details: {
                  description:
                    'Kotak Emerging Equity Fund focuses on capturing growth opportunities in emerging sectors and companies. With a track record of consistent alpha generation, this fund is ideal for investors seeking high growth potential.',
                  expenseRatio: '1.25%',
                  minimumInvestment: 5000,
                  riskLevel: 'High',
                },
              },
              {
                id: 'rec2',
                name: 'DSP Mid Cap Fund',
                category: 'Mid Cap Equity',
                return: 31.2,
                reason:
                  'Better risk-adjusted returns with focus on sustainable growth companies',
                details: {
                  description:
                    'DSP Mid Cap Fund delivers superior risk-adjusted returns by investing in sustainable mid-cap companies with strong management and growth prospects. Perfect for balanced growth seekers.',
                  expenseRatio: '1.15%',
                  minimumInvestment: 5000,
                  riskLevel: 'Medium-High',
                },
              },
            ],
          },
          {
            id: 'mf2',
            name: 'Axis Small Cap Fund',
            category: 'Small Cap Equity',
            yourReturn: 37.78,
            benchmarkReturn: 32.1,
            difference: 5.68,
            description:
              'Excellent performance with alpha generation of 5.68% due to concentrated high-conviction bets. The fund has successfully navigated market volatility through disciplined stock selection.',
            chartData: [
              { month: 'Jan', yours: 35.2, benchmark: 29.8 },
              { month: 'Feb', yours: 36.8, benchmark: 31.2 },
              { month: 'Mar', yours: 37.78, benchmark: 32.1 },
            ],
            recommendations: [
              {
                id: 'rec3',
                name: 'Motilal Oswal Small Cap Fund',
                category: 'Small Cap Equity',
                return: 38.5,
                reason:
                  'Higher returns (38.5%) with disciplined approach to small-cap investing',
                details: {
                  description:
                    'Motilal Oswal Small Cap Fund employs a disciplined, research-driven approach to identify undervalued small-cap companies with high growth potential. Excellent for long-term wealth creation.',
                  expenseRatio: '1.30%',
                  minimumInvestment: 5000,
                  riskLevel: 'High',
                },
              },
            ],
          },
        ],
      },
    };
  }

  static async getDiagnosticReport() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        overallScore: 72,
        issues: [
          {
            id: 'issue1',
            severity: 'high',
            title: 'Asset Allocation Mismatch',
            value: 'Reduce Equity: 70% → 50%',
            description: 'You are overly tilted towards equity.',
          },
        ],
      },
    };
  }

  static async getExpenseOverview() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        monthlyTotal: 32000,
        monthlyBudget: 40000,
        budgetUsed: 80,
        categories: [
          {
            id: 'cat1',
            name: 'Food & Dining',
            spent: 9800,
            budget: 12000,
            icon: '🍔',
            percentageUsed: 81.67,
          },
          {
            id: 'cat2',
            name: 'Transportation',
            spent: 3800,
            budget: 9000,
            icon: '🚗',
            percentageUsed: 42.22,
          },
        ],
      },
    };
  }

  // UPDATED: Added minimum 10 transactions in sample data
  static async getMonthlySpendsHistory() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        monthlySpendsData: [
          { month: 'Feb\'25', displayMonth: 'February', displayYear: '2025', spend: 25000 },
          { month: 'Mar\'25', displayMonth: 'March', displayYear: '2025', spend: 27000 },
          { month: 'Apr\'25', displayMonth: 'April', displayYear: '2025', spend: 26000 },
          { month: 'May\'25', displayMonth: 'May', displayYear: '2025', spend: 29000 },
          { month: 'Jun\'25', displayMonth: 'June', displayYear: '2025', spend: 30000 },
          { month: 'Jul\'25', displayMonth: 'July', displayYear: '2025', spend: 28000 },
          { month: 'Aug\'25', displayMonth: 'August', displayYear: '2025', spend: 31000 },
          { month: 'Sep\'25', displayMonth: 'September', displayYear: '2025', spend: 29500 },
          { month: 'Oct\'25', displayMonth: 'October', displayYear: '2025', spend: 28500 },
          { month: 'Nov\'25', displayMonth: 'November', displayYear: '2025', spend: 31200 },
          { month: 'Dec\'25', displayMonth: 'December', displayYear: '2025', spend: 32000 },
          { month: 'Jan\'26', displayMonth: 'January', displayYear: '2026', spend: 15000 },
        ],
      },
    };
  }

  static async getTransactions() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        transactions: [
          // February 2025
          {
            id: 'txn14',
            merchant: 'Zomato',
            category: 'Food & Dining',
            amount: -500,
            date: '2025-02-14T19:30:00Z',
            icon: '🍕',
          },
          // March 2025
          {
            id: 'txn15',
            merchant: 'H&M',
            category: 'Shopping',
            amount: -2500,
            date: '2025-03-20T16:00:00Z',
            icon: '👗',
          },
          // April 2025
          {
            id: 'txn16',
            merchant: 'BookMyShow',
            category: 'Entertainment',
            amount: -800,
            date: '2025-04-05T18:00:00Z',
            icon: '🎬',
          },
          // May 2025
          {
            id: 'txn17',
            merchant: 'Goibibo',
            category: 'Travel',
            amount: -12000,
            date: '2025-05-10T12:00:00Z',
            icon: '✈️',
          },
          // June 2025
          {
            id: 'txn18',
            merchant: 'BigBasket',
            category: 'Groceries',
            amount: -3000,
            date: '2025-06-02T10:00:00Z',
            icon: '🧺',
          },
          // July 2025
          {
            id: 'txn19',
            merchant: 'PhonePe',
            category: 'Bills',
            amount: -1500,
            date: '2025-07-07T11:00:00Z',
            icon: '💡',
          },
          // August 2025
          {
            id: 'txn20',
            merchant: 'Indian Oil',
            category: 'Fuel',
            amount: -2000,
            date: '2025-08-21T09:00:00Z',
            icon: '🚗',
          },
          // September 2025
          {
            id: 'txn21',
            merchant: 'Apollo Pharmacy',
            category: 'Health',
            amount: -500,
            date: '2025-09-13T15:00:00Z',
            icon: '💊',
          },
          // October 2025
          {
            id: 'txn11',
            merchant: 'Diwali Shopping',
            category: 'Shopping',
            amount: -5500,
            date: '2025-10-28T14:30:00Z',
            icon: '🛍️',
          },
          {
            id: 'txn12',
            merchant: 'Travel to hometown',
            category: 'Transportation',
            amount: -4200,
            date: '2025-10-25T18:45:00Z',
            icon: '✈️',
          },
          // November 2025
          {
            id: 'txn13',
            merchant: 'Apple Store',
            category: 'Electronics',
            amount: -12000,
            date: '2025-11-15T16:00:00Z',
            icon: '💻',
          },
          // December 2025
          {
            id: 'txn1',
            merchant: 'Starbucks Coffee',
            category: 'Food & Dining',
            amount: -450,
            date: '2025-12-30T14:30:00Z',
            icon: '🍔',
          },
          {
            id: 'txn2',
            merchant: 'Amazon Shopping',
            category: 'Shopping',
            amount: -3200,
            date: '2025-12-28T18:45:00Z',
            icon: '🛍️',
          },
          {
            id: 'txn3',
            merchant: 'Uber Ride',
            category: 'Transportation',
            amount: -260,
            date: '2025-12-27T09:10:00Z',
            icon: '🚗',
          },
          {
            id: 'txn4',
            merchant: 'Big Bazaar',
            category: 'Groceries',
            amount: -1850,
            date: '2025-12-26T19:30:00Z',
            icon: '🧺',
          },
          {
            id: 'txn5',
            merchant: 'Rent Payment',
            category: 'Housing',
            amount: -15000,
            date: '2025-12-25T08:00:00Z',
            icon: '🏠',
          },
          {
            id: 'txn6',
            merchant: 'Salary Credit',
            category: 'Income',
            amount: 55000,
            date: '2025-12-25T00:05:00Z',
            icon: '💼',
          },
          // January 2026
          {
            id: 'txn7',
            merchant: 'Swiggy Order',
            category: 'Food & Dining',
            amount: -780,
            date: '2026-01-24T21:15:00Z',
            icon: '🍕',
          },
          {
            id: 'txn8',
            merchant: 'Inox Movies',
            category: 'Entertainment',
            amount: -650,
            date: '2026-01-23T18:00:00Z',
            icon: '🎬',
          },
          {
            id: 'txn9',
            merchant: 'Myntra Fashion',
            category: 'Shopping',
            amount: -2100,
            date: '2026-01-22T16:40:00Z',
            icon: '👗',
          },
          {
            id: 'txn10',
            merchant: 'Electricity Bill',
            category: 'Utilities',
            amount: -2300,
            date: '2026-01-21T10:25:00Z',
            icon: '💡',
          },
        ],
      },
    };
  }

  static async getGoals() {
    await this.mockDelay();
    return {
      success: true,
      data: {
        goals: [
          {
            id: 'goal1',
            name: 'Buy a Home',
            icon: '🏠',
            targetAmount: 5000000,
            currentAmount: 2250000,
            timeline: 5,
            priority: 'high',
            monthlyAllocation: 50000,
          },
          {
            id: 'goal2',
            name: "Children's Education",
            icon: '👶',
            targetAmount: 3000000,
            currentAmount: 800000,
            timeline: 10,
            priority: 'high',
          },
        ],
      },
    };
  }
}

// ============================================================================
// COLORS & STYLES
// ============================================================================

const colors = {
  primary: '#208294',
  primaryLight: '#e8f4f6',
  success: '#22c55e',
  warning: '#f59e0b',
  danger: '#ef4444',
  bg: '#f9fafb',
  bgSecondary: '#f3f4f6',
  surface: '#ffffff',
  text: '#1f2937',
  textMuted: '#6b7280',
  border: '#e5e7eb',
  successLight: '#d1fae5',
  dangerLight: '#fee2e2',
  successDark: '#047857',
  dangerDark: '#dc2626',
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
    flexDirection: 'column',
  },
  mainContent: {
    flex: 1,
    flexDirection: 'column',
  },
  header: {
    backgroundColor: colors.primary,
    paddingTop: 12,
    paddingBottom: 12,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#fff',
  },
  hamburgerButton: {
    padding: 8,
    flexDirection: 'row',
    alignItems: 'center',
  },
  hamburgerIcon: {
    fontSize: 24,
    color: '#fff',
  },
  notificationButton: {
    padding: 8,
  },
  notificationIcon: {
    fontSize: 18,
  },
  sidebarOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  sidebarContainer: {
    width: 280,
    backgroundColor: colors.surface,
    height: '100%',
    paddingTop: 16,
    paddingHorizontal: 12,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    marginBottom: 8,
    borderRadius: 8,
  },
  sidebarItemActive: {
    backgroundColor: colors.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  sidebarIcon: {
    fontSize: 20,
    marginRight: 12,
    width: 24,
  },
  sidebarLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: colors.text,
  },
  sidebarLabelActive: {
    color: colors.primary,
    fontWeight: '600',
  },
  sidebarDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: 12,
  },
  sidebarSection: {
    marginBottom: 8,
  },
  sidebarSectionTitle: {
    fontSize: 11,
    fontWeight: '700',
    color: colors.textMuted,
    marginLeft: 12,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  content: {
    flexGrow: 1,
    padding: 16,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cardTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textMuted,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  cardValue: {
    fontSize: 28,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  cardSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
  },
  btn: {
    backgroundColor: colors.primary,
    borderRadius: 8,
    padding: 14,
    marginTop: 12,
    alignItems: 'center',
  },
  btnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  btnSecondary: {
    backgroundColor: colors.bgSecondary,
  },
  btnSecondaryText: {
    color: colors.text,
  },
  inputField: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginBottom: 16,
    fontSize: 14,
    backgroundColor: colors.surface,
    color: colors.text,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.text,
    marginBottom: 6,
  },
  onboardingHeader: {
    alignItems: 'center',
    marginBottom: 24,
  },
  onboardingTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
    marginBottom: 8,
  },
  onboardingSubtitle: {
    fontSize: 14,
    color: colors.textMuted,
  },
  alertBox: {
    backgroundColor: colors.primaryLight,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
    padding: 12,
    borderRadius: 8,
    marginBottom: 16,
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  listItemIcon: {
    fontSize: 24,
    marginRight: 12,
  },
  listItemContent: {
    flex: 1,
  },
  listItemLabel: {
    fontWeight: '600',
    color: colors.text,
    marginBottom: 2,
    fontSize: 14,
  },
  listItemValue: {
    textAlign: 'right',
    fontWeight: '600',
    color: colors.text,
    fontSize: 14,
  },
  progressBar: {
    height: 6,
    backgroundColor: colors.bgSecondary,
    borderRadius: 3,
    marginVertical: 8,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.primary,
    borderRadius: 3,
  },
  bottomTabBar: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.surface,
    height: 60,
    paddingBottom: 8,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
  },
  tabIcon: {
    fontSize: 24,
    marginBottom: 4,
  },
  tabLabel: {
    fontSize: 10,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabLabelActive: {
    color: colors.primary,
  },
  goalCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  goalsContainer: {
    flex: 1,
    flexDirection: 'column',
  },
  goalsScrollContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  screenWrapper: {
    flex: 1,
  },
  comparisonCard: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  comparisonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  comparisonLabel: {
    fontSize: 12,
    color: colors.textMuted,
    fontWeight: '500',
  },
  comparisonValue: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.text,
  },
  statusBadge: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  statusBadgeOutperform: {
    backgroundColor: colors.successLight,
  },
  statusBadgeUnderperform: {
    backgroundColor: colors.dangerLight,
  },
  statusText: {
    fontSize: 11,
    fontWeight: '600',
  },
  statusTextOutperform: {
    color: colors.successDark,
  },
  statusTextUnderperform: {
    color: colors.dangerDark,
  },
  recCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.success,
  },
  recTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.primary,
    marginBottom: 4,
  },
  recReturn: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.success,
    marginBottom: 4,
  },
  recReason: {
    fontSize: 12,
    color: colors.textMuted,
    lineHeight: 18,
  },
  modalContainer: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 20,
    paddingHorizontal: 16,
    paddingBottom: 30,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.text,
  },
  closeBtn: {
    fontSize: 28,
    color: colors.textMuted,
  },
  fundDetailCard: {
    backgroundColor: colors.primaryLight,
    borderRadius: 8,
    padding: 14,
    marginVertical: 8,
    borderLeftWidth: 4,
    borderLeftColor: colors.primary,
  },
  investmentOption: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 12,
    marginVertical: 8,
    alignItems: 'center',
  },
  investmentOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  pieChart: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
  },
  // Expense-specific tabs style
  tabHeader: {
    flexDirection: 'row',
    marginBottom: 16,
    borderBottomWidth: 2,
    borderBottomColor: colors.border,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
  },
  tabButtonActive: {
    borderBottomWidth: 2,
    borderBottomColor: colors.primary,
  },
  tabText: {
    fontSize: 13,
    fontWeight: '600',
    color: colors.textMuted,
  },
  tabTextActive: {
    color: colors.primary,
  },
});

// ============================================================================
// SIMPLE CHART COMPONENT
// ============================================================================

const SimpleBarChart = ({ data, height = 200 }) => {
  if (!data || data.length === 0) return null;

  const maxValue = Math.max(...data.flatMap(d => [d.yours, d.benchmark]));
  const barWidth = 30;

  return (
    <View
      style={{
        height,
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 10,
        overflow: 'hidden',
      }}
    >
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            height,
            paddingVertical: 20,
          }}
        >
          {data.map((item, idx) => (
            <View key={idx} style={{ marginHorizontal: 15, alignItems: 'center' }}>
              <View
                style={{
                  width: barWidth,
                  height: (item.yours / maxValue) * 120,
                  backgroundColor: colors.primary,
                  borderRadius: 4,
                  marginBottom: 4,
                }}
              />
              <View
                style={{
                  width: barWidth,
                  height: (item.benchmark / maxValue) * 120,
                  backgroundColor: colors.bgSecondary,
                  borderRadius: 4,
                  marginBottom: 8,
                }}
              />
              <Text
                style={{
                  fontSize: 11,
                  color: colors.textMuted,
                  fontWeight: '600',
                }}
              >
                {item.month}
              </Text>
            </View>
          ))}
        </View>
      </ScrollView>
      <View
        style={{
          flexDirection: 'row',
          justifyContent: 'center',
          marginTop: 8,
          paddingTop: 8,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 12 }}>
          <View
            style={{
              width: 12,
              height: 12,
              backgroundColor: colors.primary,
              borderRadius: 2,
              marginRight: 6,
            }}
          />
          <Text style={{ fontSize: 11, color: colors.text, fontWeight: '500' }}>
            Your Return
          </Text>
        </View>
        <View style={{ flexDirection: 'row', alignItems: 'center', marginHorizontal: 12 }}>
          <View
            style={{
              width: 12,
              height: 12,
              backgroundColor: colors.bgSecondary,
              borderRadius: 2,
              marginRight: 6,
            }}
          />
          <Text style={{ fontSize: 11, color: colors.text, fontWeight: '500' }}>
            Benchmark
          </Text>
        </View>
      </View>
    </View>
  );
};

// ============================================================================
// MONTHLY SPENDS BAR CHART COMPONENT
// ============================================================================

const MonthlyBarsChart = ({ data, selectedMonth, onMonthSelect, height = 200 }) => {
  if (!data || data.length === 0) return null;

  const maxSpend = Math.max(...data.map(d => d.spend));
  const barWidth = 50;

  return (
    <View
      style={{
        height: height + 60,
        backgroundColor: '#fff',
        borderRadius: 8,
        padding: 10,
        overflow: 'hidden',
      }}
    >
      <ScrollView
        horizontal={true}
        showsHorizontalScrollIndicator={false}
      >
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            height: height + 20,
            paddingVertical: 20,
            paddingHorizontal: 10,
          }}
        >
          {data.map((item, idx) => {
            const isSelected = selectedMonth === item.month;
            return (
              <TouchableOpacity
                key={idx}
                onPress={() => onMonthSelect(item.month)}
                style={{ marginHorizontal: 12, alignItems: 'center' }}
              >
                <View
                  style={{
                    width: barWidth,
                    height: (item.spend / maxSpend) * height,
                    backgroundColor: isSelected ? colors.primary : colors.bgSecondary,
                    borderRadius: 4,
                    marginBottom: 8,
                    borderWidth: isSelected ? 2 : 0,
                    borderColor: isSelected ? colors.primary : 'transparent',
                  }}
                />
                <Text
                  style={{
                    fontSize: 10,
                    fontWeight: '600',
                    color: isSelected ? colors.primary : colors.text,
                    textAlign: 'center',
                  }}
                >
                  {item.month}
                </Text>
                <Text
                  style={{
                    fontSize: 9,
                    color: colors.textMuted,
                    marginTop: 4,
                    fontWeight: '600',
                  }}
                >
                  ₹{(item.spend / 1000).toFixed(1)}K
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </ScrollView>
    </View>
  );
};

// ============================================================================
// SIMPLE PIE CHART COMPONENT
// ============================================================================

const SimplePieChart = ({ data, height = 200 }) => {
  const total = Object.values(data).reduce((a, b) => a + b, 0);
  const colors_array = ['#208294', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6'];

  let angle = 0;
  const segments = Object.entries(data).map(([key, value], idx) => {
    const percentage = (value / total) * 100;
    const segment = { key, value, percentage, color: colors_array[idx % colors_array.length] };
    angle += (percentage / 100) * 360;
    return segment;
  });

  return (
    <View style={styles.pieChart}>
      <View
        style={{
          width: 150,
          height: 150,
          borderRadius: 75,
          backgroundColor: colors.bgSecondary,
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 16,
          overflow: 'hidden',
        }}
      >
        {segments.map((seg, idx) => (
          <View
            key={idx}
            style={{
              position: 'absolute',
              width: 150,
              height: 150,
              borderRadius: 75,
              backgroundColor: seg.color,
              opacity: 0.3,
              borderWidth: 2,
              borderColor: seg.color,
            }}
          />
        ))}
        <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>Assets</Text>
      </View>
      <View>
        {segments.map((seg, idx) => (
          <View key={idx} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
            <View
              style={{
                width: 12,
                height: 12,
                backgroundColor: seg.color,
                borderRadius: 2,
                marginRight: 8,
              }}
            />
            <Text style={{ fontSize: 12, color: colors.text, fontWeight: '600', flex: 1 }}>
              {seg.key.charAt(0).toUpperCase() + seg.key.slice(1)}
            </Text>
            <Text style={{ fontSize: 12, fontWeight: '700', color: colors.primary }}>
              {seg.percentage.toFixed(1)}%
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
};

// ============================================================================
// MAIN APP COMPONENT
// ============================================================================

export default function FinFlowApp() {
  const [currentScreen, setCurrentScreen] = useState('welcome');
  const [activeTab, setActiveTab] = useState('home');
  const [loading, setLoading] = useState(false);
  const [user, setUser] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    name: 'vaibhav',
    email: 'guptavaibhav.05086',
    phone: '8884615431',
    password: '12345',
  });
  const [profileForm, setProfileForm] = useState({
    pan: 'auygg6891r',
    dob: '06-06-2005',
    annualIncome: '123455',
  });
  const [selectedGoals, setSelectedGoals] = useState([]);
  const [portfolioData, setPortfolioData] = useState(null);
  const [holdingsData, setHoldingsData] = useState(null);
  const [expenseData, setExpenseData] = useState(null);
  const [transactionsData, setTransactionsData] = useState(null);
  const [diagnosticData, setDiagnosticData] = useState(null);
  const [goalsData, setGoalsData] = useState(null);
  const [comparisonData, setComparisonData] = useState(null);
  const [selectedComparison, setSelectedComparison] = useState(null);
  const [comparisonModalVisible, setComparisonModalVisible] = useState(false);
  const [selectedFund, setSelectedFund] = useState(null);
  const [fundDetailModalVisible, setFundDetailModalVisible] = useState(false);
  const [investmentType, setInvestmentType] = useState('sip');
  const [investmentAmount, setInvestmentAmount] = useState('');
  // NEW: Transaction details tab state
  const [transactionDetailsTab, setTransactionDetailsTab] = useState('transactions');
  // NEW: Monthly spends and filter state
  const [monthlySpendsData, setMonthlySpendsData] = useState(null);
  const [selectedMonthFilter, setSelectedMonthFilter] = useState(null);

  useEffect(() => {
    if (
      currentScreen === 'authenticated' &&
      activeTab === 'portfolio' &&
      !portfolioData
    ) {
      loadPortfolioData();
    }
  }, [activeTab, currentScreen]);

  useEffect(() => {
    if (
      currentScreen === 'authenticated' &&
      activeTab === 'expenses' &&
      !expenseData
    ) {
      loadExpenseData();
      loadMonthlySpendsData();
    }
  }, [activeTab, currentScreen]);

  const loadMonthlySpendsData = async () => {
    try {
      const response = await APIService.getMonthlySpendsHistory();
      if (response.success) {
        setMonthlySpendsData(response.data.monthlySpendsData);
        // Auto-select current month
        const currentMonthData = response.data.monthlySpendsData[response.data.monthlySpendsData.length - 1];
        setSelectedMonthFilter(currentMonthData.month);
      }
    } catch (error) {
      console.error('Error loading monthly spends:', error);
    }
  };

  useEffect(() => {
    if (
      currentScreen === 'authenticated' &&
      activeTab === 'insights' &&
      !diagnosticData
    ) {
      loadDiagnosticData();
    }
  }, [activeTab, currentScreen]);

  useEffect(() => {
    if (
      currentScreen === 'authenticated' &&
      activeTab === 'goals' &&
      !goalsData
    ) {
      loadGoalsData();
    }
  }, [activeTab, currentScreen]);

  const handleLogin = async () => {
    setLoading(true);
    try {
      const response = await APIService.login(loginForm.email, loginForm.password);
      if (response.success) {
        setUser(response.data.user);
        setCurrentScreen('authenticated');
        setActiveTab('home');
        Alert.alert('Success', `Welcome ${response.data.user.name}! 🎉`);
      }
    } catch (error) {
      Alert.alert('Login Failed', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSignup = async () => {
    setLoading(true);
    try {
      const response = await APIService.signup(
        signupForm.name,
        signupForm.email,
        signupForm.phone,
        signupForm.password
      );
      if (response.success) {
        Alert.alert(
          'Success',
          'Account created! Please verify OTP sent to your phone.'
        );
        setCurrentScreen('verify-otp');
      }
    } catch (error) {
      Alert.alert('Signup Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setCurrentScreen('welcome');
    setActiveTab('home');
    setSidebarOpen(false);
    setLoginForm({ email: '', password: '' });
    setSignupForm({ name: '', email: '', phone: '', password: '' });
    setProfileForm({ pan: '', dob: '', annualIncome: '' });
    setSelectedGoals([]);
    setPortfolioData(null);
    setHoldingsData(null);
    setExpenseData(null);
    setTransactionsData(null);
    setDiagnosticData(null);
    setGoalsData(null);
    setComparisonData(null);
    Alert.alert('Logged Out', 'See you soon! 👋');
  };

  const loadPortfolioData = async () => {
    setLoading(true);
    try {
      const overview = await APIService.getPortfolioOverview();
      const holdings = await APIService.getHoldings();
      const comparison = await APIService.getPortfolioComparison();
      setPortfolioData(overview.data);
      setHoldingsData(holdings.data);
      setComparisonData(comparison.data);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadExpenseData = async () => {
    setLoading(true);
    try {
      const overview = await APIService.getExpenseOverview();
      const transactions = await APIService.getTransactions();
      setExpenseData(overview.data);
      setTransactionsData(transactions.data);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadDiagnosticData = async () => {
    setLoading(true);
    try {
      const diagnostic = await APIService.getDiagnosticReport();
      setDiagnosticData(diagnostic.data);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadGoalsData = async () => {
    setLoading(true);
    try {
      const goals = await APIService.getGoals();
      setGoalsData(goals.data);
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };

  const renderWelcomeScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={{ fontSize: 64, marginBottom: 24 }}>💰</Text>
        <Text style={styles.onboardingTitle}>FinFlow</Text>
        <Text style={styles.onboardingSubtitle}>Get a 360° view of your money</Text>
      </View>
      <View style={{ marginVertical: 20 }}>
        <Text style={{ fontSize: 14, color: colors.textMuted, lineHeight: 22 }}>
          📊 Portfolio Management • 💰 Expense Tracking • 💡 Smart Insights • 🎯
          Goal Planning
        </Text>
      </View>
      <TouchableOpacity
        style={styles.btn}
        onPress={() => setCurrentScreen('signup')}
        disabled={loading}
      >
        <Text style={styles.btnText}>Get Started</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => setCurrentScreen('login')}
      >
        <Text style={[styles.btnText, styles.btnSecondaryText]}>
          Already have an account? Login
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderLoginScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={styles.onboardingTitle}>Welcome Back</Text>
        <Text style={styles.onboardingSubtitle}>Sign in to your FinFlow account</Text>
      </View>
      <View>
        <Text style={styles.inputLabel}>Email or Phone Number</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Enter email or phone"
          value={loginForm.email}
          onChangeText={text => setLoginForm({ ...loginForm, email: text })}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.inputLabel}>Password</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Enter password"
          secureTextEntry
          value={loginForm.password}
          onChangeText={text => setLoginForm({ ...loginForm, password: text })}
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={handleLogin}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Sign In</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setCurrentScreen('forgot-password')}
          style={{ marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: colors.primary, fontWeight: '600' }}>
            Forgot password?
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setCurrentScreen('signup')}
          style={{ marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: colors.text }}>
            Don't have an account?{' '}
            <Text style={{ color: colors.primary, fontWeight: '600' }}>Sign up</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderSignupScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={styles.onboardingTitle}>Create Account</Text>
        <Text style={styles.onboardingSubtitle}>Join FinFlow and take control</Text>
      </View>
      <View>
        <Text style={styles.inputLabel}>Full Name</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Enter your full name"
          value={signupForm.name}
          onChangeText={text => setSignupForm({ ...signupForm, name: text })}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.inputLabel}>Email Address</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Enter your email"
          keyboardType="email-address"
          value={signupForm.email}
          onChangeText={text => setSignupForm({ ...signupForm, email: text })}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.inputLabel}>Phone Number</Text>
        <TextInput
          style={styles.inputField}
          placeholder="91-XXXXXXXXXX"
          keyboardType="phone-pad"
          value={signupForm.phone}
          onChangeText={text => setSignupForm({ ...signupForm, phone: text })}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.inputLabel}>Password</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Min 8 characters"
          secureTextEntry
          value={signupForm.password}
          onChangeText={text => setSignupForm({ ...signupForm, password: text })}
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={handleSignup}
          disabled={loading}
        >
          {loading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.btnText}>Continue</Text>
          )}
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setCurrentScreen('login')}
          style={{ marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: colors.text }}>
            Already have an account?{' '}
            <Text style={{ color: colors.primary, fontWeight: '600' }}>Login</Text>
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderVerifyOTPScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>📱</Text>
        <Text style={styles.onboardingTitle}>Verify Your Phone</Text>
        <Text style={styles.onboardingSubtitle}>
          Enter the 6-digit OTP sent to {signupForm.phone}
        </Text>
      </View>
      <View>
        <Text style={styles.inputLabel}>OTP</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Enter 6-digit OTP"
          keyboardType="numeric"
          maxLength={6}
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            Alert.alert('Success', 'Phone verified!');
            setCurrentScreen('profile-setup');
          }}
        >
          <Text style={styles.btnText}>Verify OTP</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setCurrentScreen('signup')}
          style={{ marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: colors.primary, fontWeight: '600' }}>
            Change phone number?
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderProfileSetupScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>👤</Text>
        <Text style={styles.onboardingTitle}>Complete Your Profile</Text>
        <Text style={styles.onboardingSubtitle}>
          Help us personalize your experience
        </Text>
      </View>
      <View>
        <Text style={styles.inputLabel}>PAN Number</Text>
        <TextInput
          style={styles.inputField}
          placeholder="XXXXXXXXXXXXXXX"
          maxLength={10}
          value={profileForm.pan}
          onChangeText={text => setProfileForm({ ...profileForm, pan: text })}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.inputLabel}>Date of Birth</Text>
        <TextInput
          style={styles.inputField}
          placeholder="DD-MM-YYYY"
          value={profileForm.dob}
          onChangeText={text => setProfileForm({ ...profileForm, dob: text })}
          placeholderTextColor={colors.textMuted}
        />
        <Text style={styles.inputLabel}>Annual Income</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Amount"
          keyboardType="numeric"
          value={profileForm.annualIncome}
          onChangeText={text =>
            setProfileForm({ ...profileForm, annualIncome: text })
          }
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={() => setCurrentScreen('goals-setup')}
        >
          <Text style={styles.btnText}>Continue to Goals</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderGoalsSetupScreen = () => (
    <View style={styles.goalsContainer}>
      <ScrollView contentContainerStyle={styles.goalsScrollContent}>
        <View style={styles.onboardingHeader}>
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🎯</Text>
          <Text style={styles.onboardingTitle}>Your Financial Goals</Text>
          <Text style={styles.onboardingSubtitle}>
            Select goals that matter to you
          </Text>
        </View>
        <View>
          {[
            {
              icon: '🏠',
              title: 'Buy a Home',
              desc: 'Save for your dream house',
              id: 'home',
            },
            {
              icon: '👶',
              title: "Children's Education",
              desc: 'Fund their future education',
              id: 'education',
            },
            {
              icon: '🏖️',
              title: 'Dream Vacation',
              desc: 'Plan that trip around the world',
              id: 'vacation',
            },
            {
              icon: '🏥',
              title: 'Emergency Fund',
              desc: 'Build financial security',
              id: 'emergency',
            },
            {
              icon: '🚗',
              title: 'Buy a Car',
              desc: 'Get your dream vehicle',
              id: 'car',
            },
            {
              icon: '💍',
              title: 'Wedding',
              desc: 'Plan your special day',
              id: 'wedding',
            },
          ].map(goal => (
            <TouchableOpacity
              key={goal.id}
              style={[
                styles.goalCard,
                selectedGoals.includes(goal.id) && {
                  backgroundColor: colors.primary,
                  borderColor: colors.primary,
                },
              ]}
              onPress={() => {
                if (selectedGoals.includes(goal.id)) {
                  setSelectedGoals(selectedGoals.filter(g => g !== goal.id));
                } else {
                  setSelectedGoals([...selectedGoals, goal.id]);
                }
              }}
            >
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flex: 1,
                  }}
                >
                  <Text style={{ fontSize: 24, marginRight: 12 }}>
                    {goal.icon}
                  </Text>
                  <View style={{ flex: 1 }}>
                    <Text
                      style={{
                        fontWeight: '600',
                        marginBottom: 4,
                        fontSize: 15,
                        color: selectedGoals.includes(goal.id)
                          ? '#fff'
                          : colors.text,
                        flexWrap: 'wrap',
                      }}
                    >
                      {goal.title}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: selectedGoals.includes(goal.id)
                          ? 'rgba(255,255,255,0.8)'
                          : colors.textMuted,
                      }}
                    >
                      {goal.desc}
                    </Text>
                  </View>
                </View>
                {selectedGoals.includes(goal.id) && (
                  <Text
                    style={{
                      fontSize: 18,
                      position: 'absolute',
                      right: 16,
                      top: 16,
                      color: '#fff',
                    }}
                  >
                    ✓
                  </Text>
                )}
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
      <View
        style={{
          padding: 16,
          paddingBottom: 24,
          backgroundColor: colors.bg,
        }}
      >
        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            if (selectedGoals.length === 0) {
              Alert.alert('Select Goals', 'Please select at least one goal');
              return;
            }
            setCurrentScreen('risk-assessment');
          }}
        >
          <Text style={styles.btnText}>Continue to Risk Profile</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderRiskAssessmentScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>📊</Text>
        <Text style={styles.onboardingTitle}>Your Risk Profile</Text>
        <Text style={styles.onboardingSubtitle}>
          Help us understand your investment style
        </Text>
      </View>
      <View>
        <Text style={styles.cardTitle}>Question 1 of 5</Text>
        <Text
          style={{
            fontWeight: '600',
            marginBottom: 16,
            color: colors.text,
            fontSize: 15,
          }}
        >
          How would you react if your portfolio fell 20%?
        </Text>
        {[
          { emoji: '🔴', text: 'Sell immediately', risk: 'Conservative' },
          { emoji: '🟡', text: 'Hold and monitor', risk: 'Moderate' },
          { emoji: '🟢', text: 'Continue investing', risk: 'Aggressive' },
        ].map((option, idx) => (
          <TouchableOpacity
            key={idx}
            style={[styles.btn, styles.btnSecondary]}
            onPress={() => {
              const newUser = {
                ...signupForm,
                name: signupForm.name || 'New User',
                riskProfile: option.risk,
                email: signupForm.email,
                phone: signupForm.phone,
                selectedGoals: selectedGoals,
              };
              setUser(newUser);
              setCurrentScreen('authenticated');
              setActiveTab('home');
              Alert.alert(
                'Profile Complete',
                `🎉 Welcome! You're a ${option.risk} investor.\n\nYour profile has been set up successfully!`
              );
            }}
          >
            <Text style={[styles.btnText, styles.btnSecondaryText]}>
              {option.emoji} {option.text}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </ScrollView>
  );

  const renderForgotPasswordScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.onboardingHeader}>
        <Text style={{ fontSize: 48, marginBottom: 16 }}>🔐</Text>
        <Text style={styles.onboardingTitle}>Reset Password</Text>
        <Text style={styles.onboardingSubtitle}>Enter your email to reset</Text>
      </View>
      <View>
        <Text style={styles.inputLabel}>Email Address</Text>
        <TextInput
          style={styles.inputField}
          placeholder="Enter your email"
          keyboardType="email-address"
          placeholderTextColor={colors.textMuted}
        />
        <TouchableOpacity
          style={styles.btn}
          onPress={() => {
            Alert.alert('Success', 'Reset link sent to your email');
            setCurrentScreen('login');
          }}
        >
          <Text style={styles.btnText}>Send Reset Link</Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setCurrentScreen('login')}
          style={{ marginTop: 16, alignItems: 'center' }}
        >
          <Text style={{ color: colors.primary, fontWeight: '600' }}>
            Back to Login
          </Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );

  const renderHomeScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Welcome Back!</Text>
        <Text style={styles.cardValue}>{user?.name}</Text>
        <Text style={styles.cardSubtitle}>
          Risk Profile: {user?.riskProfile || 'Moderate'}
        </Text>
      </View>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Total Net Worth</Text>
        <Text style={styles.cardValue}>₹52.5L</Text>
        <Text style={styles.cardSubtitle}>↑ 8.2% from last month</Text>
      </View>
      {portfolioData && (
        <>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Total Expenses (Yearly)</Text>
            <Text style={styles.cardValue}>
              ₹{(portfolioData.yearlyExpenses / 100000).toFixed(2)}L
            </Text>
            <Text style={styles.cardSubtitle}>Annual spending overview</Text>
          </View>
          <View style={styles.card}>
            <SimplePieChart data={portfolioData.assetAllocation} />
          </View>
        </>
      )}
      <View style={styles.alertBox}>
        <Text style={{ fontSize: 13, color: colors.text }}>
          ⚠️ Portfolio needs rebalancing - Equity at 70% (target: 50%)
        </Text>
      </View>
      <TouchableOpacity
        style={styles.btn}
        onPress={() => setActiveTab('portfolio')}
      >
        <Text style={styles.btnText}>📊 View Portfolio</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => setActiveTab('expenses')}
      >
        <Text style={[styles.btnText, styles.btnSecondaryText]}>
          💰 Track Expenses
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => setActiveTab('insights')}
      >
        <Text style={[styles.btnText, styles.btnSecondaryText]}>
          💡 Smart Insights
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={[styles.btn, styles.btnSecondary]}
        onPress={() => setActiveTab('goals')}
      >
        <Text style={[styles.btnText, styles.btnSecondaryText]}>
          🎯 Financial Goals
        </Text>
      </TouchableOpacity>
    </ScrollView>
  );

  const renderPortfolioScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      {loading ? (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 12, color: colors.textMuted }}>
            Loading portfolio...
          </Text>
        </View>
      ) : portfolioData ? (
        <View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Total Net Worth</Text>
            <Text style={styles.cardValue}>
              ₹{(portfolioData.netWorth / 100000).toFixed(1)}L
            </Text>
            <Text style={styles.cardSubtitle}>
              Investments: ₹{(portfolioData.totalInvestments / 100000).toFixed(1)}L
            </Text>
          </View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Asset Allocation</Text>
            {Object.entries(portfolioData.assetAllocation).map(([key, value]) => (
              <View key={key} style={{ marginBottom: 12 }}>
                <View
                  style={{
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    marginBottom: 4,
                  }}
                >
                  <Text
                    style={{
                      fontWeight: '600',
                      color: colors.text,
                      textTransform: 'capitalize',
                    }}
                  >
                    {key}
                  </Text>
                  <Text
                    style={{
                      fontWeight: '700',
                      color: colors.primary,
                    }}
                  >
                    {value}%
                  </Text>
                </View>
                <View style={styles.progressBar}>
                  <View
                    style={[styles.progressFill, { width: `${value}%` }]}
                  />
                </View>
              </View>
            ))}
          </View>
          {holdingsData && (
            <>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  marginBottom: 12,
                }}
              >
                Mutual Funds
              </Text>
              {holdingsData.mutualFunds.map(fund => (
                <TouchableOpacity
                  key={fund.id}
                  onPress={() => {
                    const fundComparison =
                      comparisonData?.mutualFunds?.find(f => f.id === fund.id);
                    setSelectedComparison(fundComparison);
                    setComparisonModalVisible(true);
                  }}
                >
                  <View style={styles.comparisonCard}>
                    <View style={styles.comparisonRow}>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '600',
                          color: colors.text,
                          flex: 1,
                        }}
                      >
                        {fund.name}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          fund.status === 'outperform'
                            ? styles.statusBadgeOutperform
                            : styles.statusBadgeUnderperform,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            fund.status === 'outperform'
                              ? styles.statusTextOutperform
                              : styles.statusTextUnderperform,
                          ]}
                        >
                          {fund.status === 'outperform'
                            ? '✓ Outperform'
                            : '✗ Underperform'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.comparisonRow}>
                      <Text style={styles.comparisonLabel}>Your Return:</Text>
                      <Text
                        style={[
                          styles.comparisonValue,
                          { color: colors.success },
                        ]}
                      >
                        {fund.returnPercent}%
                      </Text>
                    </View>

                    <View style={styles.comparisonRow}>
                      <Text style={styles.comparisonLabel}>
                        Benchmark Return:
                      </Text>
                      <Text style={styles.comparisonValue}>
                        {fund.benchmarkReturn}%
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.comparisonRow,
                        {
                          backgroundColor:
                            fund.status === 'outperform'
                              ? colors.successLight
                              : colors.dangerLight,
                          padding: 8,
                          borderRadius: 6,
                          marginTop: 8,
                        },
                      ]}
                    >
                      <Text style={styles.comparisonLabel}>Difference:</Text>
                      <Text
                        style={[
                          styles.comparisonValue,
                          {
                            color:
                              fund.status === 'outperform'
                                ? colors.successDark
                                : colors.dangerDark,
                          },
                        ]}
                      >
                        {fund.outperformance > 0 ? '+' : ''}
                        {fund.outperformance}%
                      </Text>
                    </View>

                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.primary,
                        marginTop: 12,
                        textDecorationLine: 'underline',
                        fontWeight: '600',
                      }}
                    >
                      Tap to see detailed comparison →
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}

              <Text
                style={{
                  fontSize: 16,
                  fontWeight: '700',
                  marginBottom: 12,
                  marginTop: 20,
                }}
              >
                Equities vs Benchmark
              </Text>
              {holdingsData.stocks.map(stock => (
                <TouchableOpacity
                  key={stock.id}
                  onPress={() => {
                    const stockComparison = comparisonData?.equities?.find(
                      e => e.id === stock.id
                    );
                    setSelectedComparison(stockComparison);
                    setComparisonModalVisible(true);
                  }}
                >
                  <View style={styles.comparisonCard}>
                    <View style={styles.comparisonRow}>
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: '600',
                          color: colors.text,
                          flex: 1,
                        }}
                      >
                        {stock.name}
                      </Text>
                      <View
                        style={[
                          styles.statusBadge,
                          stock.status === 'outperform'
                            ? styles.statusBadgeOutperform
                            : styles.statusBadgeUnderperform,
                        ]}
                      >
                        <Text
                          style={[
                            styles.statusText,
                            stock.status === 'outperform'
                              ? styles.statusTextOutperform
                              : styles.statusTextUnderperform,
                          ]}
                        >
                          {stock.status === 'outperform'
                            ? '✓ Outperform'
                            : '✗ Underperform'}
                        </Text>
                      </View>
                    </View>

                    <View style={styles.comparisonRow}>
                      <Text style={styles.comparisonLabel}>Your Return:</Text>
                      <Text
                        style={[
                          styles.comparisonValue,
                          {
                            color:
                              stock.status === 'outperform'
                                ? colors.success
                                : colors.danger,
                          },
                        ]}
                      >
                        {stock.return}%
                      </Text>
                    </View>

                    <View style={styles.comparisonRow}>
                      <Text style={styles.comparisonLabel}>
                        Benchmark (Nifty 50):
                      </Text>
                      <Text style={styles.comparisonValue}>
                        {stock.benchmarkReturn}%
                      </Text>
                    </View>

                    <View
                      style={[
                        styles.comparisonRow,
                        {
                          backgroundColor:
                            stock.status === 'outperform'
                              ? colors.successLight
                              : colors.dangerLight,
                          padding: 8,
                          borderRadius: 6,
                          marginTop: 8,
                        },
                      ]}
                    >
                      <Text style={styles.comparisonLabel}>Difference:</Text>
                      <Text
                        style={[
                          styles.comparisonValue,
                          {
                            color:
                              stock.status === 'outperform'
                                ? colors.successDark
                                : colors.dangerDark,
                          },
                        ]}
                      >
                        {stock.outperformance > 0 ? '+' : ''}
                        {stock.outperformance}%
                      </Text>
                    </View>

                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.primary,
                        marginTop: 12,
                        textDecorationLine: 'underline',
                        fontWeight: '600',
                      }}
                    >
                      Tap to see detailed comparison →
                    </Text>
                  </View>
                </TouchableOpacity>
              ))}
            </>
          )}
        </View>
      ) : (
        <Text style={{ textAlign: 'center', marginTop: 40 }}>
          No data loaded
        </Text>
      )}
    </ScrollView>
  );

  const renderComparisonModal = () => (
    <Modal
      visible={comparisonModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setComparisonModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <ScrollView>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedComparison?.name}</Text>
              <TouchableOpacity
                onPress={() => setComparisonModalVisible(false)}
              >
                <Text style={styles.closeBtn}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.primary,
                  marginBottom: 8,
                  textTransform: 'uppercase',
                }}
              >
                Analysis
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.text,
                  lineHeight: 20,
                }}
              >
                {selectedComparison?.description}
              </Text>
            </View>

            <View style={styles.card}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.primary,
                  marginBottom: 8,
                  textTransform: 'uppercase',
                }}
              >
                Performance Comparison
              </Text>

              <View style={styles.comparisonRow}>
                <Text style={styles.comparisonLabel}>Your Return:</Text>
                <Text
                  style={[styles.comparisonValue, { color: colors.success }]}
                >
                  {selectedComparison?.yourReturn}%
                </Text>
              </View>

              <View style={styles.comparisonRow}>
                <Text style={styles.comparisonLabel}>Benchmark Return:</Text>
                <Text style={styles.comparisonValue}>
                  {selectedComparison?.benchmarkReturn}%
                </Text>
              </View>

              <View
                style={[
                  styles.comparisonRow,
                  {
                    backgroundColor:
                      selectedComparison?.difference > 0
                        ? colors.successLight
                        : colors.dangerLight,
                    padding: 10,
                    borderRadius: 6,
                    marginTop: 8,
                  },
                ]}
              >
                <Text style={styles.comparisonLabel}>Outperformance:</Text>
                <Text
                  style={[
                    styles.comparisonValue,
                    {
                      color:
                        selectedComparison?.difference > 0
                          ? colors.successDark
                          : colors.dangerDark,
                    },
                  ]}
                >
                  {selectedComparison?.difference > 0 ? '+' : ''}
                  {selectedComparison?.difference}%
                </Text>
              </View>
            </View>

            {selectedComparison?.chartData && (
              <View style={styles.card}>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: colors.primary,
                    marginBottom: 8,
                    textTransform: 'uppercase',
                  }}
                >
                  Performance Trend
                </Text>
                <SimpleBarChart
                  data={selectedComparison.chartData}
                  height={220}
                />
              </View>
            )}

            {selectedComparison?.recommendations &&
              selectedComparison.recommendations.length > 0 && (
                <View style={styles.card}>
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: '600',
                      color: colors.primary,
                      marginBottom: 12,
                      textTransform: 'uppercase',
                    }}
                  >
                    💡 Better Performing Alternatives
                  </Text>
                  {selectedComparison.recommendations.map(rec => (
                    <TouchableOpacity
                      key={rec.id}
                      onPress={() => {
                        setSelectedFund(rec);
                        setFundDetailModalVisible(true);
                      }}
                    >
                      <View style={styles.recCard}>
                        <Text style={styles.recTitle}>{rec.name}</Text>
                        <Text style={styles.recReturn}>{rec.return}%</Text>
                        <Text style={styles.recReason}>{rec.reason}</Text>
                        <Text
                          style={{
                            fontSize: 12,
                            color: colors.primary,
                            marginTop: 8,
                            fontWeight: '600',
                          }}
                        >
                          View Details →
                        </Text>
                      </View>
                    </TouchableOpacity>
                  ))}
                </View>
              )}

            <View style={{ height: 20 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const renderFundDetailModal = () => (
    <Modal
      visible={fundDetailModalVisible}
      animationType="slide"
      transparent={true}
      onRequestClose={() => setFundDetailModalVisible(false)}
    >
      <View style={styles.modalContainer}>
        <View style={styles.modalContent}>
          <ScrollView>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{selectedFund?.name}</Text>
              <TouchableOpacity
                onPress={() => setFundDetailModalVisible(false)}
              >
                <Text style={styles.closeBtn}>×</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.card}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.primary,
                  marginBottom: 8,
                  textTransform: 'uppercase',
                }}
              >
                Fund Description
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  color: colors.text,
                  lineHeight: 20,
                }}
              >
                {selectedFund?.details?.description}
              </Text>
            </View>

            <View style={styles.card}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.primary,
                  marginBottom: 12,
                  textTransform: 'uppercase',
                }}
              >
                Fund Details
              </Text>
              <View style={{ marginBottom: 10 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    marginBottom: 4,
                  }}
                >
                  Expected Return
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '700',
                    color: colors.success,
                  }}
                >
                  {selectedFund?.return}%
                </Text>
              </View>
              <View style={{ marginBottom: 10 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    marginBottom: 4,
                  }}
                >
                  Expense Ratio
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '700',
                    color: colors.primary,
                  }}
                >
                  {selectedFund?.details?.expenseRatio}
                </Text>
              </View>
              <View style={{ marginBottom: 10 }}>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    marginBottom: 4,
                  }}
                >
                  Minimum Investment
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '700',
                    color: colors.text,
                  }}
                >
                  ₹{selectedFund?.details?.minimumInvestment}
                </Text>
              </View>
              <View>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    marginBottom: 4,
                  }}
                >
                  Risk Level
                </Text>
                <Text
                  style={{
                    fontSize: 16,
                    fontWeight: '700',
                    color: colors.warning,
                  }}
                >
                  {selectedFund?.details?.riskLevel}
                </Text>
              </View>
            </View>

            <View style={styles.card}>
              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.primary,
                  marginBottom: 12,
                  textTransform: 'uppercase',
                }}
              >
                Investment Type
              </Text>

              <TouchableOpacity
                style={[
                  styles.investmentOption,
                  investmentType === 'sip' && styles.investmentOptionActive,
                ]}
                onPress={() => setInvestmentType('sip')}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: colors.primary,
                  }}
                >
                  📅 SIP (Systematic Investment Plan)
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    marginTop: 4,
                  }}
                >
                  Monthly automatic investment
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.investmentOption,
                  investmentType === 'lumpsum' &&
                    styles.investmentOptionActive,
                ]}
                onPress={() => setInvestmentType('lumpsum')}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: colors.primary,
                  }}
                >
                  💰 Lumpsum
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    color: colors.textMuted,
                    marginTop: 4,
                  }}
                >
                  One-time investment
                </Text>
              </TouchableOpacity>

              <Text
                style={{
                  fontSize: 12,
                  fontWeight: '600',
                  color: colors.text,
                  marginTop: 16,
                  marginBottom: 8,
                }}
              >
                {investmentType === 'sip'
                  ? 'Monthly Amount'
                  : 'Investment Amount'}{' '}
                (₹)
              </Text>
              <TextInput
                style={styles.inputField}
                placeholder={
                  investmentType === 'sip'
                    ? 'Enter monthly amount'
                    : 'Enter investment amount'
                }
                keyboardType="numeric"
                value={investmentAmount}
                onChangeText={setInvestmentAmount}
                placeholderTextColor={colors.textMuted}
              />

              <TouchableOpacity
                style={styles.btn}
                onPress={() => {
                  if (!investmentAmount) {
                    Alert.alert(
                      'Required',
                      'Please enter an investment amount'
                    );
                    return;
                  }
                  Alert.alert(
                    'Success',
                    `₹${investmentAmount} ${
                      investmentType === 'sip' ? 'monthly' : ''
                    } investment initiated for ${selectedFund?.name}`
                  );
                  setFundDetailModalVisible(false);
                  setInvestmentAmount('');
                }}
              >
                <Text style={styles.btnText}>
                  {investmentType === 'sip' ? 'Start SIP' : 'Invest Now'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={{ height: 20 }} />
          </ScrollView>
        </View>
      </View>
    </Modal>
  );

  const monthNames = [
    'January',
    'February',
    'March',
    'April',
    'May',
    'June',
    'July',
    'August',
    'September',
    'October',
    'November',
    'December',
  ];

  const getCurrentMonth = () => {
    const now = new Date();
    return monthNames[now.getMonth()];
  };

  // EXPENSE SCREEN - With CAROUSEL for recent transactions and filter
  const renderExpenseScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      {loading ? (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 12, color: colors.textMuted }}>
            Loading expenses...
          </Text>
        </View>
      ) : expenseData ? (
        <View>
          <View style={styles.card}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <View>
                <Text style={styles.cardTitle}>Current Month</Text>
                <Text style={{ fontSize: 18, fontWeight: '700', color: colors.text }}>
                  {getCurrentMonth()}
                </Text>
              </View>
            </View>

            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                marginBottom: 12,
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.cardTitle}>Spends</Text>
                <Text style={{ fontSize: 20, fontWeight: '700', color: colors.text }}>
                  ₹{expenseData.monthlyTotal}
                </Text>
              </View>
              <View style={{ flex: 1, alignItems: 'flex-end' }}>
                <Text style={styles.cardTitle}>Income (Last Month)</Text>
                <Text
                  style={{
                    fontSize: 20,
                    fontWeight: '700',
                    color: colors.success,
                  }}
                >
                  ₹{(expenseData.monthlyBudget * 1.5).toFixed(0)}
                </Text>
              </View>
            </View>
          </View>

          {/* ===== CAROUSEL: RECENT TRANSACTIONS ===== */}
          {transactionsData && (
            <>
              <Text style={{ fontSize: 14, fontWeight: '700', marginBottom: 12 }}>
                Recent Transactions
              </Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                style={{ marginBottom: 16 }}
                contentContainerStyle={{ paddingHorizontal: 0 }}
              >
                {transactionsData.transactions.slice(0, 10).map((txn, idx) => (
                  <View
                    key={txn.id}
                    style={{
                      width: width * 0.42,
                      backgroundColor: colors.surface,
                      borderRadius: 12,
                      padding: 12,
                      marginRight: idx < transactionsData.transactions.length - 1 ? 12 : 0,
                      borderWidth: 1,
                      borderColor: colors.border,
                    }}
                  >
                    <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
                      <Text style={{ fontSize: 20, marginRight: 8 }}>{txn.icon}</Text>
                      <Text
                        style={{
                          flex: 1,
                          fontWeight: '600',
                          color: colors.text,
                          fontSize: 12,
                        }}
                        numberOfLines={1}
                      >
                        {txn.merchant.length > 14
                          ? txn.merchant.substring(0, 13) + '...'
                          : txn.merchant}
                      </Text>
                    </View>
                    <Text style={{ fontSize: 11, color: colors.textMuted, marginBottom: 8 }}>
                      {new Date(txn.date).toLocaleDateString('en-US', {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </Text>
                    <Text
                      style={{
                        fontSize: 14,
                        fontWeight: '700',
                        color: txn.amount > 0 ? colors.success : colors.danger,
                      }}
                    >
                      {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
                    </Text>
                  </View>
                ))}
                
                {/* See All Card */}
                <View
                  style={{
                    width: width * 0.42,
                    backgroundColor: colors.primaryLight,
                    borderRadius: 12,
                    padding: 12,
                    borderWidth: 1,
                    borderColor: colors.border,
                    justifyContent: 'center',
                    alignItems: 'center',
                  }}
                >
                  <TouchableOpacity
                    onPress={() => {
                      setTransactionDetailsTab('transactions');
                      setCurrentScreen('transactions-details');
                    }}
                    style={{ justifyContent: 'center', alignItems: 'center' }}
                  >
                    <Text style={{ fontSize: 28, marginBottom: 8 }}>👁️</Text>
                    <Text
                      style={{
                        fontSize: 12,
                        fontWeight: '600',
                        color: colors.primary,
                        textAlign: 'center',
                      }}
                    >
                      See All
                    </Text>
                    <Text style={{ fontSize: 16, color: colors.primary, marginTop: 4 }}>
                      →
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </>
          )}

          <View style={styles.card}>
            <Text style={styles.cardTitle}>Monthly Spending</Text>
            <Text style={styles.cardValue}>₹{expenseData.monthlyTotal}</Text>
            <Text style={styles.cardSubtitle}>
              Budget: ₹{expenseData.monthlyBudget} | Used:{' '}
              {expenseData.budgetUsed}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${expenseData.budgetUsed}%`,
                  backgroundColor:
                    expenseData.budgetUsed > 80 ? colors.danger : colors.success,
                },
              ]}
            />
          </View>
          <Text
            style={{ fontSize: 14, fontWeight: '700', marginBottom: 12 }}
          >
            Spending by Category
          </Text>
          {expenseData.categories.map(cat => (
            <View key={cat.id} style={styles.listItem}>
              <Text style={styles.listItemIcon}>{cat.icon}</Text>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemLabel}>{cat.name}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>
                  ₹{cat.spent} of ₹{cat.budget}
                </Text>
              </View>
              <Text
                style={[
                  styles.listItemValue,
                  {
                    color:
                      cat.percentageUsed > 80 ? colors.danger : colors.success,
                  },
                ]}
              >
                {Math.round(cat.percentageUsed)}%
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={{ textAlign: 'center', marginTop: 40 }}>
          No data loaded
        </Text>
      )}
    </ScrollView>
  );

  // UPDATED: Expense details screen with fixed back button
  const renderExpenseDetailsScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>{getCurrentMonth()} Details</Text>
        <Text
          style={{
            fontSize: 16,
            fontWeight: '700',
            color: colors.text,
            marginTop: 12,
          }}
        >
          Monthly Overview
        </Text>
        <View style={{ marginTop: 16 }}>
          <View style={styles.listItem}>
            <Text style={styles.listItemLabel}>Total Spends</Text>
            <Text style={styles.listItemValue}>
              ₹{expenseData?.monthlyTotal}
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.listItemLabel}>Budget Allocated</Text>
            <Text style={styles.listItemValue}>
              ₹{expenseData?.monthlyBudget}
            </Text>
          </View>
          <View style={styles.listItem}>
            <Text style={styles.listItemLabel}>Remaining</Text>
            <Text
              style={[
                styles.listItemValue,
                { color: colors.success },
              ]}
            >
              ₹{expenseData?.monthlyBudget - expenseData?.monthlyTotal}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={[styles.btn, { marginHorizontal: 0 }]}
        onPress={() => {
          setCurrentScreen('authenticated');
          setActiveTab('expenses');
        }}
      >
        <Text style={styles.btnText}>Back to Expenses</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // UPDATED: All transactions screen with fixed back button
  const renderAllTransactionsScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>All Transactions</Text>
        <Text
          style={{
            fontSize: 14,
            fontWeight: '700',
            color: colors.text,
            marginTop: 12,
            marginBottom: 16,
          }}
        >
          Total: {transactionsData?.transactions?.length || 0} transactions
        </Text>
      </View>
      {transactionsData?.transactions?.map(txn => (
        <View key={txn.id} style={styles.listItem}>
          <Text style={styles.listItemIcon}>{txn.icon}</Text>
          <View style={styles.listItemContent}>
            <Text style={styles.listItemLabel}>{txn.merchant}</Text>
            <Text style={{ fontSize: 12, color: colors.textMuted }}>
              {new Date(txn.date).toLocaleDateString()}
            </Text>
          </View>
          <Text
            style={[
              styles.listItemValue,
              {
                color: txn.amount > 0 ? colors.success : colors.danger,
              },
            ]}
          >
            {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
          </Text>
        </View>
      ))}
      <TouchableOpacity
        style={[styles.btn, { marginHorizontal: 0 }]}
        onPress={() => {
          setCurrentScreen('authenticated');
          setActiveTab('expenses');
        }}
      >
        <Text style={styles.btnText}>Back to Expenses</Text>
      </TouchableOpacity>
    </ScrollView>
  );

  // NEW: Transaction details screen with three tabs and monthly filter
  const renderTransactionDetailsScreen = () => {
    const allTransactions = transactionsData?.transactions || [];
    
    // Filter transactions by selected month
    const filteredTransactions = selectedMonthFilter
      ? allTransactions.filter(txn => {
          const transactionDate = new Date(txn.date);
          const [monthStr, yearStr] = selectedMonthFilter.split("'");
          const year = parseInt(`20${yearStr}`);
          const monthMap = {
            Jan: 0, Feb: 1, Mar: 2, Apr: 3, May: 4, Jun: 5,
            Jul: 6, Aug: 7, Sep: 8, Oct: 9, Nov: 10, Dec: 11,
          };
          const month = monthMap[monthStr];
          return transactionDate.getFullYear() === year && transactionDate.getMonth() === month;
        })
      : allTransactions;

    // Group transactions by category
    const categoryMap = filteredTransactions.reduce((acc, txn) => {
      const key = txn.category || 'Others';
      if (!acc[key]) acc[key] = [];
      acc[key].push(txn);
      return acc;
    }, {});

    // Group transactions by merchant
    const merchantMap = filteredTransactions.reduce((acc, txn) => {
      const key = txn.merchant || 'Unknown';
      if (!acc[key]) acc[key] = [];
      acc[key].push(txn);
      return acc;
    }, {});

    const renderMonthlyFilter = () => (
      <>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Filter by Month</Text>
          {monthlySpendsData && (
            <MonthlyBarsChart
              data={monthlySpendsData}
              selectedMonth={selectedMonthFilter}
              onMonthSelect={setSelectedMonthFilter}
              height={140}
            />
          )}
        </View>
        <Text
          style={{
            fontSize: 13,
            fontWeight: '600',
            color: colors.textMuted,
            marginTop: 12,
            marginBottom: 16,
          }}
        >
          Showing {filteredTransactions.length} transactions for {selectedMonthFilter}
        </Text>
      </>
    );

    const renderTabButtons = () => (
      <View style={{ flexDirection: 'row', marginBottom: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
        {['transactions', 'categories', 'merchants'].map(tab => {
          const isActive = transactionDetailsTab === tab;
          return (
            <TouchableOpacity
              key={tab}
              style={{
                flex: 1,
                paddingVertical: 12,
                borderBottomWidth: 2,
                borderBottomColor: isActive ? colors.primary : 'transparent',
                alignItems: 'center',
              }}
              onPress={() => setTransactionDetailsTab(tab)}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  color: isActive ? colors.primary : colors.textMuted,
                  textTransform: 'capitalize',
                }}
              >
                {tab}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    );

    const renderTransactionsList = () => (
      <>
        {filteredTransactions.length > 0 ? (
          filteredTransactions.map(txn => (
            <View key={txn.id} style={styles.listItem}>
              <Text style={styles.listItemIcon}>{txn.icon}</Text>
              <View style={styles.listItemContent}>
                <Text style={styles.listItemLabel}>{txn.merchant}</Text>
                <Text style={{ fontSize: 12, color: colors.textMuted }}>
                  {txn.category} • {new Date(txn.date).toLocaleDateString()}
                </Text>
              </View>
              <Text
                style={[
                  styles.listItemValue,
                  {
                    color: txn.amount > 0 ? colors.success : colors.danger,
                  },
                ]}
              >
                {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
              </Text>
            </View>
          ))
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: 32 }}>
            <Text style={{ fontSize: 14, color: colors.textMuted }}>
              No transactions for {selectedMonthFilter}
            </Text>
          </View>
        )}
      </>
    );

    const renderCategoriesList = () => (
      <>
        {Object.entries(categoryMap).length > 0 ? (
          Object.entries(categoryMap).map(([category, txns]) => {
            const total = txns.reduce((sum, t) => sum + t.amount, 0);
            return (
              <View key={category} style={styles.card}>
                <Text style={{ fontSize: 14, fontWeight: '700', marginBottom: 8 }}>
                  {category}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    marginBottom: 12,
                    color: total > 0 ? colors.success : colors.danger,
                  }}
                >
                  Total: {total > 0 ? '+' : ''}₹{Math.abs(total)}
                </Text>
                {txns.map(txn => (
                  <View key={txn.id} style={styles.listItem}>
                    <Text style={styles.listItemIcon}>{txn.icon}</Text>
                    <View style={styles.listItemContent}>
                      <Text style={styles.listItemLabel}>{txn.merchant}</Text>
                      <Text style={{ fontSize: 12, color: colors.textMuted }}>
                        {new Date(txn.date).toLocaleDateString()}
                      </Text>
                    </View>
                    <Text
                      style={[
                        styles.listItemValue,
                        {
                          color: txn.amount > 0 ? colors.success : colors.danger,
                        },
                      ]}
                    >
                      {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
                    </Text>
                  </View>
                ))}
              </View>
            );
          })
        ) : (
          <View style={{ alignItems: 'center', paddingVertical: 32 }}>
            <Text style={{ fontSize: 14, color: colors.textMuted }}>
              No categories for {selectedMonthFilter}
            </Text>
          </View>
        )}
      </>
    );

    const renderMerchantsList = () => (
      <>
        {Object.entries(merchantMap).map(([merchant, txns]) => {
          const total = txns.reduce((sum, t) => sum + t.amount, 0);
          return (
            <View key={merchant} style={styles.card}>
              <Text style={{ fontSize: 14, fontWeight: '700', marginBottom: 8 }}>
                {merchant}
              </Text>
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: '600',
                  marginBottom: 12,
                  color: total > 0 ? colors.success : colors.danger,
                }}
              >
                Total: {total > 0 ? '+' : ''}₹{Math.abs(total)}
              </Text>
              {txns.map(txn => (
                <View key={txn.id} style={styles.listItem}>
                  <Text style={styles.listItemIcon}>{txn.icon}</Text>
                  <View style={styles.listItemContent}>
                    <Text style={styles.listItemLabel}>
                      {new Date(txn.date).toLocaleDateString()}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.listItemValue,
                      {
                        color: txn.amount > 0 ? colors.success : colors.danger,
                      },
                    ]}
                  >
                    {txn.amount > 0 ? '+' : ''}₹{Math.abs(txn.amount)}
                  </Text>
                </View>
              ))}
            </View>
          );
        })}
      </>
    );

    return (
      <ScrollView contentContainerStyle={styles.content}>


        {renderMonthlyFilter()}

        {renderTabButtons()}

        {transactionDetailsTab === 'transactions' && renderTransactionsList()}
        {transactionDetailsTab === 'categories' && renderCategoriesList()}
        {transactionDetailsTab === 'merchants' && renderMerchantsList()}

        {filteredTransactions.length === 0 && !Object.entries(categoryMap).length && !Object.entries(merchantMap).length && (
          <View style={{ alignItems: 'center', paddingVertical: 48 }}>
            <Text style={{ fontSize: 24, marginBottom: 12 }}>📭</Text>
            <Text style={{ fontSize: 14, color: colors.textMuted }}>
              No data available for selected month
            </Text>
          </View>
        )}

        <TouchableOpacity
          style={[styles.btn, { marginHorizontal: 0, marginTop: 24 }]}
          onPress={() => {
            setCurrentScreen('authenticated');
            setActiveTab('expenses');
          }}
        >
          <Text style={styles.btnText}>Back to Expenses</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  };

  const renderInsightsScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      {loading ? (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 12, color: colors.textMuted }}>
            Analyzing portfolio...
          </Text>
        </View>
      ) : diagnosticData ? (
        <View>
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Portfolio Score</Text>
            <Text style={styles.cardValue}>
              {diagnosticData.overallScore}/100
            </Text>
            <Text style={styles.cardSubtitle}>
              {diagnosticData.overallScore > 80
                ? '🟢 Excellent'
                : diagnosticData.overallScore > 60
                ? '🟡 Good'
                : '🔴 Needs Attention'}
            </Text>
          </View>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '700',
              marginBottom: 12,
            }}
          >
            Key Issues
          </Text>
          {diagnosticData.issues.map(issue => (
            <View
              key={issue.id}
              style={[
                styles.card,
                {
                  borderLeftWidth: 4,
                  borderLeftColor:
                    issue.severity === 'high' ? colors.danger : colors.warning,
                },
              ]}
            >
              <Text
                style={{
                  fontSize: 11,
                  fontWeight: '700',
                  color:
                    issue.severity === 'high'
                      ? colors.danger
                      : colors.warning,
                  marginBottom: 8,
                }}
              >
                {issue.severity.toUpperCase()} PRIORITY
              </Text>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 4,
                }}
              >
                {issue.title}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: '700',
                  color: colors.primary,
                  marginVertical: 6,
                }}
              >
                {issue.value}
              </Text>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                }}
              >
                {issue.description}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={{ textAlign: 'center', marginTop: 40 }}>
          No data loaded
        </Text>
      )}
    </ScrollView>
  );

  const renderGoalsScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      {loading ? (
        <View style={{ alignItems: 'center', marginTop: 40 }}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={{ marginTop: 12, color: colors.textMuted }}>
            Loading goals...
          </Text>
        </View>
      ) : goalsData ? (
        <View>
          <Text
            style={{
              fontSize: 14,
              fontWeight: '700',
              marginBottom: 12,
            }}
          >
            Your Financial Goals
          </Text>
          {goalsData.goals.map(goal => (
            <View key={goal.id} style={styles.card}>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    flex: 1,
                  }}
                >
                  <Text style={{ fontSize: 24, marginRight: 12 }}>
                    {goal.icon}
                  </Text>
                  <View>
                    <Text
                      style={{
                        fontWeight: '600',
                        color: colors.text,
                      }}
                    >
                      {goal.name}
                    </Text>
                    <Text
                      style={{
                        fontSize: 12,
                        color: colors.textMuted,
                      }}
                    >
                      {goal.timeline} years
                    </Text>
                  </View>
                </View>
                <View
                  style={{
                    fontSize: 11,
                    fontWeight: '700',
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    backgroundColor:
                      goal.priority === 'high' ? colors.danger : colors.warning,
                    color: '#fff',
                    borderRadius: 4,
                  }}
                >
                  <Text
                    style={{
                      color: '#fff',
                      fontWeight: '700',
                      fontSize: 11,
                    }}
                  >
                    {goal.priority.toUpperCase()}
                  </Text>
                </View>
              </View>
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  marginBottom: 8,
                }}
              >
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                  }}
                >
                  ₹{(goal.currentAmount / 100000).toFixed(1)}L of ₹
                  {(goal.targetAmount / 100000).toFixed(1)}L
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    fontWeight: '600',
                    color: colors.primary,
                  }}
                >
                  {Math.round(
                    (goal.currentAmount / goal.targetAmount) * 100
                  )}
                  %
                </Text>
              </View>
              <View style={styles.progressBar}>
                <View
                  style={[
                    styles.progressFill,
                    {
                      width: `${Math.round(
                        (goal.currentAmount / goal.targetAmount) * 100
                      )}%`,
                    },
                  ]}
                />
              </View>
              <Text
                style={{
                  fontSize: 12,
                  color: colors.textMuted,
                  marginTop: 8,
                }}
              >
                Monthly: ₹{goal.monthlyAllocation}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <Text style={{ textAlign: 'center', marginTop: 40 }}>
          No data loaded
        </Text>
      )}
    </ScrollView>
  );

  const renderProfileScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Profile Information</Text>
        <Text
          style={{
            fontSize: 16,
            fontWeight: '600',
            marginBottom: 12,
          }}
        >
          {user?.name}
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: colors.textMuted,
            marginBottom: 8,
          }}
        >
          Email: {user?.email}
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: colors.textMuted,
            marginBottom: 8,
          }}
        >
          Phone: {user?.phone}
        </Text>
        <Text
          style={{
            fontSize: 14,
            color: colors.textMuted,
            marginBottom: 12,
          }}
        >
          Risk Profile: {user?.riskProfile}
        </Text>
        {user?.selectedGoals && user.selectedGoals.length > 0 && (
          <View style={styles.card}>
            <Text style={styles.cardTitle}>Selected Goals</Text>
            <Text
              style={{
                fontSize: 14,
                color: colors.text,
                marginBottom: 8,
              }}
            >
              {user.selectedGoals.join(', ')}
            </Text>
          </View>
        )}
      </View>
    </ScrollView>
  );

  const renderMarketplaceScreen = () => (
    <ScrollView contentContainerStyle={styles.content}>
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Investment Marketplace</Text>
        <Text
          style={{
            fontSize: 16,
            fontWeight: '600',
            marginBottom: 16,
          }}
        >
          Explore & Invest
        </Text>
        {[
          {
            id: '1',
            name: 'Mutual Funds',
            icon: '📈',
            desc: 'Diversified mutual fund options',
            products: '500+',
          },
          {
            id: '2',
            name: 'Direct Stocks',
            icon: '📊',
            desc: 'Invest directly in stocks',
            products: '1000+',
          },
          {
            id: '3',
            name: 'Gold & ETFs',
            icon: '💰',
            desc: 'Precious metals and ETF investing',
            products: '50+',
          },
          {
            id: '4',
            name: 'Fixed Income',
            icon: '📑',
            desc: 'Bonds, FDs, and fixed deposits',
            products: '100+',
          },
        ].map(product => (
          <View key={product.id} style={styles.card}>
            <View
              style={{
                flexDirection: 'row',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <View style={{ flex: 1 }}>
                <Text style={{ fontSize: 16, fontWeight: '600' }}>
                  {product.icon} {product.name}
                </Text>
                <Text
                  style={{
                    fontSize: 13,
                    color: colors.textMuted,
                    marginTop: 4,
                  }}
                >
                  {product.desc}
                </Text>
                <Text
                  style={{
                    fontSize: 12,
                    fontWeight: '600',
                    color: colors.primary,
                    marginTop: 8,
                  }}
                >
                  {product.products} products
                </Text>
              </View>
            </View>
          </View>
        ))}
      </View>
    </ScrollView>
  );

  const renderTabNavigation = () => {
    const tabs = [
      { id: 'home', label: 'Home', icon: '🏠' },
      { id: 'portfolio', label: 'Portfolio', icon: '📊' },
      { id: 'expenses', label: 'Expenses', icon: '💰' },
      { id: 'insights', label: 'Insights', icon: '💡' },
      { id: 'goals', label: 'Goals', icon: '🎯' },
      { id: 'marketplace', label: 'Marketplace', icon: '🛒' },
    ];

    return (
      <View style={styles.bottomTabBar}>
        {tabs.map(tab => (
          <TouchableOpacity
            key={tab.id}
            style={styles.tabItem}
            onPress={() => setActiveTab(tab.id)}
          >
            <Text
              style={[
                styles.tabIcon,
                activeTab === tab.id && { color: colors.primary },
              ]}
            >
              {tab.icon}
            </Text>
            <Text
              style={[
                styles.tabLabel,
                activeTab === tab.id && styles.tabLabelActive,
              ]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    );
  };

  const renderLeftSidebar = () => (
    <Modal
      visible={sidebarOpen}
      animationType="fade"
      transparent={true}
      onRequestClose={() => setSidebarOpen(false)}
    >
      <View style={{ flexDirection: 'row', height: '100%' }}>
        <TouchableOpacity
          style={styles.sidebarOverlay}
          onPress={() => setSidebarOpen(false)}
        />
        <View style={styles.sidebarContainer}>
          <TouchableOpacity onPress={() => setSidebarOpen(false)}>
            <Text style={{ fontSize: 24, marginBottom: 16 }}>✕</Text>
          </TouchableOpacity>

          <Text style={styles.sidebarSectionTitle}>Account</Text>

          <TouchableOpacity
            style={[
              styles.sidebarItem,
              activeTab === 'profile' && styles.sidebarItemActive,
            ]}
            onPress={() => {
              setActiveTab('profile');
              setSidebarOpen(false);
            }}
          >
            <Text style={styles.sidebarIcon}>👤</Text>
            <Text
              style={[
                styles.sidebarLabel,
                activeTab === 'profile' && styles.sidebarLabelActive,
              ]}
            >
              Profile
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => setSidebarOpen(false)}
          >
            <Text style={styles.sidebarIcon}>⚙️</Text>
            <Text style={styles.sidebarLabel}>Settings</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => setSidebarOpen(false)}
          >
            <Text style={styles.sidebarIcon}>🔔</Text>
            <Text style={styles.sidebarLabel}>Notifications</Text>
          </TouchableOpacity>

          <View style={styles.sidebarDivider} />

          <TouchableOpacity
            style={styles.sidebarItem}
            onPress={() => {
              handleLogout();
              setSidebarOpen(false);
            }}
          >
            <Text style={styles.sidebarIcon}>🚪</Text>
            <Text style={styles.sidebarLabel}>Logout</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  const renderAuthScreen = () => {
    switch (activeTab) {
      case 'home':
        return renderHomeScreen();
      case 'portfolio':
        return renderPortfolioScreen();
      case 'expenses':
        return renderExpenseScreen();
      case 'insights':
        return renderInsightsScreen();
      case 'goals':
        return renderGoalsScreen();
      case 'marketplace':
        return renderMarketplaceScreen();
      case 'profile':
        return renderProfileScreen();
      default:
        return renderHomeScreen();
    }
  };

  const renderMainScreen = () => {
    switch (currentScreen) {
      case 'welcome':
        return renderWelcomeScreen();
      case 'login':
        return renderLoginScreen();
      case 'signup':
        return renderSignupScreen();
      case 'verify-otp':
        return renderVerifyOTPScreen();
      case 'profile-setup':
        return renderProfileSetupScreen();
      case 'goals-setup':
        return renderGoalsSetupScreen();
      case 'risk-assessment':
        return renderRiskAssessmentScreen();
      case 'forgot-password':
        return renderForgotPasswordScreen();
      case 'expense-details':
        return renderExpenseDetailsScreen();
      case 'all-transactions':
        return renderAllTransactionsScreen();
      case 'transactions-details':
        return renderTransactionDetailsScreen();
      case 'authenticated':
        return renderAuthScreen();
      default:
        return renderWelcomeScreen();
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {currentScreen === 'authenticated' && user ? (
        <>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.hamburgerButton}
              onPress={() => setSidebarOpen(true)}
            >
              <Text style={styles.hamburgerIcon}>☰</Text>
            </TouchableOpacity>
            <Text style={styles.headerTitle}>FinFlow</Text>
            <TouchableOpacity
              style={styles.notificationButton}
              onPress={() => Alert.alert('Notifications', 'No new notifications 🔔')}
            >
              <Text style={styles.notificationIcon}>🔔</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.mainContent}>
            {renderMainScreen()}
          </View>

          {renderTabNavigation()}
          {renderLeftSidebar()}
          {renderComparisonModal()}
          {renderFundDetailModal()}
        </>
      ) : (
        <>
          <View style={styles.header}>
            <Text style={styles.headerTitle}>FinFlow</Text>
          </View>
          {renderMainScreen()}
        </>
      )}
    </SafeAreaView>
  );
}