import { ToolDecorator as Tool, Widget, Injectable, ExecutionContext, z } from '@nitrostack/core';
import { MedicineService } from '../../database/medicine.service.js';

@Injectable({ deps: [MedicineService] })
export class SubstituteTools {
  constructor(private readonly medicines: MedicineService) {}

  @Tool({
    name: 'find-substitutes',
    description:
      'Find in-stock alternative medicines that share the same active ingredient as the given medicine, ranked by available stock. Accepts a medicine id (med_ibuprofen) or a name (ibuprofen). Returns an empty list with a clear message when no in-stock substitute exists.',
    inputSchema: z.object({
      medicineId: z
        .string()
        .describe('Medicine id (med_ibuprofen) or name to find substitutes for.')
    })
  })
  @Widget('medicine-list')
  async findSubstitutes(input: { medicineId: string }, ctx: ExecutionContext) {
    ctx.logger.info('find-substitutes', { medicineId: input.medicineId });

    // Resolve id-or-name to a canonical medicine first.
    const resolved =
      (await this.medicines.getById(input.medicineId)) ??
      (await this.medicines.resolve(input.medicineId));

    if (!resolved) {
      return {
        found: false,
        source: null,
        substitutes: [],
        count: 0,
        message: `No medicine found matching "${input.medicineId}".`
      };
    }

    const { source, substitutes } = await this.medicines.findSubstitutes(
      resolved.medicineId
    );

    if (!substitutes.length) {
      return {
        found: true,
        source,
        substitutes: [],
        count: 0,
        message: `No in-stock substitute available for ${source?.name} (active ingredient: ${source?.activeIngredient}). It has a unique active ingredient in the current inventory.`
      };
    }

    return {
      found: true,
      source,
      substitutes,
      count: substitutes.length,
      message: `Found ${substitutes.length} in-stock substitute(s) for ${source?.name} sharing active ingredient ${source?.activeIngredient}.`
    };
  }

  @Tool({
    name: 'reserve-stock',
    description:
      'Reserve (decrement) a quantity of a medicine from inventory. Accepts a medicine id (med_amoxicillin) or a name (amoxicillin). Fails if the medicine is out of stock or lacks enough units. On success returns the new stock level plus a low-stock warning when the remaining level falls below the reorder threshold.',
    inputSchema: z.object({
      medicineId: z
        .string()
        .describe('Medicine id (med_amoxicillin) or name to reserve.'),
      quantity: z
        .number()
        .int()
        .positive()
        .describe('Number of units to reserve.')
    })
  })
  @Widget('medicine-list')
  async reserveStock(
    input: { medicineId: string; quantity: number },
    ctx: ExecutionContext
  ) {
    ctx.logger.info('reserve-stock', {
      medicineId: input.medicineId,
      quantity: input.quantity
    });

    const resolved =
      (await this.medicines.getById(input.medicineId)) ??
      (await this.medicines.resolve(input.medicineId));

    if (!resolved) {
      return {
        success: false,
        reason: 'not_found',
        message: `No medicine found matching "${input.medicineId}".`
      };
    }

    const result = await this.medicines.reserve(
      resolved.medicineId,
      input.quantity
    );

    if (!result.ok) {
      const available = result.medicine?.stock ?? 0;
      return {
        success: false,
        reason: result.reason,
        medicine: result.medicine,
        message:
          available <= 0
            ? `Cannot reserve ${input.quantity} units of ${resolved.name} — it is out of stock (0 units available).`
            : `Cannot reserve ${input.quantity} units of ${resolved.name} — only ${available} unit(s) available.`
      };
    }

    const m = result.medicine;
    const lowStock = m.lowStock;
    const base = `Reserved ${input.quantity} unit(s) of ${m.name}. New stock level: ${m.stock}.`;
    return {
      success: true,
      medicine: m,
      newStockLevel: m.stock,
      lowStockWarning: lowStock,
      message: lowStock
        ? `${base} ⚠️ Low-stock warning: this is below the reorder threshold of ${m.reorderThreshold} — consider reordering.`
        : base
    };
  }
}
