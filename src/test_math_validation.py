"""
Comprehensive unit tests for math validation module.
Ensures all arithmetic operations are mathematically correct.
"""

import pytest
import random
from math_validation import (
    MathQuestion,
    MathValidator,
    MathOperation,
    make_math_question_legacy,
)


class TestMathQuestion:
    """Tests for MathQuestion dataclass."""

    def test_addition_validation_correct(self):
        """Test that valid addition questions pass validation."""
        q = MathQuestion(MathOperation.ADDITION, 3, 2, 5)
        assert q.validate() is True
        assert str(q) == "3 + 2 = 5"

    def test_addition_validation_incorrect(self):
        """Test that invalid addition questions fail validation."""
        q = MathQuestion(MathOperation.ADDITION, 3, 2, 99)  # Wrong answer
        assert q.validate() is False

    def test_subtraction_validation_correct(self):
        """Test that valid subtraction questions pass validation."""
        q = MathQuestion(MathOperation.SUBTRACTION, 5, 3, 2)
        assert q.validate() is True
        assert str(q) == "5 - 3 = 2"

    def test_subtraction_validation_incorrect(self):
        """Test that invalid subtraction questions fail validation."""
        q = MathQuestion(MathOperation.SUBTRACTION, 5, 3, 99)  # Wrong answer
        assert q.validate() is False

    def test_to_dict_format(self):
        """Test dictionary output matches React format."""
        q = MathQuestion(MathOperation.ADDITION, 3, 2, 5)
        d = q.to_dict()
        assert d == {"type": "math", "op": "+", "n1": 3, "n2": 2, "ans": 5}


class TestMathValidator:
    """Tests for MathValidator class."""

    def test_calculate_addition(self):
        """Test addition calculation."""
        result = MathValidator.calculate(MathOperation.ADDITION, 3, 2)
        assert result == 5

    def test_calculate_subtraction(self):
        """Test subtraction calculation."""
        result = MathValidator.calculate(MathOperation.SUBTRACTION, 5, 3)
        assert result == 2

    def test_calculate_specific_cases(self):
        """Test specific cases that were reported as bugs."""
        # The user reported 3-2 should equal 1
        result = MathValidator.calculate(MathOperation.SUBTRACTION, 3, 2)
        assert result == 1, "3 - 2 must equal 1"

        # Additional edge cases
        assert MathValidator.calculate(MathOperation.SUBTRACTION, 6, 1) == 5
        assert MathValidator.calculate(MathOperation.SUBTRACTION, 6, 6) == 0
        assert MathValidator.calculate(MathOperation.ADDITION, 1, 1) == 2

    def test_validate_answer_correct(self):
        """Test validating correct answers."""
        q = MathQuestion(MathOperation.ADDITION, 3, 2, 5)
        assert MathValidator.validate_answer(q, 5) is True

    def test_validate_answer_incorrect(self):
        """Test validating incorrect answers."""
        q = MathQuestion(MathOperation.ADDITION, 3, 2, 5)
        assert MathValidator.validate_answer(q, 99) is False

    def test_validate_answer_invalid_question(self):
        """Test that invalid questions raise errors."""
        q = MathQuestion(MathOperation.ADDITION, 3, 2, 99)  # Wrong stored answer
        with pytest.raises(ValueError, match="Invalid question"):
            MathValidator.validate_answer(q, 5)


class TestQuestionGeneration:
    """Tests for question generation."""

    def test_generate_addition_question(self):
        """Test addition question generation is always valid."""
        for _ in range(100):
            q = MathValidator.generate_addition_question()
            assert q.validate(), f"Generated invalid question: {q}"
            assert q.operation == MathOperation.ADDITION
            assert 1 <= q.num1 <= 6
            assert 1 <= q.num2 <= 6

    def test_generate_subtraction_question(self):
        """Test subtraction question generation is always valid."""
        for _ in range(100):
            q = MathValidator.generate_subtraction_question()
            assert q.validate(), f"Generated invalid question: {q}"
            assert q.operation == MathOperation.SUBTRACTION
            assert q.answer >= 0, "Subtraction should never be negative"
            assert q.num1 >= q.num2, "First number must be larger for positive result"

    def test_generate_question_modes(self):
        """Test different generation modes."""
        # Test addition mode
        for _ in range(50):
            q = MathValidator.generate_question("add")
            assert q.operation == MathOperation.ADDITION
            assert q.validate()

        # Test subtraction mode
        for _ in range(50):
            q = MathValidator.generate_question("sub")
            assert q.operation == MathOperation.SUBTRACTION
            assert q.validate()

        # Test mix mode generates both
        ops = set()
        for _ in range(100):
            q = MathValidator.generate_question("mix")
            ops.add(q.operation)
            assert q.validate()

        assert MathOperation.ADDITION in ops, "Mix mode should generate addition"
        assert MathOperation.SUBTRACTION in ops, "Mix mode should generate subtraction"

    def test_custom_ranges(self):
        """Test question generation with custom value ranges."""
        q = MathValidator.generate_addition_question(min_val=10, max_val=20)
        assert 10 <= q.num1 <= 20
        assert 10 <= q.num2 <= 20
        assert q.validate()


class TestMultipleChoice:
    """Tests for multiple choice generation."""

    def test_multiple_choice_has_correct_answer(self):
        """Test that correct answer is always in choices."""
        for _ in range(50):
            q = MathValidator.generate_addition_question()
            choices, correct_idx = MathValidator.generate_multiple_choice(q)

            assert len(choices) == 4
            assert q.answer in choices, "Correct answer must be in choices"
            assert choices[correct_idx] == q.answer, (
                "Correct index should point to answer"
            )

    def test_multiple_choice_shuffled(self):
        """Test that choices are shuffled (not always at same position)."""
        positions = []
        for _ in range(100):
            q = MathValidator.generate_question("add")
            choices, correct_idx = MathValidator.generate_multiple_choice(q)
            positions.append(correct_idx)

        # The correct answer should appear at different positions
        unique_positions = set(positions)
        assert len(unique_positions) > 1, "Answer should be shuffled across positions"


class TestBatchValidation:
    """Tests for batch validation."""

    def test_batch_validate_all_valid(self):
        """Test batch validation with all valid questions."""
        questions = [
            MathQuestion(MathOperation.ADDITION, 1, 1, 2),
            MathQuestion(MathOperation.SUBTRACTION, 5, 3, 2),
            MathQuestion(MathOperation.ADDITION, 3, 4, 7),
        ]

        result = MathValidator.batch_validate(questions)
        assert result["total"] == 3
        assert result["valid"] == 3
        assert result["invalid"] == 0
        assert len(result["errors"]) == 0

    def test_batch_validate_with_errors(self):
        """Test batch validation detects errors."""
        questions = [
            MathQuestion(MathOperation.ADDITION, 1, 1, 2),  # Valid
            MathQuestion(MathOperation.ADDITION, 3, 2, 99),  # Invalid
            MathQuestion(MathOperation.SUBTRACTION, 5, 3, 2),  # Valid
        ]

        result = MathValidator.batch_validate(questions)
        assert result["total"] == 3
        assert result["valid"] == 2
        assert result["invalid"] == 1
        assert len(result["errors"]) == 1

        error = result["errors"][0]
        assert error["index"] == 1
        assert error["expected"] == 5
        assert error["got"] == 99


class TestLegacyCompatibility:
    """Tests to ensure compatibility with React app logic."""

    def test_legacy_addition(self):
        """Test that legacy addition matches React logic."""
        # Set seed for reproducible test
        random.seed(42)

        for _ in range(50):
            q_dict = make_math_question_legacy("add")

            # Verify format matches React
            assert q_dict["type"] == "math"
            assert q_dict["op"] == "+"

            # Verify the math is correct: n1 + n2 = ans
            expected = q_dict["n1"] + q_dict["n2"]
            assert q_dict["ans"] == expected, (
                f"Addition error: {q_dict['n1']} + {q_dict['n2']} should equal {expected}, got {q_dict['ans']}"
            )

    def test_legacy_subtraction(self):
        """Test that legacy subtraction matches FIXED React logic."""
        # Set seed for reproducible test
        random.seed(42)

        for _ in range(50):
            q_dict = make_math_question_legacy("sub")

            # Verify format matches React
            assert q_dict["type"] == "math"
            assert q_dict["op"] == "-"

            # Verify the math is correct: n1 - n2 = ans (where n1 = a+b, n2 = a, ans = b)
            expected = q_dict["n1"] - q_dict["n2"]
            assert q_dict["ans"] == expected, (
                f"Subtraction error: {q_dict['n1']} - {q_dict['n2']} should equal {expected}, got {q_dict['ans']}"
            )

    def test_specific_bug_case_3_minus_2(self):
        """Test the specific bug case: 3 - 2 should equal 1."""
        # Create the exact case reported by user
        q = MathQuestion(MathOperation.SUBTRACTION, 3, 2, 1)

        assert q.validate(), "3 - 2 = 1 must be valid"
        assert MathValidator.validate_answer(q, 1) is True, "Answer 1 should be correct"
        assert MathValidator.validate_answer(q, 0) is False, (
            "Answer 0 should be incorrect"
        )
        assert MathValidator.validate_answer(q, 2) is False, (
            "Answer 2 should be incorrect"
        )


class TestEdgeCases:
    """Tests for edge cases and boundary conditions."""

    def test_subtraction_zero_result(self):
        """Test subtraction that results in zero."""
        q = MathQuestion(MathOperation.SUBTRACTION, 5, 5, 0)
        assert q.validate() is True
        assert MathValidator.validate_answer(q, 0) is True

    def test_large_numbers(self):
        """Test with larger numbers."""
        q = MathQuestion(MathOperation.ADDITION, 100, 200, 300)
        assert q.validate() is True

        q = MathQuestion(MathOperation.SUBTRACTION, 1000, 1, 999)
        assert q.validate() is True

    def test_negative_not_allowed_in_generation(self):
        """Ensure generated subtraction never produces negative answers."""
        for _ in range(200):
            q = MathValidator.generate_subtraction_question()
            assert q.answer >= 0, f"Generated negative answer: {q}"


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
