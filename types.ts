export interface Theme {
  name: string;
  key: string;
  colors: {
    bg: string;
    text: string;
    primary: string;
    primaryText: string;
    accent: string;
    cardBg: string;
    border: string;
    inputBg: string;
    inputText: string;
    mutedText: string;
  };
  samples: string[];
}

export interface ThemeContextType {
  theme: Theme;
  setTheme: (theme: Theme) => void;
}

export enum TrendTask {
  DiscussEvents = 'Discuss current events',
  CiteNews = 'Cite current news',
  FactCheck = 'Fact-check information',
  FindTrends = 'Find current trends',
  Research = 'Research topics',
}
