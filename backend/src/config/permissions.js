// صلاحيات كل دور. صاحب المحل (owner) معاه كل حاجة.
export const PERMISSIONS = [
  'sales.create',        // البيع وطباعة الفاتورة
  'sales.whatsapp',      // إرسال الفاتورة واتساب
  'sales.wholesale',     // البيع بسعر الجملة
  'sales.credit',        // البيع آجل
  'sales.discount',      // خصم على الفاتورة
  'returns.create',      // مرتجع
  'invoices.edit',       // تعديل/مسح فاتورة
  'costs.view',          // شوف سعر الشراء والمكسب
  'items.manage',        // إضافة وتعديل الأصناف والأسعار
  'purchases.manage',    // فاتورة وارد والموردين
  'stock.count',         // الجرد
  'expenses.create',     // تسجيل نثريات
  'shift.close',         // إقفال الوردية
  'reports.view',        // التقارير
  'users.manage',        // المستخدمين والإعدادات
];

export const ROLE_DEFAULTS = {
  owner: PERMISSIONS,
  staff: [
    'sales.create', 'sales.whatsapp', 'sales.wholesale', 'sales.discount',
    'returns.create', 'expenses.create', 'shift.close',
  ],
};
