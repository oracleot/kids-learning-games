#!/usr/bin/env python3
"""
Demo script showing the math validation module in action.
Validates the specific bug case mentioned: 3-2 should equal 1
"""

from math_validation import (
    MathValidator,
    MathQuestion,
    MathOperation,
    make_math_question_legacy,
)


def demo_basic_validation():
    """Demonstrate basic math validation."""
    print("=== Basic Validation Demo ===\n")

    # The bug case: 3 - 2 should equal 1
    print("Testing the reported bug: 3 - 2 should equal 1")
    q = MathQuestion(MathOperation.SUBTRACTION, 3, 2, 1)

    print(f"  Question: {q}")
    print(f"  Is valid: {q.validate()}")
    print(f"  Is 1 correct? {MathValidator.validate_answer(q, 1)}")
    print(f"  Is 0 correct? {MathValidator.validate_answer(q, 0)}")
    print()


def demo_question_generation():
    """Demonstrate question generation."""
    print("=== Question Generation Demo ===\n")

    print("Generating 5 addition questions:")
    for i in range(5):
        q = MathValidator.generate_question("add")
        print(f"  {i + 1}. {q}")
    print()

    print("Generating 5 subtraction questions:")
    for i in range(5):
        q = MathValidator.generate_question("sub")
        print(f"  {i + 1}. {q}")
    print()


def demo_legacy_compatibility():
    """Demonstrate legacy React compatibility."""
    print("=== Legacy React Compatibility Demo ===\n")

    print("Generating questions using legacy React logic (now fixed):")
    for i in range(5):
        q_dict = make_math_question_legacy("mix")
        print(
            f"  {i + 1}. {q_dict['n1']} {q_dict['op']} {q_dict['n2']} = {q_dict['ans']}"
        )
    print()


def demo_batch_validation():
    """Demonstrate batch validation."""
    print("=== Batch Validation Demo ===\n")

    # Create 100 questions and validate them all
    questions = [MathValidator.generate_question("mix") for _ in range(100)]
    result = MathValidator.batch_validate(questions)

    print(f"Validated {result['total']} questions:")
    print(f"  Valid: {result['valid']}")
    print(f"  Invalid: {result['invalid']}")

    if result["errors"]:
        print(f"  Errors found: {len(result['errors'])}")
        for error in result["errors"][:3]:  # Show first 3 errors
            print(
                f"    - {error['question']}: expected {error['expected']}, got {error['got']}"
            )
    else:
        print("  All questions are mathematically correct!")
    print()


def demo_multiple_choice():
    """Demonstrate multiple choice generation."""
    print("=== Multiple Choice Demo ===\n")

    q = MathValidator.generate_question("sub")
    choices, correct_idx = MathValidator.generate_multiple_choice(q)

    print(f"Question: {q}")
    print(f"Choices: {choices}")
    print(f"Correct answer is at index: {correct_idx} (value: {choices[correct_idx]})")
    print()


if __name__ == "__main__":
    print("Kids Game Math Validation Demo")
    print("=" * 40)
    print()

    demo_basic_validation()
    demo_question_generation()
    demo_legacy_compatibility()
    demo_batch_validation()
    demo_multiple_choice()

    print("Demo complete! All math operations are validated.")
