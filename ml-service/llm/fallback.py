"""
Fallback to traditional NLP when LLM is unavailable.
This module provides the same interface as llm_client but always uses NLP.
"""

from models.content_generator import (
    generate_quiz_questions,
    generate_case_variation,
    generate_personalized_explanation,
    generate_hint,
)


def generate_quiz_with_llm_fallback(count, module, category, difficulty):
    """Fallback quiz generation using NLP templates."""
    result = generate_quiz_questions(count, module, category, difficulty, use_llm=False)
    return result


def generate_explanation_with_llm_fallback(mistake, case_title):
    """Fallback explanation using NLP templates."""
    return mistake.get('explanation', 'Review the concept and try again.')


def generate_hint_with_llm_fallback(wizard_step, current_data):
    """Fallback hint using NLP templates."""
    return generate_hint(wizard_step, '', '', current_data, use_llm=False).get('hint', '')
