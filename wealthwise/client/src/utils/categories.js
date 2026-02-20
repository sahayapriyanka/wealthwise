// utils/categories.js
export const CATEGORIES = [
  { name:'Food',       icon:'🍔', color:'#f59e0b' },
  { name:'Transport',  icon:'🚗', color:'#3b82f6' },
  { name:'Housing',    icon:'🏠', color:'#8b5cf6' },
  { name:'Health',     icon:'💊', color:'#10b981' },
  { name:'Shopping',   icon:'🛍️', color:'#ec4899' },
  { name:'Education',  icon:'📚', color:'#06b6d4' },
  { name:'Utilities',  icon:'⚡', color:'#f97316' },
  { name:'Investment', icon:'📈', color:'#34d399' },
  { name:'Salary',     icon:'💼', color:'#10b981' },
  { name:'Freelance',  icon:'💻', color:'#3b82f6' },
  { name:'Other',      icon:'📦', color:'#6b7280' },
];

export const catInfo = (name) =>
  CATEGORIES.find(c => c.name === name) || CATEGORIES[CATEGORIES.length - 1];

export const EXPENSE_CATS = CATEGORIES.filter(c => !['Salary','Freelance'].includes(c.name));
export const INCOME_CATS  = CATEGORIES.filter(c => ['Salary','Freelance','Other'].includes(c.name));
