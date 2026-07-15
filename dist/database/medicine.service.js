var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
import { Injectable } from '@nitrostack/core';
import { DatabaseService } from './database.service.js';
import { MedicineModel } from './medicine.schema.js';
function toView(doc) {
    const stock = doc.stock ?? 0;
    const threshold = doc.reorderThreshold ?? 0;
    const status = stock <= 0 ? 'out_of_stock' : stock < threshold ? 'low_stock' : 'in_stock';
    return {
        medicineId: doc.medicineId,
        name: doc.name,
        activeIngredient: doc.activeIngredient,
        therapeuticClass: doc.therapeuticClass,
        form: doc.form,
        strength: doc.strength,
        stock,
        reorderThreshold: threshold,
        price: doc.price ?? 0,
        imageUrl: doc.imageUrl,
        description: doc.description ?? '',
        indications: doc.indications ?? [],
        inStock: stock > 0,
        lowStock: stock > 0 && stock < threshold,
        status
    };
}
/**
 * Shared data-access layer for the `medicines` collection.
 * Injected by both the stock and substitute tool classes.
 */
let MedicineService = class MedicineService {
    db;
    constructor(db) {
        this.db = db;
    }
    /**
     * Full-text-ish search across name, active ingredient,
     * therapeutic class and indications.
     */
    async search(query) {
        await this.db.connect();
        const q = (query ?? '').trim();
        if (!q) {
            const all = await MedicineModel.find().sort({ name: 1 }).exec();
            return all.map(toView);
        }
        const rx = new RegExp(escapeRegExp(q), 'i');
        const docs = await MedicineModel.find({
            $or: [
                { name: rx },
                { activeIngredient: rx },
                { therapeuticClass: rx },
                { indications: rx },
                { description: rx }
            ]
        })
            .sort({ stock: -1, name: 1 })
            .exec();
        return docs.map(toView);
    }
    async getById(medicineId) {
        await this.db.connect();
        const doc = await MedicineModel.findOne({ medicineId }).exec();
        return doc ? toView(doc) : null;
    }
    /**
     * Resolve a medicine by id first, then fall back to a name /
     * ingredient match so conversational references ("amoxicillin",
     * "Panadol") work without an explicit id.
     */
    async resolve(reference) {
        await this.db.connect();
        const ref = (reference ?? '').trim();
        if (!ref)
            return null;
        const byId = await MedicineModel.findOne({ medicineId: ref }).exec();
        if (byId)
            return toView(byId);
        const rx = new RegExp(escapeRegExp(ref), 'i');
        const match = await MedicineModel.findOne({
            $or: [{ name: rx }, { activeIngredient: rx }]
        })
            .sort({ stock: -1 })
            .exec();
        return match ? toView(match) : null;
    }
    /**
     * In-stock alternatives that share the same active ingredient,
     * excluding the source medicine, ranked by stock level.
     */
    async findSubstitutes(medicineId) {
        await this.db.connect();
        const source = await this.getById(medicineId);
        if (!source)
            return { source: null, substitutes: [] };
        const docs = await MedicineModel.find({
            activeIngredient: source.activeIngredient,
            medicineId: { $ne: source.medicineId },
            stock: { $gt: 0 }
        })
            .sort({ stock: -1 })
            .exec();
        return { source, substitutes: docs.map(toView) };
    }
    async listLowStock() {
        await this.db.connect();
        const docs = await MedicineModel.find({
            $expr: { $lt: ['$stock', '$reorderThreshold'] }
        })
            .sort({ stock: 1 })
            .exec();
        return docs.map(toView);
    }
    /**
     * Atomically decrement stock. Returns the updated view, or null
     * if the medicine does not exist, or `insufficient` when there
     * is not enough stock to satisfy the request.
     */
    async reserve(medicineId, quantity) {
        await this.db.connect();
        const current = await this.getById(medicineId);
        if (!current)
            return { ok: false, reason: 'not_found', medicine: null };
        if (quantity > current.stock) {
            return { ok: false, reason: 'insufficient', medicine: current };
        }
        const updated = await MedicineModel.findOneAndUpdate({ medicineId, stock: { $gte: quantity } }, { $inc: { stock: -quantity }, $set: { updatedAt: new Date() } }, { new: true }).exec();
        if (!updated) {
            return { ok: false, reason: 'insufficient', medicine: current };
        }
        return { ok: true, medicine: toView(updated) };
    }
};
MedicineService = __decorate([
    Injectable({ deps: [DatabaseService] }),
    __metadata("design:paramtypes", [DatabaseService])
], MedicineService);
export { MedicineService };
function escapeRegExp(s) {
    return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
//# sourceMappingURL=medicine.service.js.map