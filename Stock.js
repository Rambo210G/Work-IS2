import mongoose from 'mongoose';


const StockSchema = new mongoose.Schema({
symbol: { type: String, required: true, unique: true, index: true },
// We store SHA-256 hashes of anonymized IPs (e.g., with last octet zeroed)
ipHashes: { type: [String], default: [] },
}, { timestamps: true });


StockSchema.virtual('likes').get(function () { return this.ipHashes.length; });


export default mongoose.models.Stock || mongoose.model('Stock', StockSchema);