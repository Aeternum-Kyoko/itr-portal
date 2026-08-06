"""
Prompt templates for LLM-based content generation.
"""

from typing import Optional


def get_quiz_prompt(
    count: int,
    module: str,
    category: Optional[str],
    difficulty: str,
) -> str:
    """Generate prompt for quiz question generation."""
    cat_str = f" on the topic of {category}" if category else ""
    return f"""Generate {count} multiple-choice quiz questions{cat_str} for CA students studying Indian {module}.

Difficulty level: {difficulty}

Requirements:
- Each question must have exactly 4 options
- Only one correct answer (index 0-3)
- Include a clear explanation for why the correct answer is right
- Questions should be practical and test real-world tax knowledge
- For ITR: cover income tax, deductions, ITR forms, tax regimes, capital gains, etc.
- For GST: cover GST registration, returns, ITC, composition scheme, HSN codes, etc.

Return as JSON in this exact format:
{{
  "questions": [
    {{
      "question": "What is ...?",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correct_answer": 0,
      "explanation": "The correct answer is A because ...",
      "category": "Section 80C",
      "difficulty": "{difficulty}"
    }}
  ]
}}
"""


def get_explanation_prompt(mistake: dict, case_title: str) -> str:
    """Generate prompt for personalized mistake explanation."""
    return f"""A CA student made the following mistake while working on the case "{case_title}":

Field: {mistake.get('field', 'Unknown')}
Student's Answer: {mistake.get('userAnswer', 'N/A')}
Correct Answer: {mistake.get('correctAnswer', 'N/A')}
Category: {mistake.get('category', 'General')}
Severity: {mistake.get('severity', 'MEDIUM')}

Base explanation: {mistake.get('explanation', '')}

Please provide a personalized, encouraging explanation that:
1. Explains WHY the correct answer is right (not just what it is)
2. Uses a supportive tone appropriate for a learning student
3. Suggests how to avoid this mistake in the future
4. Keep it under 150 words

Do not use markdown formatting — plain text only.
"""


def get_hint_prompt(wizard_step: str, current_data: dict) -> str:
    """Generate prompt for filing wizard hint."""
    step_descriptions = {
        'form_selection': 'selecting the correct ITR form based on income sources',
        'income_classification': 'classifying income into the correct heads (salary, house property, capital gains, etc.)',
        'deductions': 'classifying deductions under the correct sections (80C, 80D, 24b, etc.)',
        'tax_calculation': 'calculating tax liability and choosing the optimal regime',
        'gst_supplies': 'entering outward supplies in GSTR-1 with correct HSN codes and tax types',
        'gst_itc': 'calculating Input Tax Credit and reconciling with purchases',
        'gst_tax_payment': 'computing net tax payable after ITC utilization',
    }

    step_desc = step_descriptions.get(wizard_step, wizard_step)
    data_str = str(current_data)[:500]  # Truncate to avoid token limits

    return f"""A CA student is working on a tax filing wizard and needs a hint for: {step_desc}.

Their current data: {data_str}

Provide a helpful hint that:
1. Guides them in the right direction WITHOUT giving the direct answer
2. References the relevant tax rule or section
3. Is concise (under 80 words)
4. Uses plain text, no markdown

Hint:
"""


def get_case_prompt(
    module: str,
    difficulty: str,
    category: Optional[str] = None,
) -> str:
    """Generate prompt for practice case generation."""
    cat_str = f" focusing on {category}" if category else ""

    if module == 'GST':
        return f"""Create a realistic GST practice case for CA students{cat_str}.

Difficulty: {difficulty}

For {difficulty} difficulty:
- BEGINNER: Simple business, few transactions, single GSTR-3B
- INTERMEDIATE: Multiple supply types, ITC reconciliation, GSTR-1 + GSTR-3B
- ADVANCED: Complex scenario with inter-state supplies, RCM, annual return

Return as JSON:
{{
  "title": "Case title",
  "description": "Brief description of the business scenario",
  "businessName": "ABC Traders",
  "businessType": "Regular",
  "gstin": "27ABCDE1234F1Z5",
  "isInterState": false,
  "caseData": {{
    "outwardSupplies": [...],
    "inwardSupplies": [...],
    "itcOpening": {{}}
  }},
  "correctAnswers": {{
    "taxLiability": {{}},
    "itcClaimed": {{}},
    "taxPaid": {{}}
  }}
}}
"""
    else:
        return f"""Create a realistic ITR practice case for CA students{cat_str}.

Difficulty: {difficulty}

For {difficulty} difficulty:
- BEGINNER: Salaried individual, standard deductions, ITR-1
- INTERMEDIATE: Multiple income sources (salary + house property + capital gains), ITR-2
- ADVANCED: Business income, presumptive tax, multiple deductions, ITR-3 or ITR-4

Return as JSON:
{{
  "title": "Case title",
  "description": "Brief description of the taxpayer scenario",
  "incomeData": {{
    "salary": {{}},
    "houseProperty": {{}},
    "capitalGains": [],
    "deductions": []
  }},
  "correctAnswers": {{
    "deductionClassification": {{}},
    "recommendedRegime": "OLD",
    "taxLiability": {{"old": 0, "new": 0}},
    "taxableIncome": {{"old": 0, "new": 0}}
  }}
}}
"""
