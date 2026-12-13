import { useState } from 'react';
//custom hook nga mag manage sa form state ug validation
//useForm kay mag return sa values, errors, handleChange, ug handleSubmit nga functions
/**
 * form helper hook to manage form state and validation
 *
 * @param initialValues  e.g. { email: '', password: '' }
 * @param validate       function(values) -> { fieldName: 'error message' | '' }
 */
export default function useForm({ initialValues, validate }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});

  //ang useState nag return og array nga naay duha ka elements
  //ang first element mao ang current state value
  //ug ang second element mao ang function nga mag update sa state value.
  const handleChange = (event) => {
    const { name, type, value, checked } = event.target;
    setValues((previous) => ({
      ...previous,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setErrors((previous) => ({ ...previous, [name]: '' }));
    //ang handleChange function mag update sa values state base sa input field nga gi change
    //ang event.target nag represent sa input field nga gi change
    //ang sulod anang curlybrace sa const ky destructuring assignment
    //gikuha ang mga attribute sa input field nga gi change
  };

    const handleSubmit = (submitFn) => async (event) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    const hasErrors = Object.values(nextErrors).some(Boolean);
    if (!hasErrors) {
      await submitFn(values);
    }
  };
  //ang handleSubmit na function ky mag validate sa form values
  //kung walay errors, i call ang submitFn nga gi pass sa handleSubmit

  return { values, errors, handleChange, handleSubmit };
}
