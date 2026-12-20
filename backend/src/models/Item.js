import mongoose from 'mongoose';

const itemSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, unique: true, trim: true },       // كود الصنف في المحل
    oemCodes: { type: [String], default: [] },                               // الكود الدولي (ممكن أكتر من واحد)
    oemSearch: { type: String, select: false },
    barcode: { type: String, trim: true, sparse: true, index: true },
    name: { type: String, required: [true, 'اكتب اسم الصنف'], trim: true },
    category: { type: String, trim: true, default: 'متنوع' },
    brand: { type: String, trim: true },                                     // الماركة / بلد الصنع
    fits: { type: [String], default: [] },                                   // يركب على: موديلات وسنين
    shelf: { type: String, trim: true },                                     // رقم الرف
    qty: { type: Number, default: 0 },
    minQty: { type: Number, default: 0, min: 0 },                            // الحد الأدنى للرصيد
    cost: { type: Number, default: 0, min: 0 },                              // سعر الشراء
    wholesalePrice: { type: Number, default: 0, min: 0 },                    // سعر الجملة
    retailPrice: { type: Number, required: [true, 'اكتب سعر المستهلك'], min: 0 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true },
);

export const flatCodes = (codes) => codes.map((c) => c.replace(/[\s.-]/g, '')).join(' ');

// نسخة "مسطحة" من الأكواد عشان البحث بـ 04E905612 يلاقي 04E 905 612
itemSchema.pre('validate', function setOemSearch() {
  this.oemSearch = flatCodes(this.oemCodes);
});

export const Item = mongoose.model('Item', itemSchema);
