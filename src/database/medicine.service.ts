import { Injectable } from '@nitrostack/core';
import { DatabaseService } from './database.service.js';
import { MedicineModel, MedicineDoc } from './medicine.schema.js';

/**
 * Plain-object view of a medicine returned to tools/widgets.
 */
export interface MedicineView {
  medicineId: string;
  name: string;
  activeIngredient: string;
  therapeuticClass: string;
  form: string;
  strength: string;
  stock: number;
  reorderThreshold: number;
  price: number;
  imageUrl: string;
  description: string;
  indications: string[];
  inStock: boolean;
  lowStock: boolean;
  status: 'in_stock' | 'low_stock' | 'out_of_stock';
}

function toView(doc: MedicineDoc): MedicineView {
  const stock = doc.stock ?? 0;
  const threshold = doc.reorderThreshold ?? 0;
  const status: MedicineView['status'] =
    stock <= 0 ? 'out_of_stock' : stock < threshold ? 'low_stock' : 'in_stock';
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
@Injectable({ deps: [DatabaseService] })
export class MedicineService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Full-text-ish search across name, active ingredient,
   * therapeutic class and indications.
   */
  async search(query: string): Promise<MedicineView[]> {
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

  async getById(medicineId: string): Promise<MedicineView | null> {
    await this.db.connect();
    const doc = await MedicineModel.findOne({ medicineId }).exec();
    return doc ? toView(doc) : null;
  }

  /**
   * Resolve a medicine by id first, then fall back to a name /
   * ingredient match so conversational references ("amoxicillin",
   * "Panadol") work without an explicit id.
   */
  async resolve(reference: string): Promise<MedicineView | null> {
    await this.db.connect();
    const ref = (reference ?? '').trim();
    if (!ref) return null;

    const byId = await MedicineModel.findOne({ medicineId: ref }).exec();
    if (byId) return toView(byId);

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
  async findSubstitutes(medicineId: string): Promise<{
    source: MedicineView | null;
    substitutes: MedicineView[];
  }> {
    await this.db.connect();
    const source = await this.getById(medicineId);
    if (!source) return { source: null, substitutes: [] };

    const docs = await MedicineModel.find({
      activeIngredient: source.activeIngredient,
      medicineId: { $ne: source.medicineId },
      stock: { $gt: 0 }
    })
      .sort({ stock: -1 })
      .exec();
    return { source, substitutes: docs.map(toView) };
  }

  async listLowStock(): Promise<MedicineView[]> {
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
  async reserve(
    medicineId: string,
    quantity: number
  ): Promise<
    | { ok: true; medicine: MedicineView }
    | { ok: false; reason: 'not_found' | 'insufficient'; medicine: MedicineView | null }
  > {
    await this.db.connect();
    const current = await this.getById(medicineId);
    if (!current) return { ok: false, reason: 'not_found', medicine: null };
    if (quantity > current.stock) {
      return { ok: false, reason: 'insufficient', medicine: current };
    }
    const updated = await MedicineModel.findOneAndUpdate(
      { medicineId, stock: { $gte: quantity } },
      { $inc: { stock: -quantity }, $set: { updatedAt: new Date() } },
      { new: true }
    ).exec();
    if (!updated) {
      return { ok: false, reason: 'insufficient', medicine: current };
    }
    return { ok: true, medicine: toView(updated) };
  }
}

function escapeRegExp(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}
