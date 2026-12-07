import TextField from "./TextField";

// Edit-sheet field. Deliberately uncontrolled (value={null}), as before:
// the field shows its placeholder and only what the user types is submitted.
const FormField = ({ value, ...props }) => <TextField {...props} value={null} />;

export default FormField;
