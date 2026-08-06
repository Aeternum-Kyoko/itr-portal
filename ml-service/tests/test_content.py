"""
Tests for the content generation engine.
"""

import pytest
from models.content_generator import generate_quiz_questions, generate_hint


def test_generate_itr_quiz_questions():
    """Should generate ITR quiz questions from templates."""
    result = generate_quiz_questions(count=5, module='ITR', difficulty='BEGINNER')
    assert len(result['questions']) == 5
    assert result['source'] == 'nlp-template'
    for q in result['questions']:
        assert len(q['options']) == 4
        assert 0 <= q['correct_answer'] <= 3
        assert q['explanation']


def test_generate_gst_quiz_questions():
    """Should generate GST quiz questions from templates."""
    result = generate_quiz_questions(count=3, module='GST', difficulty='BEGINNER')
    assert len(result['questions']) == 3
    for q in result['questions']:
        assert len(q['options']) == 4


def test_generate_hint():
    """Should generate hint for known wizard steps."""
    result = generate_hint(
        wizard_step='form_selection',
        case_id='test',
        user_id='test',
        current_data={},
        use_llm=False,
    )
    assert 'hint' in result
    assert result['step'] == 'form_selection'
    assert result['source'] == 'nlp-template'
    assert len(result['hint']) > 10


def test_generate_hint_unknown_step():
    """Should return generic hint for unknown steps."""
    result = generate_hint(
        wizard_step='unknown_step',
        case_id='test',
        user_id='test',
        current_data={},
        use_llm=False,
    )
    assert 'hint' in result
    assert len(result['hint']) > 5
