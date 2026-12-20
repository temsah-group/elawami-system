// بيانات المحل اللي بتظهر على الفاتورة (هتتنقل لشاشة الإعدادات بعدين)
export const SHOP = {
  name: 'العوامي لقطع غيار السيارات',
  tagline: 'فولكس • سكودا • سيات • أودي',
  branch: 'الإسماعيلية — شارع الغابة أمام الكرافانات',
  phone: '01210119077',
  footer: 'البضاعة المباعة ترد خلال 14 يوم بحالتها',
};

export const fmt = (n) => Number(n || 0).toLocaleString('en-US', { maximumFractionDigits: 2 });
