export type RootStackParamList = {
  Onboarding: undefined;
  MainTabs: undefined;
  Settings: undefined;
  Premium: undefined;
  OrderSummary: undefined;
  HelpCenter: undefined;
  TermsOfService: undefined;
};

export type MainTabParamList = {
  TodoStack: undefined;
  Calendar: undefined;
  Finance: undefined;
  Profile: undefined;
};

export type TodoStackParamList = {
  TodoHome: undefined;
  TodoDetail: { taskId: string };
  TodoEditor:
    | {
        taskId?: string;
        mode?: "single" | "project";
        projectId?: string;
        editingProjectId?: string;
      }
    | undefined;
};

export type FinanceStackParamList = {
  FinanceHome: undefined;
  FinanceTransactions: undefined;
  FinanceEditor:
    | {
        transactionId?: string;
      }
    | undefined;
};
