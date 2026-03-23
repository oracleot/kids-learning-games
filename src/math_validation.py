"""
Math validation module for kids game.
Ensures all arithmetic operations are mathematically correct.
"""

from typing import Dict, Literal, Tuple, List
from dataclasses import dataclass
from enum import Enum
import random


class MathOperation(Enum):
    ADDITION = "+"
    SUBTRACTION = "-"


@dataclass
class MathQuestion:
    """Represents a math question with validated answer."""

    operation: MathOperation
    num1: int
    num2: int
    answer: int

    def validate(self) -> bool:
        """Validate that the stored answer is mathematically correct."""
        if self.operation == MathOperation.ADDITION:
            return self.num1 + self.num2 == self.answer
        elif self.operation == MathOperation.SUBTRACTION:
            return self.num1 - self.num2 == self.answer
        return False

    def to_dict(self) -> Dict:
        """Convert to dictionary format matching the React app structure."""
        return {
            "type": "math",
            "op": self.operation.value,
            "n1": self.num1,
            "n2": self.num2,
            "ans": self.answer,
        }

    def __str__(self) -> str:
        return f"{self.num1} {self.operation.value} {self.num2} = {self.answer}"


class MathValidator:
    """Handles all math validation logic to ensure correctness."""

    @staticmethod
    def validate_answer(question: MathQuestion, user_answer: int) -> bool:
        """
        Validate a user's answer against the mathematically correct answer.

        Args:
            question: The math question
            user_answer: The answer provided by the user

        Returns:
            True if the answer is correct, False otherwise
        """
        # First validate the question itself is correct
        if not question.validate():
            raise ValueError(f"Invalid question: {question}")

        # Then check if user's answer matches the correct answer
        calculated_answer = MathValidator.calculate(
            question.operation, question.num1, question.num2
        )
        return user_answer == calculated_answer

    @staticmethod
    def calculate(operation: MathOperation, num1: int, num2: int) -> int:
        """
        Calculate the result of a math operation.

        Args:
            operation: The math operation to perform
            num1: First number
            num2: Second number

        Returns:
            The mathematically correct result
        """
        if operation == MathOperation.ADDITION:
            return num1 + num2
        elif operation == MathOperation.SUBTRACTION:
            return num1 - num2
        else:
            raise ValueError(f"Unknown operation: {operation}")

    @staticmethod
    def generate_addition_question(min_val: int = 1, max_val: int = 6) -> MathQuestion:
        """
        Generate a validated addition question.

        Args:
            min_val: Minimum value for operands (default 1)
            max_val: Maximum value for operands (default 6)

        Returns:
            A MathQuestion with verified correct answer
        """
        n1 = random.randint(min_val, max_val)
        n2 = random.randint(min_val, max_val)
        answer = n1 + n2

        question = MathQuestion(
            operation=MathOperation.ADDITION, num1=n1, num2=n2, answer=answer
        )

        # Double-check the math
        assert question.validate(), f"Generated invalid question: {question}"
        return question

    @staticmethod
    def generate_subtraction_question(
        min_val: int = 1, max_val: int = 6
    ) -> MathQuestion:
        """
        Generate a validated subtraction question.
        Ensures result is always positive (num1 > num2).

        Args:
            min_val: Minimum value for operands (default 1)
            max_val: Maximum value for operands (default 6)

        Returns:
            A MathQuestion with verified correct answer
        """
        # For subtraction, we need n1 > n2 to get a positive result
        # Generate two random numbers and make the larger one n1
        a = random.randint(min_val, max_val)
        b = random.randint(min_val, max_val)

        n1 = max(a, b)
        n2 = min(a, b)
        answer = n1 - n2

        question = MathQuestion(
            operation=MathOperation.SUBTRACTION, num1=n1, num2=n2, answer=answer
        )

        # Double-check the math
        assert question.validate(), f"Generated invalid question: {question}"
        assert answer >= 0, f"Generated negative answer: {question}"
        return question

    @staticmethod
    def generate_question(
        mode: Literal["add", "sub", "mix"], min_val: int = 1, max_val: int = 6
    ) -> MathQuestion:
        """
        Generate a math question based on mode.

        Args:
            mode: 'add' for addition, 'sub' for subtraction, 'mix' for random
            min_val: Minimum value for operands
            max_val: Maximum value for operands

        Returns:
            A validated MathQuestion
        """
        if mode == "add":
            return MathValidator.generate_addition_question(min_val, max_val)
        elif mode == "sub":
            return MathValidator.generate_subtraction_question(min_val, max_val)
        elif mode == "mix":
            is_add = random.random() > 0.5
            if is_add:
                return MathValidator.generate_addition_question(min_val, max_val)
            else:
                return MathValidator.generate_subtraction_question(min_val, max_val)
        else:
            raise ValueError(f"Invalid mode: {mode}")

    @staticmethod
    def generate_multiple_choice(
        question: MathQuestion, num_choices: int = 4
    ) -> Tuple[List[int], int]:
        """
        Generate multiple choice options including the correct answer.

        Args:
            question: The math question
            num_choices: Number of choices to generate (default 4)

        Returns:
            Tuple of (shuffled_choices, correct_index)
        """
        choices = {question.answer}

        while len(choices) < num_choices:
            # Generate distractors close to the answer
            offset = random.randint(-2, 2)
            if offset != 0:
                distractor = question.answer + offset
                if distractor >= 0:  # Only non-negative distractors for kids
                    choices.add(distractor)

        choices_list = list(choices)
        random.shuffle(choices_list)

        correct_index = choices_list.index(question.answer)
        return choices_list, correct_index

    @staticmethod
    def batch_validate(questions: List[MathQuestion]) -> Dict:
        """
        Validate a batch of questions for correctness.

        Args:
            questions: List of MathQuestion objects

        Returns:
            Dict with validation results
        """
        results = {"total": len(questions), "valid": 0, "invalid": 0, "errors": []}

        for i, q in enumerate(questions):
            if q.validate():
                results["valid"] += 1
            else:
                results["invalid"] += 1
                results["errors"].append(
                    {
                        "index": i,
                        "question": str(q),
                        "expected": MathValidator.calculate(
                            q.operation, q.num1, q.num2
                        ),
                        "got": q.answer,
                    }
                )

        return results


# Legacy compatibility function to match original React makeMathQ logic
def make_math_question_legacy(op: Literal["add", "sub", "mix"]) -> Dict:
    """
    Generate a math question matching the FIXED React app logic,
    with Python validation to ensure correctness.

    Fixed logic:
    - Addition: n1 + n2 = ans
    - Subtraction: (n1 + n2) - n1 = n2 (ensures positive result)
    """
    is_add = op == "add" or (op == "mix" and random.random() > 0.5)
    n1 = random.randint(1, 6)
    n2 = random.randint(1, 6)

    if is_add:
        # Addition: n1 + n2 = ans
        question = MathQuestion(
            operation=MathOperation.ADDITION, num1=n1, num2=n2, answer=n1 + n2
        )
    else:
        # Subtraction: (n1 + n2) - n1 = n2 (FIXED: answer should be n2, not n1)
        question = MathQuestion(
            operation=MathOperation.SUBTRACTION,
            num1=n1 + n2,
            num2=n1,
            answer=n2,  # FIXED: was n1, should be n2
        )

    # Validate before returning
    assert question.validate(), f"Generated invalid question: {question}"
    return question.to_dict()
