// القائمة الجانبية. perm = الصلاحية المطلوبة عشان العنصر يظهر
export const NAV = [
  { items: [{ path: '/', label: 'الرئيسية', icon: 'home' }] },
  { group: 'البيع', items: [
    { path: '/pos', label: 'فاتورة بيع', icon: 'cart', perm: 'sales.create', kbd: 'F1' },
    { path: '/returns', label: 'مرتجع', icon: 'undo', perm: 'returns.create', kbd: 'F2' },
    { path: '/invoices', label: 'سجل الفواتير', icon: 'receipt', perm: 'sales.create' },
    { path: '/customers', label: 'العملاء والورش', icon: 'users', perm: 'sales.create' },
  ] },
  { group: 'المخزن', items: [
    { path: '/items', label: 'الأصناف والمخزن', icon: 'box', kbd: 'F3' },
    { path: '/stock-count', label: 'الجرد', icon: 'clipboard', perm: 'stock.count' },
  ] },
  { group: 'المشتريات', items: [
    { path: '/purchases', label: 'فاتورة وارد', icon: 'truck', perm: 'purchases.manage' },
    { path: '/suppliers', label: 'الموردين', icon: 'building', perm: 'purchases.manage' },
  ] },
  { group: 'الخزنة', items: [
    { path: '/cash', label: 'النثريات والوردية', icon: 'wallet', perm: 'expenses.create' },
    { path: '/reports', label: 'التقارير', icon: 'chart', perm: 'reports.view' },
    { path: '/users', label: 'المستخدمين والإعدادات', icon: 'settings', perm: 'users.manage' },
  ] },
];
