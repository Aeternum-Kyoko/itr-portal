"""
Entity extraction using spaCy + regex for tax-related entities.
Extracts sections, amounts, tax forms, and other entities from article text.
"""

import re
from typing import Optional

try:
    import spacy
    _nlp = spacy.load("en_core_web_sm")
except Exception:
    _nlp = None


# Tax-specific regex patterns
SECTION_PATTERN = re.compile(r'[Ss]ection\s+(\d+[A-Z]*(?:\([0-9A-Za-z]+\))*)', re.IGNORECASE)
AMOUNT_PATTERN = re.compile(r'₹\s*([0-9,]+(?:\.[0-9]+)?)\s*(?:lakh|crore|L|Cr)?', re.IGNORECASE)
PERCENTAGE_PATTERN = re.compile(r'(\d+(?:\.\d+)?)\s*%')
ITR_FORM_PATTERN = re.compile(r'ITR[-\s]?([1-7])', re.IGNORECASE)
GSTR_FORM_PATTERN = re.compile(r'GSTR?[-\s]?([1-9][A-B]?)', re.IGNORECASE)
SECTION_REF_PATTERN = re.compile(r'\b(80C|80D|80CCD|80DD|80DDB|80EE|80EEA|80G|80GG|80TTA|80TTB|24\s*\(\s*b\s*\)|44AD|44ADA|44AE|139|143|156|17\s*\(\s*5\s*\))\b', re.IGNORECASE)


def extract_entities(text: str) -> dict:
    """
    Extract tax-related entities from text.
    Returns dict with sections, amounts, percentages, forms, and key phrases.
    """
    entities = {
        'sections': [],
        'amounts': [],
        'percentages': [],
        'itr_forms': [],
        'gstr_forms': [],
        'key_phrases': [],
    }

    # Extract sections
    for match in SECTION_PATTERN.finditer(text):
        entities['sections'].append(match.group(1).upper())

    for match in SECTION_REF_PATTERN.finditer(text):
        section = match.group(1).upper().replace(' ', '')
        if section not in entities['sections']:
            entities['sections'].append(section)

    # Extract amounts
    for match in AMOUNT_PATTERN.finditer(text):
        amount = match.group(1).replace(',', '')
        entities['amounts'].append(float(amount))

    # Extract percentages
    for match in PERCENTAGE_PATTERN.finditer(text):
        entities['percentages'].append(float(match.group(1)))

    # Extract ITR forms
    for match in ITR_FORM_PATTERN.finditer(text):
        entities['itr_forms'].append(f'ITR-{match.group(1)}')

    # Extract GSTR forms
    for match in GSTR_FORM_PATTERN.finditer(text):
        entities['gstr_forms'].append(f'GSTR-{match.group(1)}')

    # Extract key phrases using spaCy if available
    if _nlp:
        doc = _nlp(text[:10000])  # Limit text length
        for chunk in doc.noun_chunks:
            if any(kw in chunk.text.lower() for kw in [
                'tax', 'income', 'deduction', 'return', 'gst', 'itr',
                'capital gains', 'salary', 'audit', 'assessment', 'regime',
                'exemption', 'rebate', 'surcharge', 'cess',
            ]):
                entities['key_phrases'].append(chunk.text)

    # Deduplicate
    entities['sections'] = list(set(entities['sections']))
    entities['itr_forms'] = list(set(entities['itr_forms']))
    entities['gstr_forms'] = list(set(entities['gstr_forms']))
    entities['key_phrases'] = list(set(entities['key_phrases']))[:20]

    return entities


def extract_question_from_text(text: str, category: str) -> Optional[dict]:
    """
    Attempt to generate a quiz question from article text.
    Uses entity extraction to create factual questions.
    """
    entities = extract_entities(text)

    # If we found sections with amounts, create a question
    if entities['sections'] and entities['amounts']:
        section = entities['sections'][0]
        amount = entities['amounts'][0]

        # Format amount in Indian style
        if amount >= 100000:
            amount_str = f"₹{int(amount/100000)} lakh"
        elif amount >= 1000:
            amount_str = f"₹{int(amount/1000)},000"
        else:
            amount_str = f"₹{int(amount)}"

        question = f"What is the limit under Section {section}?"
        options = [amount_str, f"₹{int(amount*0.5)},000", f"₹{int(amount*2)},000", "No limit"]
        # Shuffle correct answer position
        import random
        correct_val = amount_str
        random.shuffle(options)
        correct_idx = options.index(correct_val)

        return {
            'question': question,
            'options': options,
            'correct_answer': correct_idx,
            'explanation': f'Section {section} has a limit of {amount_str}.',
            'category': category,
            'difficulty': 'BEGINNER',
            'source': 'nlp-extraction',
        }

    return None
