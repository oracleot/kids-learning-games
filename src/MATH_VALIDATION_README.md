# Math Validation Module

This Python module ensures all mathematical operations in the kids game are mathematically correct.

## The Bug

The original React code had a bug in the `makeMathQ` function on line 21:

```javascript
// BUG: For subtraction, answer was set to n1 instead of n2
ans: isAdd ? n1 + n2 : n1,  // Should be n2
```

This caused subtraction problems like `7 - 6 = 6` instead of `7 - 6 = 1`.

## Files Created

1. **src/math_validation.py** - Core validation module with:
   - `MathQuestion` dataclass for representing questions
   - `MathValidator` class with validation methods
   - Question generation functions that ensure correctness
   - Batch validation for testing multiple questions

2. **src/test_math_validation.py** - Comprehensive unit tests (25 tests total):
   - Basic arithmetic validation
   - Question generation testing
   - Multiple choice generation
   - Edge cases and boundary conditions
   - Legacy compatibility tests

## Usage

```python
from math_validation import MathValidator, MathQuestion, MathOperation

# Generate a validated question
question = MathValidator.generate_question("sub")
print(question)  # e.g., "7 - 6 = 1"

# Validate an answer
is_correct = MathValidator.validate_answer(question, 1)

# Run all tests
pytest src/test_math_validation.py -v
```

## Fixes Applied

1. **App.jsx line 12-23** - Fixed `makeMathQ` function:
   - Changed `n2: n1` to `n2: isAdd ? n2 : n1`
   - Changed `ans: isAdd ? n1 + n2 : n1` to `ans: isAdd ? n1 + n2 : n2`

2. **App.jsx line 108-134** - Fixed state closure bug in `handleMathAnswer`:
   - Captured `isCorrect` in a const before setTimeout
   - Prevents stale closure from using outdated state

3. **App.jsx line 136-163** - Fixed same state closure bug in `handleSpellAnswer`

## Running Tests

```bash
# Install pytest if needed
pip install pytest

# Run all tests
python -m pytest src/test_math_validation.py -v

# Expected output: 25 passed
```

## Test Coverage

- ✓ Addition validation (correct and incorrect)
- ✓ Subtraction validation (correct and incorrect)
- ✓ Specific bug case: 3 - 2 = 1
- ✓ Question generation (100 iterations each)
- ✓ Multiple choice generation
- ✓ Batch validation
- ✓ Edge cases (zero results, large numbers, negative prevention)
