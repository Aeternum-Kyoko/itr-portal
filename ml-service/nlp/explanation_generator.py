"""
Template-based explanation generation.
"""

EXPLANATION_TEMPLATES = {
    'deduction_classification': [
        "The deduction '{item}' should be classified under Section {section}. {detail}",
        "Section {section} covers {item}. {detail}",
        "'{item}' falls under Section {section} because {reason}. {detail}",
    ],
    'income_classification': [
        "This income should be classified as '{type}' because {reason}.",
        "Based on the nature of the income, it falls under the head '{type}'. {detail}",
    ],
    'tax_calculation': [
        "The correct tax calculation involves applying the {regime} regime slabs. {detail}",
        "Under the {regime} regime, the tax liability is computed as: {detail}",
    ],
    'regime_selection': [
        "The {regime} regime is more beneficial for this income profile because {reason}.",
        "Comparing both regimes, {regime} results in lower tax of ₹{amount}. {detail}",
    ],
    'general': [
        "The correct answer is {answer}. {detail}",
        "{answer} is the right choice because {reason}.",
    ],
}


def generate_explanation(
    category: str,
    item: str = '',
    section: str = '',
    detail: str = '',
    reason: str = '',
    answer: str = '',
    regime: str = '',
    amount: str = '',
    type: str = '',
) -> str:
    """Generate an explanation from a template."""
    templates = EXPLANATION_TEMPLATES.get(category, EXPLANATION_TEMPLATES['general'])
    template = random.choice(templates)

    return template.format(
        item=item,
        section=section,
        detail=detail,
        reason=reason,
        answer=answer,
        regime=regime,
        amount=amount,
        type=type,
    )


import random
