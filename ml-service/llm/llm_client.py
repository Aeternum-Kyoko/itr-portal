"""
LLM client for content generation using OpenAI or Google Gemini.
Falls back to traditional NLP when unavailable.
"""

import json
from typing import Optional
from config import settings


def _get_openai_client():
    """Get OpenAI client if configured."""
    if settings.llm_provider != 'openai' or not settings.llm_api_key:
        return None
    try:
        from openai import OpenAI
        return OpenAI(api_key=settings.llm_api_key)
    except Exception:
        return None


def _get_gemini_client():
    """Get Gemini client if configured."""
    if settings.llm_provider != 'gemini' or not settings.llm_api_key:
        return None
    try:
        import google.generativeai as genai
        genai.configure(api_key=settings.llm_api_key)
        return genai.GenerativeModel('gemini-pro')
    except Exception:
        return None


def _call_llm(prompt: str, system: str = "") -> Optional[str]:
    """Call LLM with a prompt and return the response text."""
    if settings.llm_provider == 'openai':
        client = _get_openai_client()
        if client is None:
            return None
        try:
            response = client.chat.completions.create(
                model=settings.llm_model,
                messages=[
                    {"role": "system", "content": system or "You are a tax education expert for CA students in India."},
                    {"role": "user", "content": prompt},
                ],
                temperature=0.7,
                max_tokens=2000,
            )
            return response.choices[0].message.content
        except Exception:
            return None

    elif settings.llm_provider == 'gemini':
        model = _get_gemini_client()
        if model is None:
            return None
        try:
            full_prompt = f"{system}\n\n{prompt}" if system else prompt
            response = model.generate_content(full_prompt)
            return response.text
        except Exception:
            return None

    return None


def generate_quiz_with_llm(
    count: int,
    module: str,
    category: Optional[str],
    difficulty: str,
) -> Optional[dict]:
    """Generate quiz questions using LLM."""
    from llm.prompts import get_quiz_prompt

    prompt = get_quiz_prompt(count, module, category, difficulty)
    system = "You are an expert CA educator specializing in Indian Income Tax and GST. Generate quiz questions in JSON format."

    response = _call_llm(prompt, system)
    if not response:
        return None

    try:
        # Try to parse JSON from response
        # LLM may wrap in ```json blocks
        text = response.strip()
        if text.startswith('```'):
            text = text.split('```')[1]
            if text.startswith('json'):
                text = text[4:]

        data = json.loads(text)

        questions = []
        for q in data.get('questions', []):
            questions.append({
                'question': q['question'],
                'options': q['options'],
                'correct_answer': q['correct_answer'],
                'explanation': q.get('explanation', ''),
                'category': q.get('category', category or 'General'),
                'difficulty': q.get('difficulty', difficulty),
                'source': f'llm-{settings.llm_provider}',
            })

        if questions:
            return {'questions': questions, 'source': f'llm-{settings.llm_provider}'}
    except (json.JSONDecodeError, KeyError, TypeError):
        pass

    return None


def generate_explanation_with_llm(mistake: dict, case_title: str) -> Optional[str]:
    """Generate personalized explanation using LLM."""
    from llm.prompts import get_explanation_prompt

    prompt = get_explanation_prompt(mistake, case_title)
    system = "You are a supportive tax education mentor. Explain mistakes clearly and encouragingly for CA students."

    response = _call_llm(prompt, system)
    if response:
        return response.strip()
    return None


def generate_hint_with_llm(wizard_step: str, case_id: str, current_data: dict) -> Optional[str]:
    """Generate a hint using LLM."""
    from llm.prompts import get_hint_prompt

    prompt = get_hint_prompt(wizard_step, current_data)
    system = "You are a tax filing assistant. Provide concise, helpful hints without giving away the answer."

    response = _call_llm(prompt, system)
    if response:
        return response.strip()
    return None


def generate_case_with_llm(
    module: str,
    difficulty: str,
    category: Optional[str] = None,
) -> Optional[dict]:
    """Generate a practice case using LLM."""
    from llm.prompts import get_case_prompt

    prompt = get_case_prompt(module, difficulty, category)
    system = "You are an expert CA who creates realistic tax filing practice cases. Generate in JSON format."

    response = _call_llm(prompt, system)
    if not response:
        return None

    try:
        text = response.strip()
        if text.startswith('```'):
            text = text.split('```')[1]
            if text.startswith('json'):
                text = text[4:]
        return json.loads(text)
    except (json.JSONDecodeError, TypeError):
        return None
