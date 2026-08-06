"""
Smart Content Generation Engine.
Phase A: Traditional NLP (templates, TF-IDF, entity extraction)
Phase B: LLM API (OpenAI/Gemini) with fallback to NLP
"""

import random
import hashlib
from typing import Optional
from config import settings

# ─── Question Templates ─────────────────────────────────────────────────────

QUIZ_TEMPLATES = {
    'ITR': [
        {
            'template': 'What is the maximum deduction allowed under Section {section}?',
            'params': {'section': '80C'},
            'options_fn': lambda p: ['₹1,00,000', '₹1,50,000', '₹2,00,000', '₹2,50,000'],
            'correct': 1,
            'explanation': 'Section {section} allows a maximum deduction of ₹1,50,000 per financial year.',
            'category': '80C',
            'difficulty': 'BEGINNER',
        },
        {
            'template': 'Which ITR form should a salaried individual with income up to ₹50 lakh use?',
            'params': {},
            'options_fn': lambda p: ['ITR-1', 'ITR-2', 'ITR-3', 'ITR-4'],
            'correct': 0,
            'explanation': 'ITR-1 (Sahaj) is for salaried individuals with income up to ₹50 lakh.',
            'category': 'ITR Forms',
            'difficulty': 'BEGINNER',
        },
        {
            'template': 'What is the tax rate for income between ₹{min} and ₹{max} under New Regime (AY 2025-26)?',
            'params': {'min': '3,00,001', 'max': '7,00,000'},
            'options_fn': lambda p: ['5%', '10%', '15%', '20%'],
            'correct': 0,
            'explanation': 'Under New Tax Regime for AY 2025-26, income between ₹3L-₹7L is taxed at 5%.',
            'category': 'Tax Regimes',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'HRA exemption is calculated as the minimum of how many conditions?',
            'params': {},
            'options_fn': lambda p: ['Two', 'Three', 'Four', 'Five'],
            'correct': 1,
            'explanation': 'HRA exemption is the minimum of: actual HRA, 50%/40% of basic, rent minus 10% of basic.',
            'category': 'HRA',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'What is the additional deduction under Section 80CCD(1B) for NPS?',
            'params': {},
            'options_fn': lambda p: ['₹25,000', '₹50,000', '₹75,000', '₹1,00,000'],
            'correct': 1,
            'explanation': 'Section 80CCD(1B) provides an additional ₹50,000 deduction over and above 80C.',
            'category': 'NPS',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'What is the holding period for equity MFs to qualify as LTCG?',
            'params': {},
            'options_fn': lambda p: ['6 months', '12 months', '24 months', '36 months'],
            'correct': 1,
            'explanation': 'For listed equity and equity MFs, holding period must exceed 12 months for LTCG.',
            'category': 'Capital Gains',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'What is the presumptive income rate under Section 44AD for digital payments?',
            'params': {},
            'options_fn': lambda p: ['6%', '8%', '10%', '12%'],
            'correct': 0,
            'explanation': 'Under Section 44AD, for digital payments the presumptive income rate is 6%.',
            'category': 'Presumptive Tax',
            'difficulty': 'ADVANCED',
        },
        {
            'template': 'Standard deduction under New Tax Regime (AY 2025-26) is:',
            'params': {},
            'options_fn': lambda p: ['₹40,000', '₹50,000', '₹75,000', '₹1,00,000'],
            'correct': 2,
            'explanation': 'Budget 2024 increased the standard deduction under New Tax Regime to ₹75,000.',
            'category': 'Tax Regimes',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'Home loan interest deduction is claimed under which section?',
            'params': {},
            'options_fn': lambda p: ['Section 80C', 'Section 80EE', 'Section 24(b)', 'Section 80EEA'],
            'correct': 2,
            'explanation': 'Home loan interest is deductible under Section 24(b). Limit: ₹2 lakh for self-occupied.',
            'category': 'House Property',
            'difficulty': 'BEGINNER',
        },
        {
            'template': 'What is the LTCG tax rate on equity shares above exemption limit (AY 2025-26)?',
            'params': {},
            'options_fn': lambda p: ['10%', '12.5%', '15%', '20%'],
            'correct': 1,
            'explanation': 'After Budget 2024, LTCG on equity is taxed at 12.5% on gains exceeding ₹1.25 lakh.',
            'category': 'Capital Gains',
            'difficulty': 'ADVANCED',
        },
    ],
    'GST': [
        {
            'template': 'For an inter-state supply, which GST component is charged?',
            'params': {},
            'options_fn': lambda p: ['CGST only', 'SGST only', 'IGST', 'CGST + SGST'],
            'correct': 2,
            'explanation': 'For inter-state supplies, IGST (Integrated GST) is charged at the full rate.',
            'category': 'GST Basics',
            'difficulty': 'BEGINNER',
        },
        {
            'template': 'What is the GST registration threshold for goods (general category)?',
            'params': {},
            'options_fn': lambda p: ['₹10 lakh', '₹20 lakh', '₹40 lakh', '₹50 lakh'],
            'correct': 2,
            'explanation': 'The GST registration threshold for goods is ₹40 lakh.',
            'category': 'GST Registration',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'GSTR-1 is filed for reporting:',
            'params': {},
            'options_fn': lambda p: ['Inward supplies', 'Outward supplies', 'ITC claims', 'Tax payments'],
            'correct': 1,
            'explanation': 'GSTR-1 reports details of all outward supplies made during the tax period.',
            'category': 'GSTR-1',
            'difficulty': 'BEGINNER',
        },
        {
            'template': 'What is the composition scheme tax rate for manufacturers/traders?',
            'params': {},
            'options_fn': lambda p: ['0.5%', '1%', '3%', '6%'],
            'correct': 1,
            'explanation': 'Composition scheme: manufacturers/traders pay 1% GST (0.5% CGST + 0.5% SGST).',
            'category': 'Composition',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'Which section of CGST Act deals with blocked ITC?',
            'params': {},
            'options_fn': lambda p: ['Section 16', 'Section 17(5)', 'Section 18', 'Section 20'],
            'correct': 1,
            'explanation': 'Section 17(5) of CGST Act lists blocked credits where ITC cannot be claimed.',
            'category': 'ITC',
            'difficulty': 'ADVANCED',
        },
        {
            'template': 'What is the due date for filing GSTR-1 (monthly)?',
            'params': {},
            'options_fn': lambda p: ['7th of next month', '11th of next month', '15th', '20th'],
            'correct': 1,
            'explanation': 'GSTR-1 is due on the 11th of the next month for monthly filers.',
            'category': 'GSTR-1',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'GSTR-9C is required for taxpayers with turnover exceeding:',
            'params': {},
            'options_fn': lambda p: ['₹1 Cr', '₹2 Cr', '₹5 Cr', '₹10 Cr'],
            'correct': 2,
            'explanation': 'GSTR-9C (reconciliation statement) is required for turnover exceeding ₹5 Cr.',
            'category': 'GSTR-9C',
            'difficulty': 'ADVANCED',
        },
        {
            'template': 'Under composition scheme, a dealer:',
            'params': {},
            'options_fn': lambda p: ['Can claim ITC', 'Cannot claim ITC', 'Can claim partial ITC', 'Can claim ITC on capital goods'],
            'correct': 1,
            'explanation': 'Composition scheme dealers cannot claim Input Tax Credit (ITC).',
            'category': 'Composition',
            'difficulty': 'INTERMEDIATE',
        },
        {
            'template': 'In ITC utilization, which credit is used first for IGST liability?',
            'params': {},
            'options_fn': lambda p: ['CGST credit', 'SGST credit', 'IGST credit', 'Cess credit'],
            'correct': 2,
            'explanation': 'As per CGST Rule 88A, IGST credit is used first for IGST liability.',
            'category': 'ITC',
            'difficulty': 'ADVANCED',
        },
        {
            'template': 'What is the 4% Health and Education Cess calculated on?',
            'params': {},
            'options_fn': lambda p: ['Total income', 'Taxable income', 'Total tax + surcharge', 'Gross income'],
            'correct': 2,
            'explanation': 'Health and Education Cess of 4% is on total tax liability including surcharge.',
            'category': 'Tax Calculation',
            'difficulty': 'INTERMEDIATE',
        },
    ],
}


def generate_quiz_questions(
    count: int = 5,
    module: str = 'ITR',
    category: Optional[str] = None,
    difficulty: str = 'BEGINNER',
    use_llm: bool = False,
) -> dict:
    """
    Generate quiz questions using NLP templates or LLM API.
    Falls back to NLP if LLM is unavailable.
    """
    if use_llm and settings.llm_provider != 'none':
        try:
            from llm.llm_client import generate_quiz_with_llm
            result = generate_quiz_with_llm(count, module, category, difficulty)
            if result and result.get('questions'):
                return result
        except Exception:
            pass  # Fall back to NLP

    # NLP template-based generation
    templates = QUIZ_TEMPLATES.get(module, QUIZ_TEMPLATES.get('ITR', []))

    # Filter by category and difficulty
    filtered = []
    for t in templates:
        if category and t['category'] != category:
            continue
        if difficulty != 'BEGINNER' and t['difficulty'] != difficulty:
            continue
        filtered.append(t)

    if not filtered:
        filtered = templates  # Use all if no match

    # Select random questions
    selected = random.sample(filtered, min(count, len(filtered)))

    questions = []
    for tmpl in selected:
        params = tmpl.get('params', {})
        options = tmpl['options_fn'](params)

        # Fill template
        question_text = tmpl['template']
        for key, val in params.items():
            question_text = question_text.replace(f'{{{key}}}', str(val))

        explanation = tmpl['explanation']
        for key, val in params.items():
            explanation = explanation.replace(f'{{{key}}}', str(val))

        questions.append({
            'question': question_text,
            'options': options,
            'correct_answer': tmpl['correct'],
            'explanation': explanation,
            'category': tmpl['category'],
            'difficulty': tmpl['difficulty'],
            'source': 'nlp-template',
        })

    return {
        'questions': questions,
        'source': 'nlp-template',
    }


def generate_case_variation(
    base_case_id: Optional[str] = None,
    module: str = 'ITR',
    difficulty: str = 'BEGINNER',
    count: int = 1,
    use_llm: bool = False,
) -> dict:
    """Generate practice case variations by mutating parameters."""
    from database import SessionLocal
    from sqlalchemy import text

    cases = []

    db = SessionLocal()
    try:
        if base_case_id:
            if module == 'GST':
                base = db.execute(text(
                    'SELECT * FROM gst_practice_cases WHERE id = :id'
                ), {"id": base_case_id}).fetchone()
            else:
                base = db.execute(text(
                    'SELECT * FROM practice_cases WHERE id = :id'
                ), {"id": base_case_id}).fetchone()
        else:
            # Pick a random case of the right difficulty
            if module == 'GST':
                base = db.execute(text(
                    'SELECT * FROM gst_practice_cases WHERE difficulty = :diff AND "isPublished" = true ORDER BY RANDOM() LIMIT 1'
                ), {"diff": difficulty}).fetchone()
            else:
                base = db.execute(text(
                    'SELECT * FROM practice_cases WHERE difficulty = :diff AND "isPublished" = true ORDER BY RANDOM() LIMIT 1'
                ), {"diff": difficulty}).fetchone()

        if not base:
            return {'cases': [], 'source': 'nlp-template'}

        import json
        base_data = json.loads(base.incomeData) if hasattr(base, 'incomeData') else json.loads(base.caseData)
        base_answers = json.loads(base.correctAnswers)

        for i in range(count):
            mutated_data, mutated_answers = _mutate_case_params(base_data, base_answers, difficulty)
            cases.append({
                'title': f"{base.title} (Variation {i+1})",
                'description': f"AI-generated variation of: {base.description}",
                'incomeData' if module == 'ITR' else 'caseData': mutated_data,
                'correctAnswers': mutated_answers,
                'difficulty': difficulty,
                'category': base.category if hasattr(base, 'category') else 'ITR',
                'tags': (base.tags or []) + ['ai-generated'],
                'source': 'nlp-mutation',
            })
    finally:
        db.close()

    return {'cases': cases, 'source': 'nlp-mutation'}


def _mutate_case_params(data: dict, answers: dict, difficulty: str) -> tuple:
    """Mutate case parameters to create a variation."""
    import copy
    mutated_data = copy.deepcopy(data)
    mutated_answers = copy.deepcopy(answers)

    # Mutate salary amounts
    if 'salary' in mutated_data:
        salary = mutated_data['salary']
        multiplier = random.uniform(0.8, 1.3)
        for key in ['annualCTC', 'basicSalary', 'hra', 'specialAllowance', 'bonus']:
            if key in salary:
                salary[key] = int(salary[key] * multiplier)

    # Mutate deduction amounts
    if 'deductions' in mutated_data:
        for ded in mutated_data['deductions']:
            ded['amount'] = int(ded['amount'] * random.uniform(0.7, 1.2))

    # Adjust correct answers proportionally
    if 'grossSalary' in mutated_answers:
        mutated_answers['grossSalary'] = int(mutated_answers['grossSalary'] * multiplier)
    if 'taxableSalary' in mutated_answers:
        mutated_answers['taxableSalary'] = int(mutated_answers['taxableSalary'] * multiplier)
    if 'taxLiability' in mutated_answers:
        tl = mutated_answers['taxLiability']
        if isinstance(tl, dict):
            for regime in tl:
                tl[regime] = int(tl[regime] * multiplier)

    return mutated_data, mutated_answers


def generate_personalized_explanation(
    user_id: str,
    attempt_id: str,
    mistake_index: int = 0,
    use_llm: bool = False,
) -> dict:
    """Generate personalized explanation for a specific mistake."""
    from database import SessionLocal
    from sqlalchemy import text
    import json

    db = SessionLocal()
    try:
        attempt = db.execute(text("""
            SELECT pa.scoring, pa."totalScore", pc.title
            FROM practice_attempts pa
            JOIN practice_cases pc ON pa."caseId" = pc.id
            WHERE pa.id = :aid AND pa."userId" = :uid
        """), {"aid": attempt_id, "uid": user_id}).fetchone()

        if not attempt:
            return {'explanation': 'Attempt not found', 'personalized': False, 'source': 'nlp-template'}

        scoring = json.loads(attempt.scoring) if attempt.scoring else {}
        mistakes = scoring.get('mistakes', [])

        if mistake_index >= len(mistakes):
            return {'explanation': 'No mistake at that index', 'personalized': False, 'source': 'nlp-template'}

        mistake = mistakes[mistake_index]

        if use_llm and settings.llm_provider != 'none':
            try:
                from llm.llm_client import generate_explanation_with_llm
                result = generate_explanation_with_llm(mistake, attempt.title)
                if result:
                    return {'explanation': result, 'personalized': True, 'source': f'llm-{settings.llm_provider}'}
            except Exception:
                pass

        # NLP-based personalization
        user_features = get_user_features_safe(user_id)
        base_explanation = mistake.get('explanation', 'Review the concept and try again.')

        # Add personalized context
        personalized_parts = [base_explanation]

        if user_features.get('total_attempts', 0) < 5:
            personalized_parts.append("As you're still building foundation, take time to read the related article before retrying.")
        elif user_features.get('avg_score', 0) > 75:
            personalized_parts.append("You're doing well overall — this seems like a minor slip. Quick review should fix it.")
        else:
            personalized_parts.append("This is a common area of difficulty. We recommend practicing 2-3 more cases on this topic.")

        if mistake.get('severity') == 'HIGH':
            personalized_parts.append("⚠️ This is a critical concept — make sure to master it before moving to advanced cases.")

        return {
            'explanation': ' '.join(personalized_parts),
            'personalized': True,
            'source': 'nlp-template',
        }
    finally:
        db.close()


def get_user_features_safe(user_id: str) -> dict:
    """Safely get user features without crashing."""
    try:
        from utils.feature_engineering import get_user_features
        return get_user_features(user_id)
    except Exception:
        return {'total_attempts': 0, 'avg_score': 0}


def generate_hint(
    wizard_step: str,
    case_id: str,
    user_id: str,
    current_data: dict,
    use_llm: bool = False,
) -> dict:
    """Generate a hint for a filing wizard step."""
    hints = {
        'form_selection': 'Look at the income sources in the case. ITR-1 is for salary + one house property. If there are capital gains or business income, consider ITR-2 or ITR-3.',
        'income_classification': 'Check each income document carefully. Salary comes from Form 16. Capital gains from sale of assets. House property from rental or home loan.',
        'deductions': 'Common deductions: 80C (PPF, ELSS, EPF - limit ₹1.5L), 80D (health insurance - limit ₹25K/50K), 80CCD(1B) (NPS - extra ₹50K), 24(b) (home loan interest - ₹2L).',
        'tax_calculation': 'Compare both regimes! Old regime allows deductions but higher slabs. New regime has lower slabs but no deductions. Calculate both and pick the lower tax.',
        'gst_supplies': 'Check if supply is inter-state (IGST) or intra-state (CGST+SGST). B2B supplies need recipient GSTIN. HSN codes are mandatory for all taxable supplies.',
        'gst_itc': 'ITC can only be claimed on eligible purchases. Check Section 17(5) for blocked credits. Utilization order: IGST first for IGST, then CGST, then SGST.',
        'gst_tax_payment': 'Net tax payable = Total tax liability - ITC utilized - TDS/TCS. Make sure ITC utilization follows Rule 88A order.',
    }

    hint = hints.get(wizard_step, 'Review the case requirements and check your inputs carefully.')

    if use_llm and settings.llm_provider != 'none':
        try:
            from llm.llm_client import generate_hint_with_llm
            llm_hint = generate_hint_with_llm(wizard_step, case_id, current_data)
            if llm_hint:
                hint = llm_hint
                return {'hint': hint, 'step': wizard_step, 'source': f'llm-{settings.llm_provider}'}
        except Exception:
            pass

    return {'hint': hint, 'step': wizard_step, 'source': 'nlp-template'}
