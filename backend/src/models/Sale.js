import mongoose from 'mongoose';

const lineSchema = new mongoose.Schema(
  {
    item: { type: mongoose.Schema.Types.ObjectId, ref: 'Item', required: true },
    code: String,
    name: String,
    shelf: String,
    qty: { type: Number, required: true, min: 1 },
    price: { type: Number, required: true, min: 0 },   // سعر البيع للوحدة وقت الفاتورة
    cost: { type: Number, default: 0 },                 // سعر الشراء وقت الفاتورة (للمكسب)
  },
  { _id: false },
);

const saleSchema = new mongoose.Schema(
  {
    number: { type: Number, required: true, unique: true },
    priceType: { type: String, enum: ['retail', 'wholesale'], default: 'retail' },
    customer: { name: { type: String, trim: true }, phone: { type: String, trim: true } },
    lines: { type: [lineSchema], validate: (v) => v.length > 0 },
    subtotal: Number,
    discount: { type: Number, default: 0 },
    total: Number,
    paymentMethod: { type: String, enum: ['cash', 'wallet', 'credit'], default: 'cash' },
    paid: Number,
    remaining: Number,
    cashier: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    cashierName: String,
  },
  { timestamps: true },
);

saleSchema.virtual('profit').get(function profit() {
  return this.total - this.lines.reduce((s, l) => s + l.cost * l.qty, 0);
});

export const Sale = mongoose.model('Sale', saleSchema);
