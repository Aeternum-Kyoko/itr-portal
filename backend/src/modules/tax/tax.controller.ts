import { Request, Response, NextFunction } from 'express';
import { sendSuccess } from '../../utils/response.utils';
import { calculateTax, compareRegimes, ITR_FORMS, recommendItrForm, calculatePresumptiveIncome } from './taxEngine.service';
import type { TaxInput } from '../../types';
import prisma from '../../config/database';
import { TAX_RULES, getRulesByCategory, getRuleCategories, searchRules, getRulesByAct } from './taxRulesData';
import {
  calculateInterest234A, calculateInterest234B, calculateInterest234C,
  calculatePenalty234F, generateAdvanceTaxSchedule, isAdvanceTaxApplicable,
} from './complianceEngine.service';
import { calculatePresumptiveIncome as calculatePresumptive, check44ADEligibility } from './presumptiveEngine.service';
import { applyLossSetoff, getCarryForwardPeriod } from './lossSetoffEngine.service';

export class TaxController {
  async calculate(req: Request, res: Response, next: NextFunction) {
    try {
      const input: TaxInput = req.body;
      const result = calculateTax(input);
      sendSuccess(res, result, 'Tax calculated');
    } catch (err) { next(err); }
  }

  async compare(req: Request, res: Response, next: NextFunction) {
    try {
      const input = req.body;
      const result = compareRegimes(input);
      sendSuccess(res, result, 'Regime comparison complete');
    } catch (err) { next(err); }
  }

  async getRules(req: Request, res: Response, next: NextFunction) {
    try {
      const { year } = req.params;
      const rules = await prisma.taxRule.findMany({
        where: { assessmentYear: year as 'AY_2024_25' | 'AY_2025_26' | 'AY_2026_27' },
      });
      sendSuccess(res, rules);
    } catch (err) { next(err); }
  }

  async getItrForms(_req: Request, res: Response, next: NextFunction) {
    try {
      const forms = await prisma.itrForm.findMany({
        where: { isPublished: true },
        orderBy: { formType: 'asc' },
      });
      sendSuccess(res, forms);
    } catch (err) { next(err); }
  }

  async getItrForm(req: Request, res: Response, next: NextFunction) {
    try {
      const form = await prisma.itrForm.findUnique({
        where: { formType: req.params.formType as 'ITR_1' | 'ITR_2' | 'ITR_3' | 'ITR_4' | 'ITR_5' | 'ITR_6' | 'ITR_7' },
      });
      if (!form) {
        sendSuccess(res, ITR_FORMS[req.params.formType as keyof typeof ITR_FORMS] || null, 'Form definition (static)');
        return;
      }
      sendSuccess(res, form);
    } catch (err) { next(err); }
  }

  async recommendForm(req: Request, res: Response, next: NextFunction) {
    try {
      const profile = req.body;
      const recommended = recommendItrForm(profile);
      const formInfo = ITR_FORMS[recommended as keyof typeof ITR_FORMS];
      sendSuccess(res, { recommendedForm: recommended, formDetails: formInfo });
    } catch (err) { next(err); }
  }

  async calculatePresumptive(req: Request, res: Response, next: NextFunction) {
    try {
      const { section, turnoverOrReceipts, isDigitalPayment, vehicleCount, months, isHeavyVehicle } = req.body;
      const result = calculatePresumptiveIncome(section, turnoverOrReceipts, isDigitalPayment, vehicleCount, months, isHeavyVehicle);
      sendSuccess(res, result, 'Presumptive income calculated');
    } catch (err) { next(err); }
  }

  // ─── Official Rules Guide ───

  async getAllRules(_req: Request, res: Response, next: NextFunction) {
    try {
      sendSuccess(res, TAX_RULES, 'All tax rules retrieved');
    } catch (err) { next(err); }
  }

  async getRulesByCategory(req: Request, res: Response, next: NextFunction) {
    try {
      const { category } = req.params;
      const rules = getRulesByCategory(category);
      sendSuccess(res, rules, `Rules for category: ${category}`);
    } catch (err) { next(err); }
  }

  async getRuleCategories(_req: Request, res: Response, next: NextFunction) {
    try {
      const categories = getRuleCategories();
      sendSuccess(res, categories, 'Rule categories retrieved');
    } catch (err) { next(err); }
  }

  async searchRules(req: Request, res: Response, next: NextFunction) {
    try {
      const { q } = req.query;
      const results = searchRules(String(q || ''));
      sendSuccess(res, results, `Search results for: ${q}`);
    } catch (err) { next(err); }
  }

  async getRulesByAct(req: Request, res: Response, next: NextFunction) {
    try {
      const { act } = req.params;
      const rules = getRulesByAct(act as 'INCOME_TAX' | 'GST' | 'FINANCE_ACT');
      sendSuccess(res, rules, `Rules under: ${act}`);
    } catch (err) { next(err); }
  }

  async getRuleById(req: Request, res: Response, next: NextFunction) {
    try {
      const { id } = req.params;
      const rule = TAX_RULES.find(r => r.id === id);
      if (!rule) {
        return sendSuccess(res, null, 'Rule not found');
      }
      sendSuccess(res, rule, 'Rule retrieved');
    } catch (err) { next(err); }
  }

  // ─── Compliance Engine ───

  async calculateCompliance(req: Request, res: Response, next: NextFunction) {
    try {
      const { taxLiability, tdsDeducted, advanceTaxPaid, filingDate, dueDate, totalIncome, assessmentYear, installmentsPaid } = req.body;

      const unpaidTax = Math.max(0, taxLiability - tdsDeducted - (advanceTaxPaid || 0));

      const interest234A = calculateInterest234A(unpaidTax, filingDate, dueDate);
      const interest234B = calculateInterest234B(taxLiability, advanceTaxPaid || 0, tdsDeducted, filingDate);
      const { installments, totalInterest: interest234C } = calculateInterest234C(
        taxLiability, tdsDeducted, installmentsPaid || [0, 0, 0, 0], assessmentYear,
      );
      const penalty234F = calculatePenalty234F(filingDate, dueDate, totalIncome);

      const totalInterestAndPenalty = interest234A + interest234B + interest234C + penalty234F;

      sendSuccess(res, {
        interest234A,
        interest234B,
        interest234C,
        penalty234F,
        totalInterestAndPenalty,
        advanceTaxSchedule: installments,
        finalTaxPayable: unpaidTax + totalInterestAndPenalty,
      }, 'Compliance calculated');
    } catch (err) { next(err); }
  }

  async getAdvanceTaxSchedule(req: Request, res: Response, next: NextFunction) {
    try {
      const { estimatedTax, tdsDeducted, assessmentYear } = req.body;
      const schedule = generateAdvanceTaxSchedule(estimatedTax, tdsDeducted, assessmentYear);
      const applicable = isAdvanceTaxApplicable(estimatedTax, tdsDeducted);
      sendSuccess(res, { schedule, isApplicable: applicable, totalAdvanceTax: schedule.reduce((sum, i) => sum + i.amount, 0) }, 'Advance tax schedule generated');
    } catch (err) { next(err); }
  }

  // ─── Loss Setoff Engine ───

  async calculateLossSetoff(req: Request, res: Response, next: NextFunction) {
    try {
      const { currentYearIncomes, broughtForwardLosses } = req.body;
      const result = applyLossSetoff(currentYearIncomes, broughtForwardLosses);
      sendSuccess(res, result, 'Loss setoff calculated');
    } catch (err) { next(err); }
  }

  async getCarryForwardPeriods(_req: Request, res: Response, next: NextFunction) {
    try {
      const periods = {
        housePropertyLoss: getCarryForwardPeriod('housePropertyLoss'),
        speculativeBusinessLoss: getCarryForwardPeriod('speculativeBusinessLoss'),
        nonSpeculativeBusinessLoss: getCarryForwardPeriod('nonSpeculativeBusinessLoss'),
        stcgLoss: getCarryForwardPeriod('stcgLoss'),
        ltcgLoss: getCarryForwardPeriod('ltcgLoss'),
        otherSourcesLoss: getCarryForwardPeriod('otherSourcesLoss'),
      };
      sendSuccess(res, periods, 'Carry forward periods retrieved');
    } catch (err) { next(err); }
  }

  // ─── Presumptive Taxation ───

  async calculatePresumptiveTax(req: Request, res: Response, next: NextFunction) {
    try {
      const { business, assessmentYear } = req.body;
      const result = calculatePresumptive(business, assessmentYear);
      sendSuccess(res, result, 'Presumptive tax calculated');
    } catch (err) { next(err); }
  }

  async check44AD(req: Request, res: Response, next: NextFunction) {
    try {
      const { grossReceipts, assessmentYear, isResidentIndividual, hasSpeculativeBusiness } = req.body;
      const result = check44ADEligibility(grossReceipts, assessmentYear, isResidentIndividual, hasSpeculativeBusiness);
      sendSuccess(res, result, '44AD eligibility checked');
    } catch (err) { next(err); }
  }
}

export const taxController = new TaxController();
