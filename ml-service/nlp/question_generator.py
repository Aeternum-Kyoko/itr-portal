"""
Question generation using NLP templates and entity extraction.
"""

import random
from typing import Optional
from nlp.entity_extractor import extract_question_from_text


def generate_from_article(article_text: str, category: str, count: int = 3) -> list:
    """Generate quiz questions from article text."""
    questions = []

    # Try entity extraction
    q = extract_question_from_text(article_text, category)
    if q:
        questions.append(q)

    # Generate additional questions by splitting text into sentences
    sentences = [s.strip() for s in article_text.split('.') if len(s.strip()) > 50]

    for sent in sentences[:count - 1]:
        q = extract_question_from_text(sent, category)
        if q:
            questions.append(q)

    return questions[:count]


def generate_distractors(correct_answer: str, all_answers: list, count: int = 3) -> list:
    """Generate plausible distractors for a correct answer."""
    distractors = [a for a in all_answers if a != correct_answer]

    if len(distractors) >= count:
        return random.sample(distractors, count)

    # Generate synthetic distractors
    from nlp.entity_extractor import extract_entities
    entities = extract_entities(correct_answer)

    synthetic = []
    if entities['amounts']:
        base = entities['amounts'][0]
        synthetic.extend([
            f"₹{int(base * 0.5):,}",
            f"₹{int(base * 1.5):,}",
            f"₹{int(base * 2):,}",
        ])

    if entities['percentages']:
        base = entities['percentages'][0]
        synthetic.extend([
            f"{base * 0.5}%",
            f"{base * 1.5}%",
            f"{base * 2}%",
        ])

    all_distractors = distractors + synthetic
    random.shuffle(all_distractors)

    return all_distractors[:count]
