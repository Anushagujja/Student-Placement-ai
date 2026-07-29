from utils.errors import ValidationError

def validate_json(data, schema):
    """
    Validates a JSON dictionary against a simple schema.
    schema format: { 'field_name': (type, required_bool) }
    Example: { 'email': (str, True), 'cgpa': (float, False) }
    """
    if not isinstance(data, dict):
        raise ValidationError("Request payload must be a valid JSON object.")
        
    for field, (expected_type, required) in schema.items():
        if field not in data:
            if required:
                raise ValidationError(f"Missing required field: '{field}'")
            continue
            
        val = data[field]
        
        # Handle Nullable inputs gracefully
        if val is None:
            if required:
                raise ValidationError(f"Required field '{field}' cannot be null.")
            continue
            
        # Allow ints for floats
        if expected_type == float and isinstance(val, int):
            continue
            
        if not isinstance(val, expected_type):
            raise ValidationError(
                f"Invalid type for field '{field}'. Expected {expected_type.__name__}, got {type(val).__name__}."
            )
            
    return True
